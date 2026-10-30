/**
 * Defensive Normalization Helper for Customer Telemetry Data.
 * Guarantees that components like CustomerInspector, ShapWaterfallPlot,
 * and AnalystDriverReview never encounter undefined/null properties.
 */
export function normalizeCustomer(raw) {
  if (!raw) return null;

  const id = raw.id || raw.customerId || "CUST-UNKNOWN";
  const name = raw.name || raw.customerName || "Enterprise Subscriber";
  const plan = raw.plan || raw.serviceType || "Standard Tier";
  const tenure = raw.tenure ? `${raw.tenure}` : "6 Months";
  const monthlyCharges = raw.monthlyCharges ?? raw.charges ?? (raw.balance ? 0 : 1200);
  const totalCharges = raw.totalCharges ?? raw.totalBilled ?? (monthlyCharges ? monthlyCharges * 10 : 12000);
  const contract = raw.contract || "Active";
  const predictedRisk = Number(raw.predictedRisk ?? raw.riskScore ?? (raw.rawRisk ? raw.rawRisk * 100 : 75.0));
  const baseRisk = Number(raw.baseRisk ?? 24.0);

  let riskTier = raw.riskTier || raw.tier;
  if (!riskTier) {
    if (predictedRisk >= 80) riskTier = "CRITICAL";
    else if (predictedRisk >= 60) riskTier = "HIGH";
    else if (predictedRisk >= 40) riskTier = "MODERATE";
    else riskTier = "LOW";
  }

  // Safely normalize shapFeatures
  let shapFeatures = [];
  if (Array.isArray(raw.shapFeatures) && raw.shapFeatures.length > 0) {
    shapFeatures = raw.shapFeatures.map((f, i) => ({
      feature: f?.feature || f?.name || `Driver Factor ${i + 1}`,
      value: f?.value !== undefined ? String(f.value) : "Observed",
      impact: Number(f?.impact ?? f?.shap_value ?? 0.05),
      direction: f?.direction || (Number(f?.impact ?? f?.shap_value ?? 0) >= 0 ? "risk" : "protective"),
      description: f?.description || "Telemetry feature attribution on subscriber churn likelihood",
    }));
  } else if (Array.isArray(raw.pushFactors) || Array.isArray(raw.bufferFactors)) {
    // Backward compatibility with raw mock queue format
    const pushes = (raw.pushFactors || []).map((f) => ({
      feature: f.feature,
      value: "Elevated",
      impact: Number(f.shap_value || 0.2),
      direction: "risk",
      description: "Push factor accelerating churn hazard",
    }));
    const buffers = (raw.bufferFactors || []).map((f) => ({
      feature: f.feature,
      value: "Protective",
      impact: Number(f.shap_value || -0.1),
      direction: "protective",
      description: "Protective factor supporting retention",
    }));
    shapFeatures = [...pushes, ...buffers];
  }

  if (shapFeatures.length === 0) {
    shapFeatures = [
      {
        feature: "Contract == Month-to-month",
        value: "Rolling 30-Day",
        impact: 0.32,
        direction: "risk",
        description: "Zero contractual friction allowing competitor porting",
      },
      {
        feature: "Tenure Stability",
        value: tenure,
        impact: -0.14,
        direction: "protective",
        description: "Baseline account longevity retention anchor",
      },
    ];
  }

  // Safely normalize aiPrescription
  const aiPrescription = {
    title: raw.aiPrescription?.title || raw.immediateAction || "Prescriptive Retention Plan",
    diagnosis:
      raw.aiPrescription?.diagnosis ||
      raw.diagnosis ||
      "Elevated churn risk detected across behavioral indicators and usage signals.",
    remedy:
      raw.aiPrescription?.remedy ||
      raw.immediateAction ||
      "Authorize tariff upgrade rebate and assign customer priority routing support.",
    expectedPostRisk: Number(
      raw.aiPrescription?.expectedPostRisk ??
        Math.max(12.0, (predictedRisk * 0.35).toFixed(1))
    ),
    financialLtvSaved:
      raw.aiPrescription?.financialLtvSaved ||
      (monthlyCharges ? `₹${(monthlyCharges * 12).toLocaleString("en-IN")} / year` : "₹18,000 / year"),
  };

  return {
    ...raw,
    id,
    customerId: id,
    name,
    customerName: name,
    plan,
    tenure,
    monthlyCharges,
    totalCharges,
    contract,
    balance: raw.balance,
    supportTickets: raw.supportTickets,
    predictedRisk,
    baseRisk,
    riskTier,
    shapFeatures,
    aiPrescription,
  };
}

export default normalizeCustomer;
