"""
Explainable AI (XAI) Engine for OmniRetain AI.
Provides SHAP TreeExplainer abstractions, global cohort importance,
local customer waterfall attributions, and prescriptive counterfactual generation.
"""

from typing import Dict, Any, List, Optional, Tuple
import numpy as np
import pandas as pd
import shap

from config.domains import DOMAINS


class XAIEngine:
    """
    Unified Explainable AI wrapper providing global and local SHAP explanations,
    and counterfactual simulation.
    """

    def __init__(self, model: Any, preprocessor: Any, domain_id: str, background_data: Optional[pd.DataFrame] = None):
        self.model = model
        self.preprocessor = preprocessor
        self.domain_id = domain_id
        self.domain_cfg = DOMAINS[domain_id]
        self.feature_names = preprocessor.feature_names

        # Initialize TreeExplainer
        try:
            self.explainer = shap.TreeExplainer(self.model)
        except Exception:
            # Fallback to general Explainer with background summary if needed
            bg = background_data if background_data is not None else np.zeros((10, len(self.feature_names)))
            self.explainer = shap.Explainer(self.model, bg)

    def get_global_importance(self, X_sample: pd.DataFrame, top_n: int = 15) -> pd.DataFrame:
        """
        Computes mean absolute SHAP feature attributions across cohort.
        Returns sorted DataFrame: ['feature', 'mean_abs_shap', 'direction'].
        """
        # Calculate SHAP values
        raw_shap = self.explainer.shap_values(X_sample)
        
        # Handle list vs ndarray (binary classification shapes in shap)
        if isinstance(raw_shap, list):
            sv = raw_shap[1]  # positive class (churn)
        elif len(raw_shap.shape) == 3:
            sv = raw_shap[:, :, 1]
        else:
            sv = raw_shap

        mean_abs = np.mean(np.abs(sv), axis=0)
        mean_signed = np.mean(sv, axis=0)

        df_imp = pd.DataFrame({
            "feature": self.feature_names,
            "mean_abs_shap": mean_abs,
            "mean_signed_shap": mean_signed
        })

        df_imp["direction"] = np.where(df_imp["mean_signed_shap"] >= 0, "Increases Churn", "Decreases Churn")
        df_imp = df_imp.sort_values(by="mean_abs_shap", ascending=False).head(top_n).reset_index(drop=True)
        return df_imp

    def get_local_explanation(self, sample_processed: pd.DataFrame) -> Dict[str, Any]:
        """
        Generates local SHAP waterfall components for a single customer record.
        Returns base_value, predicted_prob, push_factors, and buffer_factors.
        """
        if isinstance(sample_processed, pd.Series):
            sample_df = sample_processed.to_frame().T
        else:
            sample_df = sample_processed.copy()

        # Compute SHAP values
        raw_shap = self.explainer.shap_values(sample_df)
        
        if isinstance(raw_shap, list):
            sv = raw_shap[1][0]
        elif len(raw_shap.shape) == 3:
            sv = raw_shap[0, :, 1]
        else:
            sv = raw_shap[0]

        # Base value (expected value)
        expected_val = self.explainer.expected_value
        if isinstance(expected_val, (list, np.ndarray)):
            base_val = float(expected_val[1] if len(expected_val) > 1 else expected_val[0])
        else:
            base_val = float(expected_val)

        # Predict probability
        if hasattr(self.model, "predict_proba"):
            prob = float(self.model.predict_proba(sample_df)[0, 1])
        else:
            prob = float(1.0 / (1.0 + np.exp(-self.model.decision_function(sample_df)[0])))

        # Construct feature attributions
        attributions = []
        for feat_name, val, shap_val in zip(self.feature_names, sample_df.values[0], sv):
            attributions.append({
                "feature": feat_name,
                "value": float(val),
                "shap_value": float(shap_val),
                "abs_shap": abs(float(shap_val)),
                "impact": "Increases Risk" if shap_val > 0 else "Lowers Risk"
            })

        df_attr = pd.DataFrame(attributions).sort_values(by="abs_shap", ascending=False).reset_index(drop=True)

        push_factors = df_attr[df_attr["shap_value"] > 0].copy()
        buffer_factors = df_attr[df_attr["shap_value"] <= 0].copy()

        return {
            "base_value": base_val,
            "predicted_prob": prob,
            "attributions_df": df_attr,
            "push_factors": push_factors,
            "buffer_factors": buffer_factors
        }

    def get_counterfactual(
        self,
        customer_raw: pd.DataFrame,
        target_prob: float = 0.30
    ) -> List[Dict[str, Any]]:
        """
        Explores lowest-cost actionable feature modifications to reduce churn risk
        towards or below the target alert threshold.
        """
        # Current probability
        proc_current = self.preprocessor.transform(customer_raw)
        curr_prob = float(self.model.predict_proba(proc_current)[0, 1])

        rules = self.domain_cfg.get("prescriptive_rules", [])
        candidates = []

        for rule in rules:
            feat = rule.get("counterfactual_feature")
            if not feat or feat not in customer_raw.columns:
                continue

            # Clone customer record
            mod_df = customer_raw.copy()
            curr_val = mod_df[feat].values[0]

            # Determine new candidate value
            if "counterfactual_target" in rule:
                new_val = rule["counterfactual_target"]
            elif "counterfactual_target_delta" in rule:
                try:
                    new_val = float(curr_val) + float(rule["counterfactual_target_delta"])
                except Exception:
                    continue
            else:
                continue

            # Skip if value is already at target
            if str(curr_val).strip() == str(new_val).strip():
                continue

            mod_df[feat] = new_val

            # Compute new probability
            try:
                mod_proc = self.preprocessor.transform(mod_df)
                new_prob = float(self.model.predict_proba(mod_proc)[0, 1])
                prob_reduction = curr_prob - new_prob

                if prob_reduction > 0:
                    candidates.append({
                        "feature": feat,
                        "original_value": curr_val,
                        "recommended_value": new_val,
                        "original_prob": curr_prob,
                        "new_prob": new_prob,
                        "prob_reduction": prob_reduction,
                        "reaches_target": new_prob <= target_prob,
                        "action_title": rule["title"],
                        "action_desc": rule["action"],
                        "department": rule.get("department", "Retention Operations")
                    })
            except Exception:
                continue

        # Sort candidates by highest probability reduction
        candidates = sorted(candidates, key=lambda x: x["prob_reduction"], reverse=True)
        return candidates[:2]  # Return top 2 lowest-cost, highest-impact shifts
