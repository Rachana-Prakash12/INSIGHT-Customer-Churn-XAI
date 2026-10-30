"""
Explainable AI (XAI) & ML Service for INSIGHT Backend.
Integrates serialized models, preprocessors, TreeSHAP explainer,
and counterfactual simulations across Telecom, Bank, and E-Commerce.
"""

import os
import sys
from typing import Dict, Any, List, Optional
import numpy as np
import pandas as pd
import joblib

# Add project root to sys.path
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from config.domains import DOMAINS
from src.data_engine import DataEngine, get_preprocessor
from src.model_engine import ModelEngine
from src.xai_engine import XAIEngine
from src.prescriptive_engine import PrescriptiveEngine


class MLService:
    def __init__(self, project_root: str = PROJECT_ROOT):
        self.project_root = project_root
        self.models_dir = os.path.join(project_root, "models")
        self.data_dir = os.path.join(project_root, "data")
        
        self.data_engine = DataEngine(data_dir=self.data_dir, models_dir=self.models_dir)
        self.model_engine = ModelEngine(models_dir=self.models_dir)
        
        self.domain_assets: Dict[str, Dict[str, Any]] = {}
        self._load_all_domains()

    def _load_all_domains(self):
        """Loads and preheats models, preprocessors, test datasets, and explainers."""
        for domain_id in DOMAINS.keys():
            try:
                data_dict = self.data_engine.prepare_data(domain_id)
                model = self.model_engine.load_model(domain_id)
                benchmark = self.model_engine.load_benchmark(domain_id)
                preprocessor = get_preprocessor(domain_id, models_dir=self.models_dir)
                
                # Pre-calculate test cohort probabilities
                X_test_proc = data_dict["X_test_proc"]
                probs = model.predict_proba(X_test_proc)[:, 1]
                
                # Initialize XAI Explainer
                xai = XAIEngine(
                    model,
                    preprocessor,
                    domain_id,
                    background_data=data_dict["X_train_proc"].head(50)
                )
                prescriptive = PrescriptiveEngine(domain_id)

                self.domain_assets[domain_id] = {
                    "data_dict": data_dict,
                    "model": model,
                    "benchmark": benchmark,
                    "preprocessor": preprocessor,
                    "probs": probs,
                    "xai": xai,
                    "prescriptive": prescriptive
                }
                print(f"Loaded and verified ML assets for: {domain_id}")
            except Exception as e:
                print(f"Error loading domain {domain_id}: {e}")

    def get_metrics(self, industry: str) -> Dict[str, Any]:
        """Returns cohort-level telemetry, PR-AUC, value at risk, and global SHAP drivers."""
        industry = industry.lower()
        if industry not in self.domain_assets:
            raise ValueError(f"Unknown industry: {industry}")

        assets = self.domain_assets[industry]
        cfg = DOMAINS[industry]
        data_dict = assets["data_dict"]
        probs = assets["probs"]
        benchmark = assets["benchmark"]
        
        total_accounts = len(probs)
        at_risk_mask = probs >= 0.40
        at_risk_count = int(np.sum(at_risk_mask))
        churn_rate = float(at_risk_count / max(total_accounts, 1))

        # Revenue at risk
        rev_col = cfg.get("revenue_column")
        curr_symbol = cfg.get("currency_symbol", "$")
        X_test_raw = data_dict["X_test_raw"]
        if rev_col and rev_col in X_test_raw.columns:
            at_risk_rev = float(X_test_raw.loc[at_risk_mask, rev_col].sum())
            total_rev = float(X_test_raw[rev_col].sum())
        else:
            at_risk_rev = at_risk_count * 120.0
            total_rev = total_accounts * 120.0

        # Global SHAP feature importances
        df_global = assets["xai"].get_global_importance(data_dict["X_test_proc"].head(80), top_n=10)
        global_drivers = df_global.to_dict(orient="records")

        return {
            "industry": industry,
            "name": cfg["name"],
            "description": cfg["description"],
            "currency_symbol": curr_symbol,
            "total_accounts": total_accounts,
            "at_risk_accounts": at_risk_count,
            "churn_rate": round(churn_rate, 4),
            "at_risk_revenue": round(at_risk_rev, 2),
            "total_revenue": round(total_rev, 2),
            "champion_model": benchmark.get("champion_model", "Ensemble"),
            "champion_metrics": benchmark.get("champion_metrics", {}),
            "all_models": benchmark.get("all_models", {}),
            "global_drivers": global_drivers,
            "theme": cfg["theme"]
        }

    def get_customers(self, industry: str, limit: int = 50) -> List[Dict[str, Any]]:
        """Returns representative customers with churn risk and key attributes."""
        industry = industry.lower()
        if industry not in self.domain_assets:
            raise ValueError(f"Unknown industry: {industry}")

        assets = self.domain_assets[industry]
        data_dict = assets["data_dict"]
        X_test_raw = data_dict["X_test_raw"]
        ids_test = data_dict["ids_test"].tolist()
        probs = assets["probs"]

        customers = []
        for i in range(min(limit, len(ids_test))):
            row_dict = X_test_raw.iloc[i].to_dict()
            customers.append({
                "id": str(ids_test[i]),
                "churn_prob": round(float(probs[i]), 4),
                "risk_tier": "High" if probs[i] >= 0.70 else ("Medium" if probs[i] >= 0.40 else "Low"),
                "attributes": row_dict
            })
        # Sort so high-risk accounts are prominent
        customers.sort(key=lambda x: x["churn_prob"], reverse=True)
        return customers

    def predict_customer(self, industry: str, customer_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Accepts raw customer feature dictionary.
        Returns predicted churn prob, risk tier, base value, and full SHAP attributions.
        """
        industry = industry.lower()
        if industry not in self.domain_assets:
            raise ValueError(f"Unknown industry: {industry}")

        assets = self.domain_assets[industry]
        preprocessor = assets["preprocessor"]
        model = assets["model"]
        xai = assets["xai"]
        cfg = DOMAINS[industry]

        # Convert dictionary to 1-row DataFrame with expected schema
        df_input = pd.DataFrame([customer_data])
        # Ensure all columns exist
        for col in cfg["numeric_features"]:
            if col not in df_input.columns:
                df_input[col] = 0.0
            else:
                df_input[col] = pd.to_numeric(df_input[col], errors="coerce").fillna(0.0)

        for col in cfg["categorical_features"]:
            if col not in df_input.columns:
                df_input[col] = "Unknown"
            else:
                df_input[col] = df_input[col].astype(str)

        # Transform and predict
        df_proc = preprocessor.transform(df_input)
        prob = float(model.predict_proba(df_proc)[0, 1])
        
        # Local SHAP attribution
        local_exp = xai.get_local_explanation(df_proc)
        
        # Prescriptive rule recommendations
        prescriptive = assets["prescriptive"]
        rules_recs = prescriptive.generate_recommendations(
            df_input,
            local_exp["push_factors"],
            prob
        )

        # Counterfactual shifts
        cfs = xai.get_counterfactual(df_input, target_prob=0.40)

        risk_tier = "High" if prob >= 0.70 else ("Medium" if prob >= 0.40 else "Low")

        return {
            "industry": industry,
            "churn_prob": round(prob, 4),
            "risk_tier": risk_tier,
            "base_value": round(local_exp["base_value"], 4),
            "attributions": local_exp["attributions_df"].to_dict(orient="records"),
            "push_factors": local_exp["push_factors"].to_dict(orient="records"),
            "buffer_factors": local_exp["buffer_factors"].to_dict(orient="records"),
            "prescriptive_actions": rules_recs,
            "counterfactuals": cfs
        }

    def get_cross_industry_overview(self) -> Dict[str, Any]:
        """Provides Super Admin cross-industry comparison and macro governance data."""
        overview = []
        for d in DOMAINS.keys():
            m = self.get_metrics(d)
            overview.append({
                "industry": d,
                "name": m["name"],
                "currency_symbol": m["currency_symbol"],
                "total_accounts": m["total_accounts"],
                "at_risk_accounts": m["at_risk_accounts"],
                "churn_rate": m["churn_rate"],
                "at_risk_revenue": m["at_risk_revenue"],
                "champion_model": m["champion_model"],
                "pr_auc": m["champion_metrics"].get("pr_auc", 0),
                "recall": m["champion_metrics"].get("recall", 0),
                "f1_score": m["champion_metrics"].get("f1_score", 0),
                "theme": m["theme"]
            })
        return {"industries": overview}


# Global singleton instance
ml_service = MLService()
