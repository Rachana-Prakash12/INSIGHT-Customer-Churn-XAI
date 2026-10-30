"""
Cross-Industry Classifier Training, Evaluation, and Serialization Engine.
Fits multiple candidate architectures, evaluates PR-AUC, Recall, F1, and ROC-AUC,
and persists top-performing models for production inference and XAI.
"""

import os
import json
from typing import Dict, Any, Tuple, Optional
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    average_precision_score,
    confusion_matrix,
    classification_report
)
from xgboost import XGBClassifier
from lightgbm import LGBMClassifier
import joblib

from config.domains import DOMAINS
from src.data_engine import DataEngine


class ModelEngine:
    """
    Unified training and evaluation harness across candidate classifiers.
    """

    def __init__(self, models_dir: str = "models"):
        self.models_dir = models_dir
        os.makedirs(self.models_dir, exist_ok=True)

    def train_and_benchmark(
        self,
        domain_id: str,
        data_dict: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Trains Logistic Regression, Random Forest, XGBoost, and LightGBM.
        Evaluates metrics (Precision, Recall, F1, ROC-AUC, PR-AUC).
        Selects and serializes the champion model.
        """
        X_train = data_dict["X_train_proc"]
        y_train = data_dict["y_train"]
        X_test = data_dict["X_test_proc"]
        y_test = data_dict["y_test"]
        scale_pos_weight = data_dict["scale_pos_weight"]

        models = {
            "Logistic Regression": LogisticRegression(
                max_iter=1000,
                class_weight="balanced",
                random_state=42
            ),
            "Random Forest": RandomForestClassifier(
                n_estimators=120,
                max_depth=10,
                class_weight="balanced",
                random_state=42,
                n_jobs=-1
            ),
            "XGBoost Classifier": XGBClassifier(
                n_estimators=150,
                max_depth=5,
                learning_rate=0.06,
                scale_pos_weight=scale_pos_weight,
                subsample=0.85,
                colsample_bytree=0.85,
                eval_metric="logloss",
                random_state=42,
                n_jobs=-1
            ),
            "LightGBM Classifier": LGBMClassifier(
                n_estimators=150,
                max_depth=5,
                learning_rate=0.06,
                scale_pos_weight=scale_pos_weight,
                subsample=0.85,
                colsample_bytree=0.85,
                random_state=42,
                verbose=-1,
                n_jobs=-1
            )
        }

        benchmarks = {}
        best_name = None
        best_model = None
        best_composite_score = -1.0

        for name, model in models.items():
            # Fit model
            model.fit(X_train, y_train)

            # Predict
            y_pred = model.predict(X_test)
            if hasattr(model, "predict_proba"):
                y_prob = model.predict_proba(X_test)[:, 1]
            else:
                y_prob = model.decision_function(X_test)

            # Metrics
            prec = float(precision_score(y_test, y_pred, zero_division=0))
            rec = float(recall_score(y_test, y_pred, zero_division=0))
            f1 = float(f1_score(y_test, y_pred, zero_division=0))
            roc_auc = float(roc_auc_score(y_test, y_prob))
            pr_auc = float(average_precision_score(y_test, y_prob))
            cm = confusion_matrix(y_test, y_pred).tolist()

            # Selection criterion: weighted PR-AUC (60%) + Recall (40%) to minimize missed churners
            composite = (0.60 * pr_auc) + (0.40 * rec)

            benchmarks[name] = {
                "precision": round(prec, 4),
                "recall": round(rec, 4),
                "f1_score": round(f1, 4),
                "roc_auc": round(roc_auc, 4),
                "pr_auc": round(pr_auc, 4),
                "composite_score": round(composite, 4),
                "confusion_matrix": cm
            }

            if composite > best_composite_score:
                best_composite_score = composite
                best_name = name
                best_model = model

        # Save Champion Model
        model_path = os.path.join(self.models_dir, f"model_{domain_id}.pkl")
        joblib.dump(best_model, model_path)

        # Save Benchmark summary
        summary = {
            "domain_id": domain_id,
            "champion_model": best_name,
            "champion_metrics": benchmarks[best_name],
            "all_models": benchmarks,
            "feature_names": data_dict["feature_names"]
        }
        bench_path = os.path.join(self.models_dir, f"benchmark_{domain_id}.json")
        with open(bench_path, "w") as f:
            json.dump(summary, f, indent=2)

        return {
            "domain_id": domain_id,
            "champion_name": best_name,
            "champion_model": best_model,
            "benchmarks": benchmarks,
            "metrics": benchmarks[best_name]
        }

    def load_model(self, domain_id: str) -> Any:
        """Loads champion model for domain."""
        path = os.path.join(self.models_dir, f"model_{domain_id}.pkl")
        if not os.path.exists(path):
            return None
        return joblib.load(path)

    def load_benchmark(self, domain_id: str) -> Optional[Dict[str, Any]]:
        """Loads saved benchmark results."""
        path = os.path.join(self.models_dir, f"benchmark_{domain_id}.json")
        if not os.path.exists(path):
            return None
        with open(path, "r") as f:
            return json.load(f)

    def train_all_domains(self) -> Dict[str, Any]:
        """Runs end-to-end training across all registered domains."""
        data_engine = DataEngine(models_dir=self.models_dir)
        results = {}
        for domain_id in DOMAINS.keys():
            print(f"--> Training and evaluating domain: {domain_id.upper()}")
            data_dict = data_engine.prepare_data(domain_id)
            res = self.train_and_benchmark(domain_id, data_dict)
            results[domain_id] = res
            print(f"    [Champion]: {res['champion_name']} (PR-AUC: {res['metrics']['pr_auc']:.4f}, Recall: {res['metrics']['recall']:.4f})")
        return results
