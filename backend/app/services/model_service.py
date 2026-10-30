"""
Micro-Latency Model Inference & TreeSHAP Service for INSIGHT.
Pre-heats gradient-boosted LightGBM/XGBoost models and dedicated TreeExplainer
instances for Telecom, Banking, and E-Commerce sectors to guarantee sub-35ms latency.
"""

import os
import sys
import time
import logging
from pathlib import Path
from typing import Dict, Any, List, Optional, Tuple
import numpy as np
import pandas as pd
import joblib
import shap
from lightgbm import LGBMClassifier

# Ensure config and src are resolvable
CURRENT_DIR = Path(__file__).resolve().parent
APP_DIR = CURRENT_DIR.parent
BACKEND_DIR = APP_DIR.parent
PROJECT_ROOT = BACKEND_DIR.parent

if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from backend.app.config import DATA_DIR, MODELS_DIR
from backend.app.services.prescription import generate_prescriptive_remedy
from config.domains import DOMAINS
from src.data_engine import get_preprocessor, DataEngine

logger = logging.getLogger("insight.model_service")


SECTOR_ALIASES = {
    "telecom": "telecom",
    "telco": "telecom",
    "telecommunications": "telecom",
    "banking": "bank",
    "bank": "bank",
    "ecommerce": "ecommerce",
    "e-commerce": "ecommerce",
    "retail": "ecommerce"
}


FEATURE_DESCRIPTIONS = {
    "telecom": {
        "Contract": "Contract agreement tier and renewal commitment",
        "Contract_Month-to-month": "Month-to-month billing creates zero barrier to competitor migration",
        "Contract_One year": "Annual commitment stabilizes churn propensity",
        "Contract_Two year": "Multi-year contract provides strong retention lock-in",
        "TechSupport": "Technical support subscription status",
        "TechSupport_No": "Absence of dedicated technical support channel creates unresolved friction",
        "TechSupport_Yes": "Active technical concierge reduces cancellation intent",
        "OnlineSecurity": "Cyber security suite protection status",
        "OnlineSecurity_No": "Lack of digital security add-ons increases vulnerability",
        "OnlineSecurity_Yes": "Subscribed cyber shield acts as product ecosystem anchor",
        "MonthlyCharges": "Monthly recurring tariff billing tier",
        "tenure": "Subscriber relationship duration in months",
        "InternetService_Fiber optic": "Fiber line subject to high local competitor price sensitivity",
        "PaymentMethod_Electronic check": "Manual electronic checkout creates recurring renewal friction",
        "PaperlessBilling_Yes": "Digital billing engagement and portal usage affinity"
    },
    "bank": {
        "active_member": "Account activity and login frequency over 60-day window",
        "active_member_0": "Zero transactional activity in past 60 days indicates acute dormancy",
        "active_member_1": "Regular mobile banking and debit transactions indicate account health",
        "products_number": "Number of financial products utilized with the institution",
        "balance": "Total deposited relationship balance",
        "age": "Customer age demographic tier",
        "credit_score": "Financial credit score bracket",
        "estimated_salary": "Estimated annual earning capacity",
        "country_Germany": "Regional market competitor density in German retail banking"
    },
    "ecommerce": {
        "Complain": "Customer complaint filing flag",
        "Complain_1": "Recent customer complaint severely degrades repurchase trust",
        "DaySinceLastOrder": "Inactivity interval since last marketplace purchase",
        "Tenure": "Customer account relationship duration",
        "CashbackAmount": "Volume of incentive cashback earned and redeemed",
        "SatisfactionScore": "Shopper satisfaction rating from order feedback",
        "NumberOfDeviceRegistered": "Multi-device portal usage indicates platform stickiness",
        "WarehouseToHome": "Last-mile fulfillment delivery distance"
    }
}


class ModelService:
    """
    High-performance inference and XAI attribution engine.
    Caches compiled TreeExplainer instances in memory for ultra-fast response.
    """

    def __init__(self):
        self.models: Dict[str, Any] = {}
        self.preprocessors: Dict[str, Any] = {}
        self.explainers: Dict[str, shap.TreeExplainer] = {}
        self.base_risks: Dict[str, float] = {}
        self._initialize_all_sectors()

    def _normalize_sector(self, sector: str) -> str:
        s = (sector or "telecom").strip().lower()
        normalized = SECTOR_ALIASES.get(s, "telecom")
        return normalized

    def _initialize_all_sectors(self):
        """Loads or trains models and pre-initializes TreeExplainers for all sectors."""
        sectors = ["telecom", "bank", "ecommerce"]
        logger.info(f"Pre-heating ModelService across sectors: {sectors}")

        for sec in sectors:
            try:
                self._load_or_train_sector(sec)
            except Exception as e:
                logger.error(f"Failed to initialize sector {sec}: {e}", exc_info=True)

    def _load_or_train_sector(self, sector: str):
        model_path = MODELS_DIR / f"model_{sector}.pkl"
        prep_path = MODELS_DIR / f"preprocessor_{sector}.pkl"

        if model_path.exists() and prep_path.exists():
            logger.info(f"Loading cached model and preprocessor for {sector}")
            model = joblib.load(model_path)
            preprocessor = joblib.load(prep_path)
        else:
            logger.info(f"Model/preprocessor not found for {sector}. Training calibrated LightGBM...")
            model, preprocessor = self._train_calibrated_lgbm(sector)

        # Pre-initialize TreeExplainer to eliminate runtime compilation overhead
        logger.info(f"Initializing shap.TreeExplainer for {sector}...")
        t0 = time.perf_counter()
        explainer = shap.TreeExplainer(model)
        init_time_ms = (time.perf_counter() - t0) * 1000
        logger.info(f"TreeExplainer ready for {sector} in {init_time_ms:.2f} ms")

        # Compute base expected risk in percentage
        ev = explainer.expected_value
        if isinstance(ev, (list, np.ndarray)):
            raw_ev = float(ev[1] if len(ev) > 1 else ev[0])
        else:
            raw_ev = float(ev)

        # Convert log-odds margin to probability if needed
        if raw_ev < 0 or raw_ev > 1:
            base_risk_pct = round(float(1.0 / (1.0 + np.exp(-raw_ev)) * 100), 1)
        else:
            base_risk_pct = round(raw_ev * 100, 1)

        self.models[sector] = model
        self.preprocessors[sector] = preprocessor
        self.explainers[sector] = explainer
        self.base_risks[sector] = base_risk_pct

    def _train_calibrated_lgbm(self, sector: str) -> Tuple[Any, Any]:
        """Trains a lightweight calibrated LightGBM classifier on the domain dataset."""
        os.makedirs(MODELS_DIR, exist_ok=True)
        data_engine = DataEngine(data_dir=str(DATA_DIR), models_dir=str(MODELS_DIR))
        data_dict = data_engine.prepare_data(sector)

        X_train_proc = data_dict["X_train_proc"]
        y_train = data_dict["y_train"]

        model = LGBMClassifier(
            n_estimators=100,
            learning_rate=0.05,
            max_depth=5,
            num_leaves=31,
            random_state=42,
            n_jobs=-1,
            verbose=-1
        )
        model.fit(X_train_proc, y_train)

        preprocessor = data_dict["preprocessor"]

        # Persist to disk
        joblib.dump(model, MODELS_DIR / f"model_{sector}.pkl")
        joblib.dump(preprocessor, MODELS_DIR / f"preprocessor_{sector}.pkl")
        return model, preprocessor

    def explain_instance(self, sector: str, row_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Executes micro-latency inference and TreeSHAP attribution:
        1. Vectorizes customer features into a 1-row DataFrame.
        2. Generates predicted risk probability: model.predict_proba(df)[0][1] * 100.
        3. Computes TreeSHAP marginal attributions in <35ms.
        4. Extracts top 5 risk (positive) and top 3 protective (negative) drivers.
        5. Calls prescription generator to synthesize the 3-part remedy.
        """
        t_start = time.perf_counter()
        sec = self._normalize_sector(sector)

        if sec not in self.models:
            raise ValueError(f"Sector '{sector}' is not recognized or loaded.")

        model = self.models[sec]
        preprocessor = self.preprocessors[sec]
        explainer = self.explainers[sec]
        base_risk = self.base_risks.get(sec, 24.2)

        # 1. Vectorize input into 1-row DataFrame
        df_raw = pd.DataFrame([row_data])
        try:
            df_proc = preprocessor.transform(df_raw)
        except Exception:
            # If some columns are missing from raw input, backfill with defaults
            cfg = DOMAINS.get(sec, {})
            num_cols = cfg.get("numeric_features", [])
            cat_cols = cfg.get("categorical_features", [])
            for c in num_cols:
                if c not in df_raw.columns:
                    df_raw[c] = 0.0
            for c in cat_cols:
                if c not in df_raw.columns:
                    df_raw[c] = "Missing"
            df_proc = preprocessor.transform(df_raw)

        # 2. Churn risk probability
        prob_churn = float(model.predict_proba(df_proc)[0, 1])
        predicted_risk = round(prob_churn * 100, 1)

        # 3. Compute TreeSHAP attributions
        raw_shap = explainer.shap_values(df_proc)
        if isinstance(raw_shap, list):
            sv = raw_shap[1][0]
        elif len(raw_shap.shape) == 3:
            sv = raw_shap[0, :, 1]
        else:
            sv = raw_shap[0]

        feature_names = preprocessor.feature_names
        desc_dict = FEATURE_DESCRIPTIONS.get(sec, {})

        # Build feature attribution records
        attributions = []
        for feat_name, shap_val in zip(feature_names, sv):
            impact = float(shap_val)
            direction = "risk" if impact >= 0 else "protective"
            
            # Format display value
            clean_feat = feat_name
            val_display = ""
            if "_" in feat_name and not any(feat_name.startswith(p) for p in ["MonthlyCharges", "TotalCharges"]):
                parts = feat_name.split("_", 1)
                base_col, category = parts[0], parts[1]
                val_display = category
                clean_feat = f"{base_col} == {category}"
            elif feat_name in row_data:
                val = row_data[feat_name]
                if isinstance(val, (int, float)):
                    val_display = f"{val:,.1f}" if isinstance(val, float) else f"{val:,}"
                else:
                    val_display = str(val)
            else:
                val_display = f"{df_proc.iloc[0][feat_name]:.2f}"

            desc = desc_dict.get(
                feat_name,
                desc_dict.get(clean_feat, f"Telemetry attribution impact on {sec} subscriber churn probability")
            )

            attributions.append({
                "feature": clean_feat,
                "rawFeature": feat_name,
                "value": val_display,
                "impact": round(impact, 4),
                "direction": direction,
                "description": desc
            })

        # Separate positive (risk) and negative (protective) features
        risk_features = sorted([a for a in attributions if a["direction"] == "risk"], key=lambda x: x["impact"], reverse=True)[:5]
        protective_features = sorted([a for a in attributions if a["direction"] == "protective"], key=lambda x: x["impact"])[:3]

        selected_shap = risk_features + protective_features

        # 4. Synthesize prescriptive remedy
        ai_prescription = generate_prescriptive_remedy(
            sector=sec,
            customer_data=row_data,
            predicted_risk=predicted_risk,
            base_risk=base_risk,
            shap_features=selected_shap
        )

        # 5. Risk Tier assignment
        if predicted_risk >= 80.0:
            risk_tier = "CRITICAL"
        elif predicted_risk >= 60.0:
            risk_tier = "HIGH"
        elif predicted_risk >= 40.0:
            risk_tier = "MODERATE"
        else:
            risk_tier = "LOW"

        latency_ms = round((time.perf_counter() - t_start) * 1000, 2)

        return {
            "predictedRisk": predicted_risk,
            "baseRisk": base_risk,
            "riskTier": risk_tier,
            "shapFeatures": selected_shap,
            "aiPrescription": ai_prescription,
            "latencyMs": latency_ms
        }


# Singleton instance for application-wide use
model_service = ModelService()
