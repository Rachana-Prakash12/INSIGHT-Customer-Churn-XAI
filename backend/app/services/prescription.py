"""
Deterministic XAI Prescriptive Remedy Generator for INSIGHT.
Synthesizes executive 3-part retention remedies (diagnosis, remedy, post-risk impact,
and financial LTV saved) directly from TreeSHAP feature attributions and customer profile.
"""

from typing import Dict, Any, List


def generate_prescriptive_remedy(
    sector: str,
    customer_data: Dict[str, Any],
    predicted_risk: float,
    base_risk: float,
    shap_features: List[Dict[str, Any]]
) -> Dict[str, Any]:
    """
    Synthesizes a structured 3-part prescriptive remedy tailored to the
    customer's industry, high-impact TreeSHAP drivers, and financial profile.
    """
    sector = (sector or "telecom").lower()
    if sector in ["telco", "telecom"]:
        return _generate_telecom_prescription(customer_data, predicted_risk, shap_features)
    elif sector in ["bank", "banking"]:
        return _generate_banking_prescription(customer_data, predicted_risk, shap_features)
    elif sector in ["ecommerce", "e-commerce", "retail"]:
        return _generate_ecommerce_prescription(customer_data, predicted_risk, shap_features)
    else:
        return _generate_generic_prescription(customer_data, predicted_risk, shap_features)


def _generate_telecom_prescription(
    data: Dict[str, Any],
    predicted_risk: float,
    shap_features: List[Dict[str, Any]]
) -> Dict[str, Any]:
    # Extract key customer dimensions
    contract = str(data.get("Contract", "Month-to-month"))
    tech_support = str(data.get("TechSupport", "No"))
    monthly_charges = float(data.get("MonthlyCharges", 1499.0))
    tenure = float(data.get("tenure", 6.0))
    payment_method = str(data.get("PaymentMethod", "Electronic check"))

    # Identify primary push driver
    risk_drivers = [f for f in shap_features if f.get("direction") == "risk"]
    top_driver_name = risk_drivers[0]["feature"] if risk_drivers else "Tariff Friction"

    # Targeted rules
    if "month" in contract.lower():
        title = "Contracted Tariff Shield & VIP Tech Priority"
        diagnosis = (
            f"Subscriber operates on flexible {contract} agreement with high monthly billing (₹{int(monthly_charges):,}). "
            f"Absence of commitment creates immediate vulnerability to competing fiber promotions."
        )
        remedy = (
            f"Authorize 12-Month contract migration bundle with ₹{min(int(monthly_charges * 0.15), 350)} monthly loyalty cashback "
            f"and complimentary 1-year VIP Technical Concierge support priority."
        )
    elif tech_support in ["No", "0", "No internet service"]:
        title = "Priority Tech Concierge & Fiber Line Diagnostic"
        diagnosis = (
            f"Lack of dedicated technical support channel amidst line usage generates recurring customer friction, "
            f"compounded by top risk driver '{top_driver_name}'."
        )
        remedy = (
            "Dispatch senior field engineer for complimentary home fiber diagnostic within 24h, "
            "and provision 6 months zero-cost Cyber Security & VIP Tech Shield."
        )
    elif "electronic" in payment_method.lower():
        title = "Auto-Pay Transition & Cashback Incentive"
        diagnosis = (
            "Manual payment workflow creates recurring monthly friction points and delayed renewal decisions."
        )
        remedy = (
            "Enroll customer into Automated UPI/Card billing with immediate ₹200 wallet rebate "
            "and 5GB permanent monthly rollover bandwidth bonus."
        )
    else:
        title = "High-Value Subscriber Retention Protocol"
        diagnosis = (
            f"Multi-factor retention hazard identified at {predicted_risk:.1f}% churn risk, "
            f"primarily accelerated by {top_driver_name}."
        )
        remedy = (
            "Execute direct relationship manager check-in with tailored service bundle discount "
            "and complimentary OTT Entertainment Pass (Hotstar & Prime Video)."
        )

    # Post-intervention risk calculation
    reduction_factor = 0.65 if predicted_risk > 70 else 0.50
    expected_post_risk = round(max(10.0, predicted_risk * (1.0 - reduction_factor)), 1)
    
    # Financial LTV saved (annual revenue protected)
    annual_rev = monthly_charges * 12
    financial_ltv = f"₹{int(annual_rev):,} / year"

    return {
        "title": title,
        "diagnosis": diagnosis,
        "remedy": remedy,
        "expectedPostRisk": expected_post_risk,
        "financialLtvSaved": financial_ltv
    }


def _generate_banking_prescription(
    data: Dict[str, Any],
    predicted_risk: float,
    shap_features: List[Dict[str, Any]]
) -> Dict[str, Any]:
    active_member = int(data.get("active_member", 0))
    products_count = int(data.get("products_number", 1))
    balance = float(data.get("balance", 120000.0))
    age = float(data.get("age", 42.0))

    risk_drivers = [f for f in shap_features if f.get("direction") == "risk"]
    top_driver_name = risk_drivers[0]["feature"] if risk_drivers else "Account Inactivity"

    if active_member == 0:
        title = "Dormancy Reactivation & Premium Yield Booster"
        diagnosis = (
            f"Customer account shows zero transactional engagement over recent 60-day window despite maintaining "
            f"₹{int(balance):,} in balance, triggering acute attrition risk."
        )
        remedy = (
            "Activate +0.75% High-Yield Savings Booster on current balance, waive all debit card fees, "
            "and assign personal wealth advisor for structured portfolio review."
        )
    elif products_count == 1:
        title = "Relationship Expansion: SIP Wealth & Pre-Approved Credit Card"
        diagnosis = (
            "Single-product relationship creates near-zero switching friction for primary banking transactions."
        )
        remedy = (
            "Offer pre-approved zero-fee Platinum Cashback Credit Card and complimentary Robo-Advisory SIP account "
            "with ₹1,000 initial bonus funding credit."
        )
    elif balance == 0:
        title = "Primary Salary Account Migration & Direct Deposit Match"
        diagnosis = (
            "Zero account balance indicates customer uses account solely as secondary transit facility."
        )
        remedy = (
            "Propose payroll direct-deposit enrollment with ₹2,500 recurring cashback incentive and zero-minimum balance lifetime waiver."
        )
    else:
        title = "Affluent Relationship Protection Protocol"
        diagnosis = (
            f"Accelerating churn signals ({predicted_risk:.1f}% probability) concentrated around {top_driver_name}."
        )
        remedy = (
            "Deliver priority concierge banking service with custom fixed-deposit rate lock and dedicated branch manager hotline."
        )

    expected_post_risk = round(max(8.5, predicted_risk * 0.35), 1)
    protected_value = max(balance * 0.04, 25000.0)
    financial_ltv = f"₹{int(protected_value):,} / year"

    return {
        "title": title,
        "diagnosis": diagnosis,
        "remedy": remedy,
        "expectedPostRisk": expected_post_risk,
        "financialLtvSaved": financial_ltv
    }


def _generate_ecommerce_prescription(
    data: Dict[str, Any],
    predicted_risk: float,
    shap_features: List[Dict[str, Any]]
) -> Dict[str, Any]:
    tenure = float(data.get("Tenure", 3.0))
    complaints = int(data.get("Complain", 0))
    days_since_order = float(data.get("DaySinceLastOrder", 15.0))
    cashback = float(data.get("CashbackAmount", 180.0))

    risk_drivers = [f for f in shap_features if f.get("direction") == "risk"]
    top_driver_name = risk_drivers[0]["feature"] if risk_drivers else "Order Velocity Decay"

    if complaints > 0:
        title = "Service Recovery & Executive Customer Concierge"
        diagnosis = (
            "Recent unresolved complaint combined with declining purchase frequency has severely eroded shopper trust."
        )
        remedy = (
            "Trigger automated apology credit voucher of ₹500, guarantee priority shipping, "
            "and assign senior resolution specialist to verify delivery satisfaction."
        )
    elif days_since_order > 10:
        title = "Cart Re-Engagement & Category Discount Pass"
        diagnosis = (
            f"Repurchase lapse detected ({int(days_since_order)} days since last order) signaling customer migration toward competitor marketplaces."
        )
        remedy = (
            "Deploy personalized 20% discount code on highest-affinity product category, "
            "paired with 30-day complimentary Express Prime Shipping trial."
        )
    else:
        title = "VIP Loyalty Tier Acceleration & Cashback Match"
        diagnosis = (
            f"Shopper churn likelihood elevated to {predicted_risk:.1f}% under influence of {top_driver_name}."
        )
        remedy = (
            "Upgrade shopper to Gold VIP Loyalty tier with double cashback rewards on the next 3 purchases."
        )

    expected_post_risk = round(max(12.0, predicted_risk * 0.38), 1)
    financial_ltv = f"₹{int(max(cashback * 15, 14500.0)):,} / year"

    return {
        "title": title,
        "diagnosis": diagnosis,
        "remedy": remedy,
        "expectedPostRisk": expected_post_risk,
        "financialLtvSaved": financial_ltv
    }


def _generate_generic_prescription(
    data: Dict[str, Any],
    predicted_risk: float,
    shap_features: List[Dict[str, Any]]
) -> Dict[str, Any]:
    expected_post_risk = round(max(15.0, predicted_risk * 0.45), 1)
    return {
        "title": "Comprehensive Proactive Retention Intervention",
        "diagnosis": f"Subscriber demonstrates {predicted_risk:.1f}% churn risk across multi-factor behavioural telemetry.",
        "remedy": "Schedule direct senior account manager consultation with personalized incentive package and contract renewal rebate.",
        "expectedPostRisk": expected_post_risk,
        "financialLtvSaved": "₹18,000 / year"
    }
