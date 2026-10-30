"""
INSIGHT Enterprise Simulation Service.
Calibrates operational cost models against customer churn datasets
to simulate 'What-If' interventions across Telecom, Banking, and E-Commerce.
"""

from typing import Dict, Any, List, Optional
import math
import numpy as np


# Pre-calibrated enterprise policy archetypes for each industry
DEFAULT_POLICIES: List[Dict[str, Any]] = [
    {
        "policyId": "pol_telco_001",
        "industry": "telecom",
        "title": "Tier-1 Technical Support Staff Augmentation",
        "description": "Deploy dedicated technical support specialists to eliminate ticket wait-times for uncommitted month-to-month subscribers with high recurring charges.",
        "generatedBy": "GEMINI_PRESCRIPTIVE_ENGINE",
        "rootCauseDrivers": [
            "TechSupport == 'No'",
            "MonthlyCharges > $80",
            "Contract == 'Month-to-month'"
        ],
        "aiRecommendedValue": 10,
        "minRange": 1,
        "maxRange": 25,
        "step": 1,
        "unit": "support_engineers",
        "unitLabel": "Support Engineers Hired",
        "currencySymbol": "$",
        "simulationConfig": {
            "costPerUnitMonthly": 4500,          # $4,500 monthly salary + benefits
            "ticketsResolvedPerUnit": 120,       # 120 tickets resolved per agent/month
            "churnReductionRatePerUnit": 0.024,  # Baseline reduction factor
            "diminishingExponent": 0.16,         # Saturation curve parameter
            "targetAudienceAtRisk": 1420,        # Month-to-month subscribers lacking tech support
            "avgCustomerLtv": 1850,              # Average CLV over 24-month horizon
            "clvMonthlyPreservedRatio": 0.065    # Monthly recognized revenue retention
        },
        "status": "UNDER_ANALYST_REVIEW",
        "consensusSummary": None,
        "adminVerdict": None,
        "createdAt": "2026-10-29T20:00:00Z"
    },
    {
        "policyId": "pol_telco_002",
        "industry": "telecom",
        "title": "Fiber Multi-Service Retention Rebate & AutoPay Incentive",
        "description": "Deliver a targeted contract renewal discount and AutoPay setup credit to subscribers with electronic check billing and high monthly churn propensity.",
        "generatedBy": "GEMINI_PRESCRIPTIVE_ENGINE",
        "rootCauseDrivers": [
            "PaymentMethod == 'Electronic check'",
            "InternetService == 'Fiber optic'",
            "tenure < 12"
        ],
        "aiRecommendedValue": 15,
        "minRange": 5,
        "maxRange": 35,
        "step": 1,
        "unit": "percentage_rebate",
        "unitLabel": "Monthly Rebate (%)",
        "currencySymbol": "$",
        "simulationConfig": {
            "costPerUnitMonthly": 1250,          # Cost per 1% discount subsidy across cohort
            "ticketsResolvedPerUnit": 0,
            "churnReductionRatePerUnit": 0.028,
            "diminishingExponent": 0.11,
            "targetAudienceAtRisk": 1850,
            "avgCustomerLtv": 1920,
            "clvMonthlyPreservedRatio": 0.072
        },
        "status": "UNDER_ANALYST_REVIEW",
        "consensusSummary": None,
        "adminVerdict": None,
        "createdAt": "2026-10-29T20:05:00Z"
    },
    {
        "policyId": "pol_bank_001",
        "industry": "bank",
        "title": "Dedicated Affluent Relationship Manager Expansion",
        "description": "Expand retail relationship management desks to conduct high-touch financial checkups for inactive accounts holding balances exceeding €40,000.",
        "generatedBy": "GEMINI_PRESCRIPTIVE_ENGINE",
        "rootCauseDrivers": [
            "active_member == 0",
            "balance > €40,000",
            "products_number == 1"
        ],
        "aiRecommendedValue": 8,
        "minRange": 1,
        "maxRange": 20,
        "step": 1,
        "unit": "relationship_managers",
        "unitLabel": "Relationship Managers Appointed",
        "currencySymbol": "€",
        "simulationConfig": {
            "costPerUnitMonthly": 5000,          # €60,000 annual salary = €5,000/mo
            "ticketsResolvedPerUnit": 150,       # Portfolio capacity: 150 accounts/RM
            "churnReductionRatePerUnit": 0.038,
            "diminishingExponent": 0.19,
            "targetAudienceAtRisk": 1180,        # Inactive high-balance accounts
            "avgCustomerLtv": 4200,              # Net interest margin + wealth fee preservation
            "clvMonthlyPreservedRatio": 0.058
        },
        "status": "UNDER_ANALYST_REVIEW",
        "consensusSummary": None,
        "adminVerdict": None,
        "createdAt": "2026-10-29T20:10:00Z"
    },
    {
        "policyId": "pol_bank_002",
        "industry": "bank",
        "title": "Premier Savings Yield Booster (+0.75% APY)",
        "description": "Offer an automated 12-month deposit booster to stop outbound capital flight to competitive high-yield fintech alternatives.",
        "generatedBy": "GEMINI_PRESCRIPTIVE_ENGINE",
        "rootCauseDrivers": [
            "balance > €60,000",
            "credit_score < 650",
            "tenure <= 3"
        ],
        "aiRecommendedValue": 75,
        "minRange": 25,
        "maxRange": 150,
        "step": 5,
        "unit": "basis_points",
        "unitLabel": "Interest Yield Booster (BPS)",
        "currencySymbol": "€",
        "simulationConfig": {
            "costPerUnitMonthly": 380,           # Cost per basis point across deposit base
            "ticketsResolvedPerUnit": 0,
            "churnReductionRatePerUnit": 0.0075,
            "diminishingExponent": 0.022,
            "targetAudienceAtRisk": 920,
            "avgCustomerLtv": 5100,
            "clvMonthlyPreservedRatio": 0.052
        },
        "status": "UNDER_ANALYST_REVIEW",
        "consensusSummary": None,
        "adminVerdict": None,
        "createdAt": "2026-10-29T20:15:00Z"
    },
    {
        "policyId": "pol_ecom_001",
        "industry": "ecommerce",
        "title": "Micro-Fulfillment Regional Express Route Integration",
        "description": "Establish dedicated rapid-fulfillment dispatch routes to shorten delivery transit times for shoppers who filed shipping-related complaints.",
        "generatedBy": "GEMINI_PRESCRIPTIVE_ENGINE",
        "rootCauseDrivers": [
            "Complain == 1",
            "WarehouseToHome > 20 days",
            "SatisfactionScore <= 2"
        ],
        "aiRecommendedValue": 6,
        "minRange": 1,
        "maxRange": 16,
        "step": 1,
        "unit": "fulfillment_nodes",
        "unitLabel": "Micro-Fulfillment Hubs Active",
        "currencySymbol": "$",
        "simulationConfig": {
            "costPerUnitMonthly": 6200,          # Logistics & micro-warehouse lease per node
            "ticketsResolvedPerUnit": 300,       # 300 express shipments/day capacity
            "churnReductionRatePerUnit": 0.045,
            "diminishingExponent": 0.22,
            "targetAudienceAtRisk": 1650,        # Disgruntled shoppers with long transit
            "avgCustomerLtv": 920,               # Annual GMV gross margin
            "clvMonthlyPreservedRatio": 0.088
        },
        "status": "UNDER_ANALYST_REVIEW",
        "consensusSummary": None,
        "adminVerdict": None,
        "createdAt": "2026-10-29T20:20:00Z"
    },
    {
        "policyId": "pol_ecom_002",
        "industry": "ecommerce",
        "title": "Executive Instant Wallet Credit & Priority CX Concierge",
        "description": "Issue algorithmic instant shopping wallet balance injections within 2 hours of a complaint event to prevent immediate churn.",
        "generatedBy": "GEMINI_PRESCRIPTIVE_ENGINE",
        "rootCauseDrivers": [
            "Complain == 1",
            "DaySinceLastOrder > 14",
            "CashbackAmount < $120"
        ],
        "aiRecommendedValue": 25,
        "minRange": 10,
        "maxRange": 60,
        "step": 5,
        "unit": "wallet_dollars",
        "unitLabel": "Instant Wallet Credit ($)",
        "currencySymbol": "$",
        "simulationConfig": {
            "costPerUnitMonthly": 1100,          # Monthly disbursement cost per $1 wallet credit
            "ticketsResolvedPerUnit": 0,
            "churnReductionRatePerUnit": 0.019,
            "diminishingExponent": 0.065,
            "targetAudienceAtRisk": 2100,
            "avgCustomerLtv": 840,
            "clvMonthlyPreservedRatio": 0.095
        },
        "status": "UNDER_ANALYST_REVIEW",
        "consensusSummary": None,
        "adminVerdict": None,
        "createdAt": "2026-10-29T20:25:00Z"
    }
]


class SimulationService:
    def __init__(self):
        self.policies: Dict[str, Dict[str, Any]] = {p["policyId"]: p for p in DEFAULT_POLICIES}

    def get_policies(self, industry: Optional[str] = None) -> List[Dict[str, Any]]:
        """Returns registered policies, optionally filtered by domain."""
        if not industry or industry.lower() == "all":
            return list(self.policies.values())
        
        normalized = industry.lower()
        if normalized == "banking":
            normalized = "bank"
        return [p for p in self.policies.values() if p["industry"] == normalized]

    def get_policy(self, policy_id: str) -> Optional[Dict[str, Any]]:
        return self.policies.get(policy_id)

    def calculate_simulation(
        self,
        tested_value: float,
        config: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Executes enterprise prescriptive financial calculations:
        - Total Operational Cost = Tested Units * Cost Per Unit
        - Diminishing Returns Retention = Target Audience * (1 - exp(-k * Units))
        - Preserved Revenue = Retained Accounts * (Avg CLV * Monthly Horizon Factor)
        - Net ROI = Saved Revenue - Total Cost
        - Efficiency Ratio = Saved Revenue / Total Cost
        """
        cost_per_unit = float(config.get("costPerUnitMonthly", 4500))
        target_audience = float(config.get("targetAudienceAtRisk", 1500))
        k = float(config.get("diminishingExponent", 0.16))
        clv = float(config.get("avgCustomerLtv", 1800))
        clv_ratio = float(config.get("clvMonthlyPreservedRatio", 0.065))

        units = max(0.0, float(tested_value))

        # 1. Total Cost
        projected_monthly_cost = round(units * cost_per_unit, 2)

        # 2. Diminishing returns curve for retained accounts
        # Saturation formula: R(units) = target * (1 - e^(-k * units))
        retention_fraction = 1.0 - math.exp(-k * units)
        # Cap at 85% realistic maximum operational resolution
        retention_fraction = min(0.85, retention_fraction)
        projected_customers_retained = int(round(target_audience * retention_fraction))

        # 3. Monthly Saved Revenue
        # Monthly recognized value of preserved accounts
        projected_revenue_saved = round(projected_customers_retained * (clv * clv_ratio), 2)

        # 4. Net Monthly Profit / ROI Impact
        net_monthly_roi = round(projected_revenue_saved - projected_monthly_cost, 2)

        # 5. Efficiency Ratio
        efficiency_ratio = round(projected_revenue_saved / max(projected_monthly_cost, 1.0), 2)

        return {
            "testedParameterValue": units,
            "projectedMonthlyCost": projected_monthly_cost,
            "projectedCustomersRetained": projected_customers_retained,
            "projectedRevenueSaved": projected_revenue_saved,
            "netMonthlyRoi": net_monthly_roi,
            "efficiencyRatio": efficiency_ratio,
            "retentionPercentage": round(retention_fraction * 100, 1),
            "targetAudienceAtRisk": int(target_audience)
        }

    def generate_simulation_curves(
        self,
        policy_id: str,
        custom_config: Optional[Dict[str, Any]] = None,
        num_points: int = 25
    ) -> Dict[str, Any]:
        """
        Generates full continuous simulation curves across the parameter spectrum
        for Plotly rendering, identifying the optimal point and break-even point.
        """
        policy = self.get_policy(policy_id)
        if not policy:
            raise ValueError(f"Policy '{policy_id}' not found.")

        config = custom_config or policy["simulationConfig"]
        min_range = float(policy.get("minRange", 1))
        max_range = float(policy.get("maxRange", 25))
        
        x_values = np.linspace(min_range, max_range, num_points).tolist()
        
        curve_data = []
        best_net_roi = -float("inf")
        optimal_units = policy["aiRecommendedValue"]
        break_even_units = None

        for x in x_values:
            sim = self.calculate_simulation(x, config)
            curve_data.append({
                "units": round(x, 2),
                "cost": sim["projectedMonthlyCost"],
                "savedRevenue": sim["projectedRevenueSaved"],
                "netRoi": sim["netMonthlyRoi"],
                "retainedAccounts": sim["projectedCustomersRetained"],
                "efficiencyRatio": sim["efficiencyRatio"]
            })

            # Check optimal inflection point (peak net profit)
            if sim["netMonthlyRoi"] > best_net_roi:
                best_net_roi = sim["netMonthlyRoi"]
                optimal_units = round(x, 1)

            # Check break even (first point where revenue >= cost)
            if break_even_units is None and sim["projectedRevenueSaved"] >= sim["projectedMonthlyCost"]:
                break_even_units = round(x, 1)

        return {
            "policyId": policy_id,
            "policyTitle": policy["title"],
            "unit": policy["unit"],
            "unitLabel": policy["unitLabel"],
            "currencySymbol": policy["currencySymbol"],
            "aiRecommendedValue": policy["aiRecommendedValue"],
            "optimalUnits": optimal_units,
            "breakEvenUnits": break_even_units or round(min_range, 1),
            "curvePoints": curve_data
        }


simulation_service = SimulationService()
