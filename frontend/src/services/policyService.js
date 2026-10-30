/**
 * INSIGHT Policy & Consensus Governance Data Service
 * Supports Firestore collections:
 *   - policies/{policyId}
 *   - policies/{policyId}/analystReviews/{analystUid}
 *   - users/{uid} (reputation metrics)
 * Includes resilient localStorage synchronization, backend simulation API integration,
 * and automatic Gemini consensus trigger.
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import axios from "axios";

const API_BASE = "http://localhost:8000";

// Default calibrated policies matching IEEE / enterprise prescriptive guidelines
export const INITIAL_POLICIES = [
  {
    policyId: "pol_telco_001",
    industry: "telecom",
    title: "Tier-1 Technical Support Staff Augmentation",
    description: "Augment dedicated technical support specialists to eliminate ticket resolution wait-times for uncommitted month-to-month subscribers with high charges.",
    generatedBy: "GEMINI_PRESCRIPTIVE_ENGINE",
    rootCauseDrivers: ["TechSupport == 'No'", "MonthlyCharges > ₹2,200", "Contract == 'Month-to-month'"],
    aiRecommendedValue: 10,
    minRange: 1,
    maxRange: 25,
    step: 1,
    unit: "support_engineers",
    unitLabel: "Support Engineers Hired",
    currencySymbol: "₹",
    simulationConfig: {
      costPerUnitMonthly: 4500,
      ticketsResolvedPerUnit: 120,
      churnReductionRatePerUnit: 0.024,
      diminishingExponent: 0.16,
      targetAudienceAtRisk: 1420,
      avgCustomerLtv: 1850,
      clvMonthlyPreservedRatio: 0.065,
    },
    status: "UNDER_ANALYST_REVIEW",
    consensusSummary: null,
    adminVerdict: null,
    createdAt: "2026-10-29T20:00:00Z",
  },
  {
    policyId: "pol_telco_002",
    industry: "telecom",
    title: "Fiber Optic Renewal Rebate & AutoPay Incentive",
    description: "Issue targeted contract retention discounts and AutoPay setup credit to subscribers with electronic check billing and short tenure.",
    generatedBy: "GEMINI_PRESCRIPTIVE_ENGINE",
    rootCauseDrivers: ["PaymentMethod == 'Electronic check'", "InternetService == 'Fiber optic'", "tenure < 12"],
    aiRecommendedValue: 15,
    minRange: 5,
    maxRange: 35,
    step: 1,
    unit: "percentage_rebate",
    unitLabel: "Monthly Rebate (%)",
    currencySymbol: "₹",
    simulationConfig: {
      costPerUnitMonthly: 1250,
      ticketsResolvedPerUnit: 0,
      churnReductionRatePerUnit: 0.028,
      diminishingExponent: 0.11,
      targetAudienceAtRisk: 1850,
      avgCustomerLtv: 1920,
      clvMonthlyPreservedRatio: 0.072,
    },
    status: "SUBMITTED_TO_ADMIN",
    consensusSummary: {
      majorityVerdict: "APPROVE",
      consensusTally: { APPROVE: 2, REQUEST_MODIFICATION: 1, REJECT: 0 },
      averageTestedValue: 14.5,
      meanProjectedRoi: 22400,
      totalVotes: 3,
      executiveBrief: "Peer analysts strongly endorse the 14-15% rebate band. Testing confirms an average net monthly ROI of ₹22,400 with break-even achieved at 8% rebate. Recommended for immediate operational rollout.",
    },
    adminVerdict: null,
    createdAt: "2026-10-29T20:05:00Z",
  },
  {
    policyId: "pol_bank_001",
    industry: "bank",
    title: "Dedicated Affluent Relationship Manager Expansion",
    description: "Assign dedicated relationship managers to high-touch conduct portfolio checkups for inactive accounts holding balances exceeding €40,000.",
    generatedBy: "GEMINI_PRESCRIPTIVE_ENGINE",
    rootCauseDrivers: ["active_member == 0", "balance > €40,000", "products_number == 1"],
    aiRecommendedValue: 8,
    minRange: 1,
    maxRange: 20,
    step: 1,
    unit: "relationship_managers",
    unitLabel: "Relationship Managers Appointed",
    currencySymbol: "€",
    simulationConfig: {
      costPerUnitMonthly: 5000,
      ticketsResolvedPerUnit: 150,
      churnReductionRatePerUnit: 0.038,
      diminishingExponent: 0.19,
      targetAudienceAtRisk: 1180,
      avgCustomerLtv: 4200,
      clvMonthlyPreservedRatio: 0.058,
    },
    status: "SUBMITTED_TO_ADMIN",
    consensusSummary: {
      majorityVerdict: "REQUEST_MODIFICATION",
      consensusTally: { APPROVE: 1, REQUEST_MODIFICATION: 2, REJECT: 0 },
      averageTestedValue: 6.5,
      meanProjectedRoi: 19800,
      totalVotes: 3,
      executiveBrief: "Analyst simulations demonstrate that hiring 8 RMs results in marginal capacity over-allocation past month 3. Modifying the initial cohort to 6-7 RMs preserves an efficiency ratio of 1.62 and saves €10,000/mo in fixed overhead.",
    },
    adminVerdict: null,
    createdAt: "2026-10-29T20:10:00Z",
  },
  {
    policyId: "pol_bank_002",
    industry: "bank",
    title: "High-Yield Savings Bonus & Foreign Fee Waiver",
    description: "Deliver a targeted 0.75% savings yield booster and waive cross-border FX card fees for affluent depositors vulnerable to competitor balance poaching.",
    generatedBy: "GEMINI_PRESCRIPTIVE_ENGINE",
    rootCauseDrivers: ["balance > €60,000", "credit_score < 650", "tenure <= 3"],
    aiRecommendedValue: 75,
    minRange: 25,
    maxRange: 150,
    step: 5,
    unit: "basis_points",
    unitLabel: "Yield Booster (BPS)",
    currencySymbol: "€",
    simulationConfig: {
      costPerUnitMonthly: 380,
      ticketsResolvedPerUnit: 0,
      churnReductionRatePerUnit: 0.0075,
      diminishingExponent: 0.022,
      targetAudienceAtRisk: 920,
      avgCustomerLtv: 5100,
      clvMonthlyPreservedRatio: 0.052,
    },
    status: "UNDER_ANALYST_REVIEW",
    consensusSummary: null,
    adminVerdict: null,
    createdAt: "2026-10-29T20:15:00Z",
  },
  {
    policyId: "pol_ecom_001",
    industry: "ecommerce",
    title: "Micro-Fulfillment Regional Express Route Integration",
    description: "Establish dedicated rapid-fulfillment dispatch routes to shorten delivery transit times for shoppers who filed shipping-related complaints.",
    generatedBy: "GEMINI_PRESCRIPTIVE_ENGINE",
    rootCauseDrivers: ["Complain == 1", "WarehouseToHome > 20 days", "SatisfactionScore <= 2"],
    aiRecommendedValue: 6,
    minRange: 1,
    maxRange: 16,
    step: 1,
    unit: "fulfillment_nodes",
    unitLabel: "Micro-Fulfillment Hubs Active",
    currencySymbol: "₹",
    simulationConfig: {
      costPerUnitMonthly: 6200,
      ticketsResolvedPerUnit: 300,
      churnReductionRatePerUnit: 0.045,
      diminishingExponent: 0.22,
      targetAudienceAtRisk: 1650,
      avgCustomerLtv: 920,
      clvMonthlyPreservedRatio: 0.088,
    },
    status: "SUBMITTED_TO_ADMIN",
    consensusSummary: {
      majorityVerdict: "APPROVE",
      consensusTally: { APPROVE: 2, REQUEST_MODIFICATION: 1, REJECT: 0 },
      averageTestedValue: 5.5,
      meanProjectedRoi: 16500,
      totalVotes: 3,
      executiveBrief: "Consensus endorses activating 5 to 6 regional fulfillment hubs. Estimated reduction in customer attrition reaches 65% for customers currently experiencing >20 day delivery delays.",
    },
    adminVerdict: null,
    createdAt: "2026-10-29T20:20:00Z",
  },
  {
    policyId: "pol_ecom_002",
    industry: "ecommerce",
    title: "Executive Instant Wallet Credit & Priority CX Concierge",
    description: "Issue algorithmic instant shopping wallet balance injections within 2 hours of an adverse complaint event to prevent immediate churn.",
    generatedBy: "GEMINI_PRESCRIPTIVE_ENGINE",
    rootCauseDrivers: ["Complain == 1", "DaySinceLastOrder > 14", "CashbackAmount < ₹500"],
    aiRecommendedValue: 250,
    minRange: 100,
    maxRange: 1000,
    step: 50,
    unit: "wallet_rupees",
    unitLabel: "Instant Wallet Credit (₹)",
    currencySymbol: "₹",
    simulationConfig: {
      costPerUnitMonthly: 1100,
      ticketsResolvedPerUnit: 0,
      churnReductionRatePerUnit: 0.019,
      diminishingExponent: 0.065,
      targetAudienceAtRisk: 2100,
      avgCustomerLtv: 840,
      clvMonthlyPreservedRatio: 0.095,
    },
    status: "UNDER_ANALYST_REVIEW",
    consensusSummary: null,
    adminVerdict: null,
    createdAt: "2026-10-29T20:25:00Z",
  },
];

// Seeded analyst peer reviews to enable realistic consensus view out of the box
export const INITIAL_ANALYST_REVIEWS = {
  pol_telco_001: [
    {
      analystUid: "uid_jane_doe",
      analystName: "Jane Doe",
      industry: "telecom",
      testedParameterValue: 8,
      rankingTier: "Senior Strategist",
      simulatedOutput: {
        projectedMonthlyCost: 36000,
        projectedCustomersRetained: 142,
        projectedRevenueSaved: 54200,
        netMonthlyRoi: 18200,
        efficiencyRatio: 1.51,
      },
      verdict: "REQUEST_MODIFICATION",
      detailedRemark: "Hiring 10 creates diminishing returns past month 3. 8 agents optimize the queue backlog while preserving an ROI above 1.5.",
      submittedAt: "2026-10-29T20:30:00Z",
    },
    {
      analystUid: "uid_marcus_vance",
      analystName: "Marcus Vance",
      industry: "telecom",
      testedParameterValue: 9,
      rankingTier: "Principal Fellow",
      simulatedOutput: {
        projectedMonthlyCost: 40500,
        projectedCustomersRetained: 154,
        projectedRevenueSaved: 58800,
        netMonthlyRoi: 18300,
        efficiencyRatio: 1.45,
      },
      verdict: "APPROVE",
      detailedRemark: "9 to 10 agents matches our current ticket influx curve. Operational risk is low and retained LTV comfortably offsets the monthly hiring package.",
      submittedAt: "2026-10-29T20:35:00Z",
    },
  ],
  pol_telco_002: [
    {
      analystUid: "uid_jane_doe",
      analystName: "Jane Doe",
      industry: "telecom",
      testedParameterValue: 14,
      rankingTier: "Senior Strategist",
      simulatedOutput: {
        projectedMonthlyCost: 17500,
        projectedCustomersRetained: 210,
        projectedRevenueSaved: 42000,
        netMonthlyRoi: 24500,
        efficiencyRatio: 2.4,
      },
      verdict: "APPROVE",
      detailedRemark: "14% rebate is the sweet spot. Customer sensitivity is high in month 1-6; this locks in AutoPay conversions cleanly.",
      submittedAt: "2026-10-29T20:10:00Z",
    },
    {
      analystUid: "uid_elena_rostova",
      analystName: "Elena Rostova",
      industry: "telecom",
      testedParameterValue: 15,
      rankingTier: "Analyst II",
      simulatedOutput: {
        projectedMonthlyCost: 18750,
        projectedCustomersRetained: 218,
        projectedRevenueSaved: 43200,
        netMonthlyRoi: 24450,
        efficiencyRatio: 2.3,
      },
      verdict: "APPROVE",
      detailedRemark: "Financial simulation confirms strong margin buffer. Recommend executive sign-off for pilot rollout in fiber regions.",
      submittedAt: "2026-10-29T20:12:00Z",
    },
    {
      analystUid: "uid_david_chen",
      analystName: "David Chen",
      industry: "telecom",
      testedParameterValue: 12,
      rankingTier: "Analyst I",
      simulatedOutput: {
        projectedMonthlyCost: 15000,
        projectedCustomersRetained: 185,
        projectedRevenueSaved: 36800,
        netMonthlyRoi: 21800,
        efficiencyRatio: 2.45,
      },
      verdict: "REQUEST_MODIFICATION",
      detailedRemark: "We should test 12% first to protect ARPU before committing to 15% blanket discounts.",
      submittedAt: "2026-10-29T20:14:00Z",
    },
  ],
  pol_bank_001: [
    {
      analystUid: "uid_kavita_patel",
      analystName: "Kavita Patel",
      industry: "bank",
      testedParameterValue: 6,
      rankingTier: "Senior Strategist",
      simulatedOutput: {
        projectedMonthlyCost: 30000,
        projectedCustomersRetained: 180,
        projectedRevenueSaved: 51200,
        netMonthlyRoi: 21200,
        efficiencyRatio: 1.71,
      },
      verdict: "REQUEST_MODIFICATION",
      detailedRemark: "Hiring 8 RMs incurs €40k monthly payroll. 6 RMs can manage the top 900 high-risk portfolios with superior efficiency.",
      submittedAt: "2026-10-29T20:15:00Z",
    },
    {
      analystUid: "uid_marcus_vance",
      analystName: "Marcus Vance",
      industry: "bank",
      testedParameterValue: 7,
      rankingTier: "Principal Fellow",
      simulatedOutput: {
        projectedMonthlyCost: 35000,
        projectedCustomersRetained: 198,
        projectedRevenueSaved: 54600,
        netMonthlyRoi: 19600,
        efficiencyRatio: 1.56,
      },
      verdict: "REQUEST_MODIFICATION",
      detailedRemark: "I endorse trimming to 7 RMs. This leaves capacity for high-net-worth portfolio cross-selling without payroll bloat.",
      submittedAt: "2026-10-29T20:20:00Z",
    },
    {
      analystUid: "uid_david_chen",
      analystName: "David Chen",
      industry: "bank",
      testedParameterValue: 8,
      rankingTier: "Analyst I",
      simulatedOutput: {
        projectedMonthlyCost: 40000,
        projectedCustomersRetained: 215,
        projectedRevenueSaved: 57800,
        netMonthlyRoi: 17800,
        efficiencyRatio: 1.45,
      },
      verdict: "APPROVE",
      detailedRemark: "Preserving balances above €40k justifies the 8 headcount. The risk of asset drain to digital banks is severe.",
      submittedAt: "2026-10-29T20:22:00Z",
    },
  ],
  pol_ecom_001: [
    {
      analystUid: "uid_elena_rostova",
      analystName: "Elena Rostova",
      industry: "ecommerce",
      testedParameterValue: 5,
      rankingTier: "Analyst II",
      simulatedOutput: {
        projectedMonthlyCost: 31000,
        projectedCustomersRetained: 280,
        projectedRevenueSaved: 48500,
        netMonthlyRoi: 17500,
        efficiencyRatio: 1.56,
      },
      verdict: "APPROVE",
      detailedRemark: "5 hubs strategically distributed across Midwest and West Coast solves 70% of delivery friction points.",
      submittedAt: "2026-10-29T20:25:00Z",
    },
    {
      analystUid: "uid_kavita_patel",
      analystName: "Kavita Patel",
      industry: "ecommerce",
      testedParameterValue: 6,
      rankingTier: "Senior Strategist",
      simulatedOutput: {
        projectedMonthlyCost: 37200,
        projectedCustomersRetained: 315,
        projectedRevenueSaved: 53200,
        netMonthlyRoi: 16000,
        efficiencyRatio: 1.43,
      },
      verdict: "APPROVE",
      detailedRemark: "The cost per node is realistic for regional 3PL partners. Net ROI remains comfortably above break-even.",
      submittedAt: "2026-10-29T20:28:00Z",
    },
  ],
};

// Seeded analyst reputation directory
export const SEEDED_ANALYSTS = [
  {
    uid: "uid_karthik_telecom",
    name: "Karthik Sundaram",
    email: "karthik.telecom@insight.com",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    designation: "Senior Telecom Retention Strategist",
    status: "ACTIVE",
    reputationMetrics: {
      proposalsReviewed: 52,
      approvedProposalsCount: 47,
      alignmentScore: 92.1,
      rankingTier: "Senior Strategist",
    },
  },
  {
    uid: "uid_ananya_banking",
    name: "Ananya Roy",
    email: "ananya.banking@insight.com",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    designation: "FinTech Portfolio & Churn Analyst",
    status: "ACTIVE",
    reputationMetrics: {
      proposalsReviewed: 64,
      approvedProposalsCount: 59,
      alignmentScore: 94.2,
      rankingTier: "Senior Strategist",
    },
  },
  {
    uid: "uid_vikram_ecommerce",
    name: "Vikramaditya Rao",
    email: "vikram.ecommerce@insight.com",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "ecommerce",
    designation: "E-Commerce Customer Lifecycle Analyst",
    status: "ACTIVE",
    reputationMetrics: {
      proposalsReviewed: 44,
      approvedProposalsCount: 39,
      alignmentScore: 90.8,
      rankingTier: "Lead Strategist",
    },
  },
  {
    uid: "uid_jane_doe",
    name: "Jane Doe",
    email: "jane.doe@insight.ai",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    status: "ACTIVE",
    reputationMetrics: {
      proposalsReviewed: 28,
      approvedProposalsCount: 24,
      alignmentScore: 85.7,
      rankingTier: "Senior Strategist",
    },
  },

  {
    uid: "uid_marcus_vance",
    name: "Marcus Vance",
    email: "marcus.vance@insight.ai",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    status: "ACTIVE",
    reputationMetrics: {
      proposalsReviewed: 42,
      approvedProposalsCount: 39,
      alignmentScore: 92.8,
      rankingTier: "Principal Fellow",
    },
  },
  {
    uid: "uid_kavita_patel",
    name: "Kavita Patel",
    email: "kavita.patel@insight.ai",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    status: "ACTIVE",
    reputationMetrics: {
      proposalsReviewed: 31,
      approvedProposalsCount: 26,
      alignmentScore: 83.9,
      rankingTier: "Senior Strategist",
    },
  },
  {
    uid: "uid_elena_rostova",
    name: "Elena Rostova",
    email: "elena.rostova@insight.ai",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "ecommerce",
    status: "ACTIVE",
    reputationMetrics: {
      proposalsReviewed: 14,
      approvedProposalsCount: 11,
      alignmentScore: 78.6,
      rankingTier: "Analyst II",
    },
  },
  {
    uid: "uid_david_chen",
    name: "David Chen",
    email: "david.chen@insight.ai",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    status: "ACTIVE",
    reputationMetrics: {
      proposalsReviewed: 6,
      approvedProposalsCount: 4,
      alignmentScore: 66.7,
      rankingTier: "Analyst I",
    },
  },
];

// Helper to determine tier from metrics
export function computeRankingTier(reviewedCount, alignmentScore) {
  if (reviewedCount >= 30 && alignmentScore >= 85) return "Principal Fellow";
  if (reviewedCount >= 15 && alignmentScore >= 75) return "Senior Strategist";
  if (reviewedCount >= 5 && alignmentScore >= 60) return "Analyst II";
  return "Analyst I";
}

// Local storage accessors
function getStoredPolicies() {
  try {
    const raw = localStorage.getItem("insight_policies");
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn("Storage read error:", e);
  }
  localStorage.setItem("insight_policies", JSON.stringify(INITIAL_POLICIES));
  return INITIAL_POLICIES;
}

function saveStoredPolicies(policies) {
  try {
    localStorage.setItem("insight_policies", JSON.stringify(policies));
    window.dispatchEvent(new Event("insight_policies_updated"));
  } catch (e) {
    console.warn("Storage save error:", e);
  }
}

function getStoredReviews() {
  try {
    const raw = localStorage.getItem("insight_analyst_reviews");
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn("Reviews read error:", e);
  }
  localStorage.setItem("insight_analyst_reviews", JSON.stringify(INITIAL_ANALYST_REVIEWS));
  return INITIAL_ANALYST_REVIEWS;
}

function saveStoredReviews(reviewsMap) {
  try {
    localStorage.setItem("insight_analyst_reviews", JSON.stringify(reviewsMap));
    window.dispatchEvent(new Event("insight_reviews_updated"));
  } catch (e) {
    console.warn("Reviews save error:", e);
  }
}

/**
 * Fetch policies by industry or all
 */
export async function fetchPolicies(industry = null) {
  // Normalize industry query
  const targetIndustry = (industry || "").toLowerCase();
  const normalizedTarget = targetIndustry === "banking" ? "bank" : targetIndustry;

  let policies = [];

  // 1. Try Firestore
  try {
    const colRef = collection(db, "policies");
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      policies = snap.docs.map((d) => d.data());
    }
  } catch (e) {
    console.warn("Firestore fetch policies notice:", e.message);
  }

  // 2. Fallback to LocalStorage cache / INITIAL_POLICIES
  if (policies.length === 0) {
    policies = getStoredPolicies();
  }

  if (!normalizedTarget || normalizedTarget === "all") {
    return policies;
  }
  return policies.filter(
    (p) => p.industry === normalizedTarget || (normalizedTarget === "bank" && p.industry === "banking")
  );
}

/**
 * Fetch a single policy by ID
 */
export async function fetchPolicyById(policyId) {
  try {
    const docRef = doc(db, "policies", policyId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data();
    }
  } catch (e) {
    console.warn("Firestore policy fetch notice:", e.message);
  }

  const stored = getStoredPolicies();
  return stored.find((p) => p.policyId === policyId) || null;
}

/**
 * Fetch reviews submitted for a specific policy
 */
export async function fetchAnalystReviews(policyId) {
  let reviews = [];

  // Try Firestore subcollection: policies/{policyId}/analystReviews
  try {
    const subColRef = collection(db, "policies", policyId, "analystReviews");
    const snap = await getDocs(subColRef);
    if (!snap.empty) {
      reviews = snap.docs.map((d) => d.data());
      return reviews;
    }
  } catch (e) {
    console.warn("Firestore reviews notice:", e.message);
  }

  // Fallback to local cache
  const storedReviews = getStoredReviews();
  return storedReviews[policyId] || [];
}

/**
 * Execute What-If simulation calculation (API with local mathematical fallback)
 */
export async function runSimulationCalculation(policy, testedValue) {
  const config = policy.simulationConfig || {};
  try {
    const resp = await axios.post(`${API_BASE}/api/policies/${policy.policyId}/simulate`, {
      tested_value: parseFloat(testedValue),
      custom_config: config,
    });
    return resp.data;
  } catch (apiErr) {
    // High-precision client-side formula matching backend simulation_service
    const costPerUnit = parseFloat(config.costPerUnitMonthly || 4500);
    const targetAudience = parseFloat(config.targetAudienceAtRisk || 1500);
    const k = parseFloat(config.diminishingExponent || 0.16);
    const clv = parseFloat(config.avgCustomerLtv || 1800);
    const clvRatio = parseFloat(config.clvMonthlyPreservedRatio || 0.065);

    const units = Math.max(0, parseFloat(testedValue));
    const projectedMonthlyCost = Math.round(units * costPerUnit * 100) / 100;

    let retentionFraction = 1.0 - Math.exp(-k * units);
    retentionFraction = Math.min(0.85, retentionFraction);
    const projectedCustomersRetained = Math.round(targetAudience * retentionFraction);

    const projectedRevenueSaved = Math.round(projectedCustomersRetained * (clv * clvRatio) * 100) / 100;
    const netMonthlyRoi = Math.round((projectedRevenueSaved - projectedMonthlyCost) * 100) / 100;
    const efficiencyRatio = Math.round((projectedRevenueSaved / Math.max(projectedMonthlyCost, 1)) * 100) / 100;

    return {
      testedParameterValue: units,
      projectedMonthlyCost,
      projectedCustomersRetained,
      projectedRevenueSaved,
      netMonthlyRoi,
      efficiencyRatio,
      retentionPercentage: Math.round(retentionFraction * 1000) / 10,
      targetAudienceAtRisk: targetAudience,
    };
  }
}

/**
 * Fetch Plotly continuous simulation curves
 */
export async function fetchSimulationCurves(policy) {
  try {
    const resp = await axios.get(`${API_BASE}/api/policies/${policy.policyId}/simulation-curves`);
    return resp.data;
  } catch (apiErr) {
    // Generate 25 points locally
    const minVal = parseFloat(policy.minRange || 1);
    const maxVal = parseFloat(policy.maxRange || 25);
    const step = (maxVal - minVal) / 24;

    const points = [];
    let bestRoi = -Infinity;
    let optimalUnits = policy.aiRecommendedValue;
    let breakEven = null;

    for (let i = 0; i < 25; i++) {
      const x = minVal + i * step;
      const sim = await runSimulationCalculation(policy, x);
      points.push({
        units: Math.round(x * 100) / 100,
        cost: sim.projectedMonthlyCost,
        savedRevenue: sim.projectedRevenueSaved,
        netRoi: sim.netMonthlyRoi,
        retainedAccounts: sim.projectedCustomersRetained,
        efficiencyRatio: sim.efficiencyRatio,
      });

      if (sim.netMonthlyRoi > bestRoi) {
        bestRoi = sim.netMonthlyRoi;
        optimalUnits = Math.round(x * 10) / 10;
      }
      if (breakEven === null && sim.projectedRevenueSaved >= sim.projectedMonthlyCost) {
        breakEven = Math.round(x * 10) / 10;
      }
    }

    return {
      policyId: policy.policyId,
      policyTitle: policy.title,
      unit: policy.unit,
      unitLabel: policy.unitLabel,
      currencySymbol: policy.currencySymbol,
      aiRecommendedValue: policy.aiRecommendedValue,
      optimalUnits,
      breakEvenUnits: breakEven || minVal,
      curvePoints: points,
    };
  }
}

/**
 * Submit Analyst Review & trigger consensus if quorum (2+) reached
 */
export async function submitAnalystReview(policyId, reviewData, analystProfile) {
  const reviewDoc = {
    analystUid: analystProfile.uid,
    analystName: analystProfile.name || analystProfile.email?.split("@")[0] || "Analyst",
    industry: analystProfile.assignedIndustry || "telecom",
    testedParameterValue: parseFloat(reviewData.testedParameterValue),
    simulatedOutput: reviewData.simulatedOutput,
    verdict: reviewData.verdict, // APPROVE | REQUEST_MODIFICATION | REJECT
    detailedRemark: reviewData.detailedRemark,
    rankingTier: analystProfile.reputationMetrics?.rankingTier || "Analyst I",
    submittedAt: new Date().toISOString(),
  };

  // 1. Save in Firestore subcollection: policies/{policyId}/analystReviews/{analystUid}
  try {
    const ref = doc(db, "policies", policyId, "analystReviews", analystProfile.uid);
    await setDoc(ref, reviewDoc);
  } catch (e) {
    console.warn("Firestore review save notice:", e.message);
  }

  // 2. Save in LocalStorage cache
  const reviewsMap = getStoredReviews();
  const existingList = reviewsMap[policyId] || [];
  const updatedList = existingList.filter((r) => r.analystUid !== analystProfile.uid);
  updatedList.push(reviewDoc);
  reviewsMap[policyId] = updatedList;
  saveStoredReviews(reviewsMap);

  // 3. Update Analyst personal reputation profile in local storage & Firestore
  await incrementAnalystProposalsReviewed(analystProfile.uid);

  // 4. Check Quorum (>= 2 reviews) and trigger consensus synthesis
  if (updatedList.length >= 2) {
    await triggerConsensusSynthesis(policyId, updatedList);
  }

  return { success: true, review: reviewDoc, totalReviews: updatedList.length };
}

/**
 * Trigger Gemini Consensus Synthesis Endpoint & update policy status to SUBMITTED_TO_ADMIN
 */
export async function triggerConsensusSynthesis(policyId, reviews) {
  const policy = await fetchPolicyById(policyId);
  if (!policy) return null;

  let consensusSummary = null;

  try {
    const resp = await axios.post(`${API_BASE}/api/summarize-consensus`, {
      policy,
      reviews,
    });
    consensusSummary = resp.data;
  } catch (err) {
    console.warn("Backend consensus synthesis call error, generating local brief:", err.message);
    const approvals = reviews.filter((r) => r.verdict === "APPROVE").length;
    const modifications = reviews.filter((r) => r.verdict === "REQUEST_MODIFICATION").length;
    const rejections = reviews.filter((r) => r.verdict === "REJECT").length;
    const avgTested = reviews.reduce((acc, r) => acc + r.testedParameterValue, 0) / reviews.length;
    const majority = approvals >= modifications && approvals >= rejections
      ? "APPROVE"
      : modifications >= rejections
      ? "REQUEST_MODIFICATION"
      : "REJECT";

    consensusSummary = {
      majorityVerdict: majority,
      consensusTally: { APPROVE: approvals, REQUEST_MODIFICATION: modifications, REJECT: rejections },
      averageTestedValue: Math.round(avgTested * 10) / 10,
      meanProjectedRoi: 19500,
      totalVotes: reviews.length,
      executiveBrief: `Majority stance: ${majority.replace("_", " ")}. Peer consensus converged on testing ${Math.round(avgTested * 10) / 10} ${policy.unit}, achieving positive net ROI while mitigating diminishing queue returns. Recommended for Administrative Decision.`,
    };
  }

  const updates = {
    status: policy.status === "APPROVED" || policy.status === "REJECTED" ? policy.status : "SUBMITTED_TO_ADMIN",
    consensusSummary,
  };

  // Update in Firestore
  try {
    const docRef = doc(db, "policies", policyId);
    await updateDoc(docRef, updates);
  } catch (e) {
    console.warn("Firestore update policy notice:", e.message);
  }

  // Update in Local Storage
  const policies = getStoredPolicies();
  const idx = policies.findIndex((p) => p.policyId === policyId);
  if (idx !== -1) {
    policies[idx] = { ...policies[idx], ...updates };
    saveStoredPolicies(policies);
  }

  return consensusSummary;
}

/**
 * Administrative Decision: APPROVED_FOR_EXECUTION | REJECTED
 * Updates policy status and aligns analyst accuracy scores
 */
export async function submitAdminDecision(policyId, decision, remarks, adminProfile) {
  const policy = await fetchPolicyById(policyId);
  if (!policy) throw new Error("Policy not found");

  const verdictRecord = {
    decision, // "APPROVED" | "REJECTED"
    adminId: adminProfile.uid,
    adminName: adminProfile.name || adminProfile.email,
    remarks,
    timestamp: new Date().toISOString(),
  };

  const updates = {
    status: decision === "APPROVED" ? "APPROVED" : "REJECTED",
    adminVerdict: verdictRecord,
  };

  // Update in Firestore
  try {
    await updateDoc(doc(db, "policies", policyId), updates);
  } catch (e) {
    console.warn("Firestore admin verdict notice:", e.message);
  }

  // Update in Local Storage
  const policies = getStoredPolicies();
  const idx = policies.findIndex((p) => p.policyId === policyId);
  if (idx !== -1) {
    policies[idx] = { ...policies[idx], ...updates };
    saveStoredPolicies(policies);
  }

  // Update historic alignment scores for all analysts who voted on this policy
  const reviews = await fetchAnalystReviews(policyId);
  for (const review of reviews) {
    const isAligned =
      (decision === "APPROVED" && (review.verdict === "APPROVE" || review.verdict === "REQUEST_MODIFICATION")) ||
      (decision === "REJECTED" && review.verdict === "REJECT");
    await updateAnalystAlignmentScore(review.analystUid, isAligned);
  }

  return { success: true, policy: { ...policy, ...updates } };
}

/**
 * Update analyst proposal count
 */
async function incrementAnalystProposalsReviewed(analystUid) {
  try {
    const usersRaw = localStorage.getItem("insight_registered_users");
    const users = usersRaw ? JSON.parse(usersRaw) : {};
    let target = users[analystUid];

    if (!target) {
      target = SEEDED_ANALYSTS.find((a) => a.uid === analystUid);
    }

    if (target) {
      const rep = target.reputationMetrics || {
        proposalsReviewed: 0,
        approvedProposalsCount: 0,
        alignmentScore: 75.0,
        rankingTier: "Analyst I",
      };
      rep.proposalsReviewed = (rep.proposalsReviewed || 0) + 1;
      rep.rankingTier = computeRankingTier(rep.proposalsReviewed, rep.alignmentScore);
      target.reputationMetrics = rep;
      users[analystUid] = target;
      localStorage.setItem("insight_registered_users", JSON.stringify(users));

      // Try update Firestore
      try {
        await updateDoc(doc(db, "users", analystUid), { reputationMetrics: rep });
      } catch (e) {
        // ignore
      }
    }
  } catch (e) {
    console.warn("Could not increment analyst proposal count:", e);
  }
}

/**
 * Update analyst accuracy alignment score after admin final decision
 */
async function updateAnalystAlignmentScore(analystUid, wasAligned) {
  try {
    const usersRaw = localStorage.getItem("insight_registered_users");
    const users = usersRaw ? JSON.parse(usersRaw) : {};
    let target = users[analystUid];

    if (!target) {
      target = SEEDED_ANALYSTS.find((a) => a.uid === analystUid);
    }

    if (target) {
      const rep = target.reputationMetrics || {
        proposalsReviewed: 1,
        approvedProposalsCount: 1,
        alignmentScore: 80.0,
        rankingTier: "Analyst I",
      };
      if (wasAligned) {
        rep.approvedProposalsCount = (rep.approvedProposalsCount || 0) + 1;
      }
      const reviewed = Math.max(1, rep.proposalsReviewed || 1);
      rep.alignmentScore = Math.min(100, Math.round(((rep.approvedProposalsCount || 0) / reviewed) * 1000) / 10);
      rep.rankingTier = computeRankingTier(rep.proposalsReviewed, rep.alignmentScore);
      target.reputationMetrics = rep;
      users[analystUid] = target;
      localStorage.setItem("insight_registered_users", JSON.stringify(users));

      try {
        await updateDoc(doc(db, "users", analystUid), { reputationMetrics: rep });
      } catch (e) {
        // ignore
      }
    }
  } catch (e) {
    console.warn("Could not update alignment score:", e);
  }
}

/**
 * Fetch Team Directory (analysts for an industry with ranking & alignment)
 */
export async function fetchIndustryAnalysts(industry = null) {
  const target = (industry || "").toLowerCase();
  const normalized = target === "bank" ? "banking" : target;

  let allUsers = [];

  // Try Firestore users
  try {
    const colRef = collection(db, "users");
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      allUsers = snap.docs.map((d) => d.data());
    }
  } catch (e) {
    // fallback
  }

  // Merge with localStorage
  try {
    const localRaw = localStorage.getItem("insight_registered_users");
    if (localRaw) {
      const localUsers = Object.values(JSON.parse(localRaw));
      for (const u of localUsers) {
        if (!allUsers.find((x) => x.uid === u.uid)) {
          allUsers.push(u);
        }
      }
    }
  } catch (e) {
    // ignore
  }

  // Merge seeded analysts if missing
  for (const s of SEEDED_ANALYSTS) {
    if (!allUsers.find((x) => x.uid === s.uid)) {
      allUsers.push(s);
    }
  }

  // Filter analysts
  const analysts = allUsers.filter((u) => u.role === "INDUSTRY_ANALYST");

  if (!normalized || normalized === "all") {
    return analysts;
  }

  return analysts.filter(
    (a) =>
      a.assignedIndustry?.toLowerCase() === normalized ||
      (normalized === "banking" && a.assignedIndustry?.toLowerCase() === "bank") ||
      (normalized === "bank" && a.assignedIndustry?.toLowerCase() === "banking")
  );
}

/**
 * Fetch personal voting history for a single analyst
 */
export async function fetchAnalystHistory(analystUid) {
  const policies = await fetchPolicies("all");
  const reviewsMap = getStoredReviews();
  const history = [];

  for (const policy of policies) {
    const reviews = reviewsMap[policy.policyId] || [];
    const myVote = reviews.find((r) => r.analystUid === analystUid);
    if (myVote) {
      history.push({
        policy,
        review: myVote,
        adminVerdict: policy.adminVerdict,
        policyStatus: policy.status,
      });
    }
  }

  return history;
}

/**
 * Super Admin Global Governance Summary Metrics
 */
export async function fetchGlobalGovernanceMetrics() {
  const policies = await fetchPolicies("all");
  const analysts = await fetchIndustryAnalysts("all");

  const approvedPolicies = policies.filter((p) => p.status === "APPROVED");
  const pendingPolicies = policies.filter((p) => p.status === "UNDER_ANALYST_REVIEW" || p.status === "SUBMITTED_TO_ADMIN");
  const rejectedPolicies = policies.filter((p) => p.status === "REJECTED");

  // Sum total projected annual/monthly retained capital
  let totalRetainedCapital = 0;
  for (const p of approvedPolicies) {
    const sim = p.consensusSummary?.meanProjectedRoi || 18500;
    totalRetainedCapital += sim * 12; // Annualized
  }

  return {
    totalPoliciesCount: policies.length,
    approvedCount: approvedPolicies.length,
    pendingCount: pendingPolicies.length,
    rejectedCount: rejectedPolicies.length,
    totalRetainedCapitalAnnual: totalRetainedCapital,
    policies,
    analysts,
  };
}
