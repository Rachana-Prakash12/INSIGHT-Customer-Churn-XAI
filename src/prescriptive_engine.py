"""
Domain-Specific Prescriptive Strategy Engine for OmniRetain AI.
Translates raw SHAP risk attributions into targeted retention playbooks,
business interventions, and counterfactual action plans.
"""

from typing import Dict, Any, List
import pandas as pd
from config.domains import DOMAINS


def evaluate_condition(actual_val: Any, op: str, expected_val: Any) -> bool:
    """Evaluates declarative business conditions safely."""
    try:
        if op == "contains":
            return str(expected_val).lower() in str(actual_val).lower()
        elif op == "in":
            if isinstance(expected_val, list):
                return str(actual_val).strip() in [str(x).strip() for x in expected_val]
            return str(actual_val).strip() == str(expected_val).strip()
        elif op == "==":
            return float(actual_val) == float(expected_val) if isinstance(expected_val, (int, float)) else str(actual_val) == str(expected_val)
        elif op == ">":
            return float(actual_val) > float(expected_val)
        elif op == ">=":
            return float(actual_val) >= float(expected_val)
        elif op == "<":
            return float(actual_val) < float(expected_val)
        elif op == "<=":
            return float(actual_val) <= float(expected_val)
    except Exception:
        return False
    return False


class PrescriptiveEngine:
    """
    Retention playbook generation engine driven by domain business rules
    and individual customer SHAP push factors.
    """

    def __init__(self, domain_id: str):
        self.domain_id = domain_id
        self.domain_cfg = DOMAINS[domain_id]
        self.rules = self.domain_cfg.get("prescriptive_rules", [])

    def generate_recommendations(
        self,
        customer_raw: pd.DataFrame,
        push_factors: pd.DataFrame,
        churn_prob: float
    ) -> List[Dict[str, Any]]:
        """
        Generates prioritized prescriptive playbooks for a specific customer.
        Matches top SHAP push factors against domain-specific business policies.
        """
        recommendations = []
        matched_features = set()

        # Extract top push features from SHAP
        top_push_features = push_factors.head(5)["feature"].tolist() if not push_factors.empty else []

        # 1. Evaluate specific rule triggers based on customer's actual values
        for rule in self.rules:
            feat = rule.get("trigger_feature")
            op = rule.get("op", "==")
            expected_val = rule.get("val")
            
            # Check if this feature is present in raw data
            if feat in customer_raw.columns:
                val = customer_raw[feat].values[0]

                if evaluate_condition(val, op, expected_val):
                    # Determine if this feature was also a SHAP push factor
                    is_shap_driver = any(feat.lower() in p.lower() for p in top_push_features)
                    
                    urgency = rule.get("urgency", "Medium")
                    if churn_prob > 0.65 and is_shap_driver:
                        urgency = "Immediate"

                    recommendations.append({
                        "title": rule["title"],
                        "action": rule["action"],
                        "impact": rule["expected_impact"],
                        "department": rule["department"],
                        "urgency": urgency,
                        "feature": f"{feat} = {val}",
                        "is_shap_driver": is_shap_driver,
                        "counterfactual_feature": rule.get("counterfactual_feature"),
                        "counterfactual_target": rule.get("counterfactual_target")
                    })
                    matched_features.add(feat)

        # Sort recommendations: SHAP drivers first, then by urgency
        urgency_rank = {"Immediate": 3, "High": 2, "Medium": 1, "Low": 0}
        recommendations.sort(
            key=lambda r: (1 if r["is_shap_driver"] else 0, urgency_rank.get(r["urgency"], 0)),
            reverse=True
        )

        # 2. If no rules matched or low risk, provide default proactive retention playbook
        if not recommendations:
            if churn_prob > 0.40:
                recommendations.append({
                    "title": "Proactive Loyalty Engagement Outreach",
                    "action": "Schedule high-touch check-in call with senior relationship manager to review account satisfaction and offer tailored perk.",
                    "impact": "-10% Churn Probability",
                    "department": "Customer Success",
                    "urgency": "Medium",
                    "feature": "Multi-factor Risk Convergence",
                    "is_shap_driver": False
                })
            else:
                recommendations.append({
                    "title": "Healthy Account Maintenance & Brand Advocacy",
                    "action": "Customer demonstrates healthy engagement. Send anniversary appreciation note and enroll into VIP referral bonus rewards program.",
                    "impact": "Account Health Sustained",
                    "department": "Loyalty Program",
                    "urgency": "Low",
                    "feature": "Low Overall Churn Probability",
                    "is_shap_driver": False
                })

        return recommendations[:3]  # Return top 3 most targeted actions
