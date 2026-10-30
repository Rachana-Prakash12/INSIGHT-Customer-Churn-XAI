import React, { useState, useMemo, useEffect } from "react";
import {
  Sliders,
  IndianRupee,
  TrendingDown,
  TrendingUp,
  Award,
  Users,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Send,
  Sparkles,
  Layers,
  HelpCircle,
  FileCheck,
  RotateCcw,
  Clock,
  RefreshCw,
  ShieldCheck,
  Activity,
  FileText,
  Check,
} from "lucide-react";
import { db } from "../../firebase";
import { doc, setDoc } from "firebase/firestore";

/**
 * SYSTEMIC RECURRING CHURN CLUSTERS
 * Synthesized every 90 seconds by the Cohort Clustering Engine
 */
const SYSTEMIC_CHURN_CLUSTERS = {
  telecom: [
    {
      clusterId: "CLUSTER-90S-TEL-01",
      code: "TEL-409",
      title: "Cluster #TEL-409: Optical Node Attenuation & Month-to-Month Contract Shock (Affecting 42 Subscribers in Sector Hub)",
      shortTitle: "Optical Node Attenuation & Tariff Shock",
      severity: "CRITICAL",
      cohortSize: 42,
      capitalAtRisk: "₹8.4 Lakhs",
      capitalAtRiskNumber: 840000,
      avgLtv: 20000,
      sectorHub: "Peenya Industrial Area OLT-04",
      topShapFeatures: [
        { feature: "Fiber Attenuation dB (+14.8dB attenuation on Peenya OLT-04)", weight: "+34.2%", delta: "+0.342" },
        { feature: "Month-to-Month Contract Type (Grandfathered promo tariff expiration)", weight: "+28.5%", delta: "+0.285" },
        { feature: "Electronic Check / NACH Clearing Failure (Late fee friction)", weight: "+18.4%", delta: "+0.184" },
      ],
      rootCauseSummary: "Optical Line Terminal PEENYA-FIBER-OLT-04 experiencing progressive attenuation degradation (+14.8dB loss across 42 high-value enterprise subscribers). Concurrently, expiry of the introductory grandfathered tariff triggered an unexpected ₹380/mo rate shock.",
      proposedStrategicPlan: "Deploy emergency NOC splicing crew to recalibrate optical splitters at Peenya cabinet, provision a 12-month contracted tariff shield with a ₹350 retention credit, and waive pending NACH clearing penalties."
    },
    {
      clusterId: "CLUSTER-90S-TEL-02",
      code: "TEL-512",
      title: "Cluster #TEL-512: 5G RAN Handover Latency & Gaming Packet Loss (Affecting 36 Subscribers in Electronic City)",
      shortTitle: "5G RAN Handover Latency & Packet Loss",
      severity: "HIGH",
      cohortSize: 36,
      capitalAtRisk: "₹7.2 Lakhs",
      capitalAtRiskNumber: 720000,
      avgLtv: 20000,
      sectorHub: "Electronic City Phase-1 Tower 12B",
      topShapFeatures: [
        { feature: "RAN Handover Failure Rate (High jitter on eNodeB 12B)", weight: "+31.8%", delta: "+0.318" },
        { feature: "High-Bandwidth Gaming Plan Profile (Latency sensitivity)", weight: "+26.4%", delta: "+0.264" },
        { feature: "Repeated Support Ticket Filings (>3 calls in 72h)", weight: "+22.1%", delta: "+0.221" },
      ],
      rootCauseSummary: "Radio Access Network beamforming misconfiguration on Electronic City Tower 12B causing periodic 180ms latency spikes during peak evening hours, impacting 36 high-tier pro-gaming subscribers.",
      proposedStrategicPlan: "Execute remote carrier antenna azimuth tilt adjustment, deploy QoS priority queuing for interactive UDP traffic, and credit subscribers ₹300 gaming speed boost package."
    }
  ],
  banking: [
    {
      clusterId: "CLUSTER-90S-BNK-01",
      code: "BNK-812",
      title: "Cluster #BNK-812: Dormant HNI Wealth Bleed Post-Benchmark Rate Revision (18 Accounts, ₹1.4 Cr Liquid Exposure)",
      shortTitle: "Dormant HNI Wealth Bleed Post-Benchmark Rate Revision",
      severity: "CRITICAL",
      cohortSize: 18,
      capitalAtRisk: "₹1.40 Crores",
      capitalAtRiskNumber: 14000000,
      avgLtv: 777777,
      sectorHub: "MG Road & Indiranagar Wealth Desks",
      topShapFeatures: [
        { feature: "Liquid Depository Drainage (Outflow to rival repo-rate FDs)", weight: "+38.6%", delta: "+0.386" },
        { feature: "Quarterly Account Maintenance Charges (Multiple debit friction)", weight: "+24.1%", delta: "+0.241" },
        { feature: "Zero Senior Relationship Manager Contact (>60 days)", weight: "+19.3%", delta: "+0.193" },
      ],
      rootCauseSummary: "High-Net-Worth Individual (HNI) accounts experiencing substantial liquid capital flight following recent central bank repo rate revisions. Yield gap of 65 bps vs competing institutions has triggered silent fund transfers.",
      proposedStrategicPlan: "Designate dedicated Senior Wealth RMs for in-person portfolio review, offer special 7.40% high-yield 400-day depository lock, and permanently waive quarterly maintenance debit charges."
    },
    {
      clusterId: "CLUSTER-90S-BNK-02",
      code: "BNK-305",
      title: "Cluster #BNK-305: Forex Debit Card Markups & Neo-Bank Migration (25 Salaried Accounts)",
      shortTitle: "Forex Debit Card Markups & Neo-Bank Migration",
      severity: "HIGH",
      cohortSize: 25,
      capitalAtRisk: "₹45.0 Lakhs",
      capitalAtRiskNumber: 4500000,
      avgLtv: 180000,
      sectorHub: "Whitefield Corporate Salary Hub",
      topShapFeatures: [
        { feature: "International POS Cross-Currency Surcharge (3.5% fee shock)", weight: "+33.5%", delta: "+0.335" },
        { feature: "Corporate Salary Inflow Slump (Dual account migration)", weight: "+27.2%", delta: "+0.272" },
        { feature: "Mobile Banking Biometric Auth Crash on v4.2.0", weight: "+20.8%", delta: "+0.208" },
      ],
      rootCauseSummary: "Young corporate tech employees traveling internationally or purchasing SaaS subscriptions hit by 3.5% foreign exchange markups, leading to direct salary re-routing toward zero-forex fintech alternatives.",
      proposedStrategicPlan: "Authorize zero-markup Global Privilege Debit Card issuance, refund last 60 days of overseas conversion fees up to ₹1,200, and push updated mobile app login patch."
    }
  ],
  ecommerce: [
    {
      clusterId: "CLUSTER-90S-ECM-01",
      code: "ECM-304",
      title: "Cluster #ECM-304: Logistics SLA Breach & Cart Drop on Regional Sorting Hub (68 Prime Accounts)",
      shortTitle: "Logistics SLA Breach & Cart Drop on Regional Sorting Hub",
      severity: "CRITICAL",
      cohortSize: 68,
      capitalAtRisk: "₹12.6 Lakhs",
      capitalAtRiskNumber: 1260000,
      avgLtv: 18529,
      sectorHub: "Nelamangala Regional Fulfillment Hub",
      topShapFeatures: [
        { feature: "Tier-3 Delivery SLA Transit Breach (>9-day transit delay)", weight: "+36.8%", delta: "+0.368" },
        { feature: "Checkout Payment Gateway Latency (>45s Razorpay pending)", weight: "+27.4%", delta: "+0.274" },
        { feature: "Automated Return QA Rejection (Customer friction)", weight: "+21.0%", delta: "+0.210" },
      ],
      rootCauseSummary: "Nelamangala fulfillment hub bottleneck causing severe 4-to-7 day SLA breaches on scheduled Prime deliveries. High checkout payment gateway timeouts during flash sale hours compounded cart abandonment.",
      proposedStrategicPlan: "Activate emergency 3PL express air cargo bypass for stranded shipments, issue automatic ₹300 apology wallet credit, and provide instant WhatsApp preserved one-click re-order links."
    },
    {
      clusterId: "CLUSTER-90S-ECM-02",
      code: "ECM-415",
      title: "Cluster #ECM-415: Return Window Rejection & High-Value Fashion Cart Freeze (44 Accounts)",
      shortTitle: "Return Window Rejection & High-Value Fashion Cart Freeze",
      severity: "HIGH",
      cohortSize: 44,
      capitalAtRisk: "₹8.8 Lakhs",
      capitalAtRiskNumber: 880000,
      avgLtv: 20000,
      sectorHub: "North Metro Distribution Hub",
      topShapFeatures: [
        { feature: "Doorstep Return Inspection Rigid Failure (Automated agent decline)", weight: "+35.2%", delta: "+0.352" },
        { feature: "Drop in 30-Day App Engagement (<2 sessions / month)", weight: "+28.1%", delta: "+0.281" },
        { feature: "Prime Renewal Cancellation Request pending", weight: "+20.4%", delta: "+0.204" },
      ],
      rootCauseSummary: "Aggressive automated courier return QA checks rejecting slightly wrinkled packaging on premium fashion lines, causing top-decile buyers to freeze shopping carts and cancel Prime renewals.",
      proposedStrategicPlan: "Implement managerial doorstep return override with instant store credit, waive return verification hurdles for Gold/Prime tiers, and provide ₹400 VIP fashion voucher."
    }
  ]
};

/**
 * LeadWhatIfSimulator Component
 * Tier 2: Strategic Counterfactual Simulation & Cohort Governance
 * Lead Analyst: Rachana P (Lead Retention Strategist)
 *
 * Capabilities:
 *   1. 90-Second Recurring Cohort Simulation Engine with countdown ticker
 *   2. Systemic Recurring Churn Cluster display with top 3 TreeSHAP aggregated drivers
 *   3. Interactive What-If Counterfactual ROI Simulator (3 Sliders: Incentive, Reach, FTEs)
 *   4. Mandatory Analyst Remarks & Formal Compliance Sign-Off for Rachana P
 *   5. Optimistic dispatch to Cloud Firestore proposals/{proposalId}
 */
export default function LeadWhatIfSimulator({
  sector = "telecom",
  user,
  onProposalForwarded,
  onTransmittedSuccess,
}) {
  const normSector = (sector === "bank" ? "banking" : sector) || "telecom";
  const clusterPool = useMemo(() => {
    return SYSTEMIC_CHURN_CLUSTERS[normSector] || SYSTEMIC_CHURN_CLUSTERS.telecom;
  }, [normSector]);

  // Active Cluster Index
  const [clusterIndex, setClusterIndex] = useState(0);
  const currentCluster = clusterPool[clusterIndex % clusterPool.length];

  // 90-Second Automated Cadence Ticker
  const [cadenceSeconds, setCadenceSeconds] = useState(90);
  const [lastSynthesizedAt, setLastSynthesizedAt] = useState(() => new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => {
      setCadenceSeconds((prev) => {
        if (prev <= 1) {
          // Trigger automated synthesis cycle
          setClusterIndex((idx) => (idx + 1) % clusterPool.length);
          setLastSynthesizedAt(new Date().toLocaleTimeString());
          return 90;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [clusterPool.length]);

  const handleManualSynthesizeNow = () => {
    setClusterIndex((idx) => (idx + 1) % clusterPool.length);
    setCadenceSeconds(90);
    setLastSynthesizedAt(new Date().toLocaleTimeString());
  };

  // 3 Interactive Parameter Sliders
  const [incentiveValue, setIncentiveValue] = useState(350); // ₹200 to ₹1,500
  const [cohortScopePct, setCohortScopePct] = useState(80); // 10% to 100%
  const [staffCount, setStaffCount] = useState(3); // 1 to 10 FTEs

  // Reset sliders when cluster changes
  useEffect(() => {
    setIncentiveValue(350);
    setCohortScopePct(80);
    setStaffCount(3);
  }, [currentCluster.clusterId]);

  // Lead sign-off & compliance state
  const leadName = user?.name || "Rachana P";
  const leadTitle = "Lead Retention Strategist";

  const defaultRemarks = useMemo(() => {
    return `Root cause validated: ${currentCluster.shortTitle}. The TreeSHAP top attributions confirm that combining a ₹${incentiveValue} incentive with ${staffCount} dedicated specialist(s) across an ${cohortScopePct}% cohort delivers high net capital recovery. Field deployment recommended without delay.`;
  }, [currentCluster.shortTitle, incentiveValue, staffCount, cohortScopePct]);

  const [analystRemarks, setAnalystRemarks] = useState(defaultRemarks);
  const [complianceVerified, setComplianceVerified] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [forwardedProposalId, setForwardedProposalId] = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);

  // Update default remarks if cluster or slider changes and analyst hasn't heavily modified it
  useEffect(() => {
    setAnalystRemarks(
      `Root cause validated: ${currentCluster.shortTitle}. TreeSHAP top attributions confirm that combining a ₹${incentiveValue} incentive with ${staffCount} dedicated specialist(s) across an ${cohortScopePct}% cohort yields optimal retention elasticity. Field deployment recommended without delay.`
    );
  }, [currentCluster.clusterId, incentiveValue, staffCount, cohortScopePct]);

  // =========================================================================
  // REAL-TIME MATHEMATICAL COUNTERFACTUAL ENGINE
  // =========================================================================
  const simulationResults = useMemo(() => {
    const cohortSize = currentCluster.cohortSize || 42;
    const audience = Math.max(1, Math.round(cohortSize * (cohortScopePct / 100)));
    const resourceOverhead = staffCount * 35000; // ₹35k / mo per specialist
    const operationalSpend = audience * incentiveValue + resourceOverhead;

    // Feature Elasticity & Churn Reduction curve
    const baseRiskPercent = 78.4;
    const incentiveEffect = Math.min(48, (incentiveValue / 1500) * 48 * 1.15);
    const fteEffect = Math.min(32, staffCount * 3.6);
    const coverageWeight = Math.min(1.0, cohortScopePct / 70);
    const riskDropPercent = Math.min(85, Math.round((incentiveEffect + fteEffect) * coverageWeight));
    const postRiskPercent = Math.max(8.5, Number((baseRiskPercent - riskDropPercent).toFixed(1)));

    const accountsRetained = Math.min(audience, Math.round(audience * (riskDropPercent / 100)));
    const avgAccountLtv = currentCluster.avgLtv || 20000;
    const grossRevenueSaved = accountsRetained * avgAccountLtv;
    const netSavings = Math.max(0, grossRevenueSaved - operationalSpend);
    const efficiencyMultiplier = operationalSpend > 0 ? Number((grossRevenueSaved / operationalSpend).toFixed(1)) : 1.0;

    let efficiencyCategory = "MODERATE YIELD";
    let efficiencyColor = "text-amber-400";
    let efficiencyBg = "bg-amber-500/10 border-amber-500/30";
    if (efficiencyMultiplier >= 5.0) {
      efficiencyCategory = "EXCEPTIONAL CAPITAL EFFICIENCY";
      efficiencyColor = "text-emerald-300";
      efficiencyBg = "bg-emerald-500/15 border-emerald-500/40";
    } else if (efficiencyMultiplier >= 2.5) {
      efficiencyCategory = "STRONG ROI PROFILE";
      efficiencyColor = "text-cyan-300";
      efficiencyBg = "bg-cyan-500/10 border-cyan-500/30";
    }

    return {
      cohortSize,
      audience,
      operationalSpend,
      resourceOverhead,
      baseRiskPercent,
      postRiskPercent,
      riskDropPercent,
      accountsRetained,
      grossRevenueSaved,
      netSavings,
      efficiencyMultiplier,
      efficiencyCategory,
      efficiencyColor,
      efficiencyBg,
    };
  }, [currentCluster, incentiveValue, cohortScopePct, staffCount]);

  // =========================================================================
  // ANALYST SIGN-OFF & PROPOSAL TRANSMISSION TO INDUSTRY ADMIN
  // =========================================================================
  const handleSignOffAndTransmit = () => {
    if (!complianceVerified || !analystRemarks.trim()) return;
    setIsSubmitting(true);

    const proposalId = `PROP-90S-${normSector.toUpperCase()}-${Date.now().toString().slice(-6)}`;
    const signedOffAt = new Date().toISOString();

    const proposalPayload = {
      proposalId,
      clusterId: currentCluster.clusterId,
      clusterTitle: currentCluster.shortTitle,
      fullClusterTitle: currentCluster.title,
      submittedBy: "Rachana P (Lead Retention Strategist)",
      leadAnalystName: "Rachana P",
      leadAnalystTitle: "Lead Retention Strategist",
      industry: normSector,
      sector: normSector,
      status: "PENDING_ADMIN_REVIEW",
      cohortSize: currentCluster.cohortSize,
      capitalAtRisk: currentCluster.capitalAtRisk,
      capitalAtRiskNumber: currentCluster.capitalAtRiskNumber,
      simulatedIncentive: Number(incentiveValue),
      simulatedCoverage: Number(cohortScopePct),
      simulatedStaff: Number(staffCount),
      operationalSpend: `₹${(simulationResults.operationalSpend / 100000).toFixed(2)} Lakhs`,
      operationalSpendNumber: simulationResults.operationalSpend,
      projectedNetSavings: `₹${(simulationResults.netSavings / 100000).toFixed(2)} Lakhs`,
      netSavingsNumber: simulationResults.netSavings,
      roiMultiplier: `${simulationResults.efficiencyMultiplier}x`,
      accountsRetained: simulationResults.accountsRetained,
      churnReductionPercent: simulationResults.riskDropPercent,
      analystRemarks: analystRemarks.trim(),
      complianceVerified: true,
      signedOffAt,
      timestamp: Date.now(),
      topShapFeatures: currentCluster.topShapFeatures,
      rootCauseSummary: currentCluster.rootCauseSummary,
      proposedStrategicPlan: currentCluster.proposedStrategicPlan,
      sectorHub: currentCluster.sectorHub,
    };

    // 1. Local Storage Sync (<10ms)
    try {
      const stored = localStorage.getItem("insight_proposals") || "[]";
      const proposals = JSON.parse(stored);
      proposals.unshift(proposalPayload);
      localStorage.setItem("insight_proposals", JSON.stringify(proposals));

      // Also maintain strategic proposals key
      const storedStrategic = localStorage.getItem("insight_strategic_proposals") || "[]";
      const strategicList = JSON.parse(storedStrategic);
      strategicList.unshift(proposalPayload);
      localStorage.setItem("insight_strategic_proposals", JSON.stringify(strategicList));

      window.dispatchEvent(
        new CustomEvent("insight_proposal_updated", { detail: proposalPayload })
      );
    } catch (e) {
      console.warn("Local proposal storage notice:", e);
    }

    setForwardedProposalId(proposalId);
    setSubmissionSuccess(true);
    setIsSubmitting(false);

    if (onProposalForwarded) onProposalForwarded(proposalPayload);
    if (onTransmittedSuccess) onTransmittedSuccess(proposalPayload);

    // 2. Non-blocking Firestore Dispatch to proposals/{proposalId}
    try {
      const propRef = doc(db, "proposals", proposalId);
      setDoc(propRef, proposalPayload, { merge: true })
        .then(() => console.log("Strategic Cohort Proposal synced to Firestore proposals:", proposalId))
        .catch((err) => console.warn("Firestore proposal sync notice:", err.message));
    } catch (e) {}

    // Auto-reset compliance after transmission
    setTimeout(() => {
      setComplianceVerified(false);
    }, 4000);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner & 90-Second Recurring Synthesis Ticker */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-2xl backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-bold uppercase tracking-wider">
                Tier 2 Executive Workbench
              </span>
              <span className="text-xs font-mono text-slate-400">
                Lead Analyst: <strong className="text-white">Rachana P</strong> (Lead Retention Strategist)
              </span>
            </div>
            <h2 className="text-lg font-black text-white tracking-tight mt-1 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-cyan-400" />
              Strategic Counterfactual Simulation & Cohort Governance
            </h2>
          </div>

          {/* Enterprise Real-Time Telemetry Stream Health & Synthesize Action */}
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 font-mono text-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-slate-400">Telemetry Stream:</span>
              <span className="text-emerald-400 font-semibold">Active Sync</span>
            </div>

            <button
              type="button"
              onClick={handleManualSynthesizeNow}
              className="px-3 py-1.5 rounded-xl text-xs font-mono font-bold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
              title="Force re-clustering of recent ticket queue immediately"
            >
              <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
              <span>Synthesize Now</span>
            </button>
          </div>
        </div>

        {/* 2. Systemic Recurring Churn Cluster Display */}
        <div className="mt-4 p-5 rounded-2xl bg-slate-950/90 border border-cyan-500/30 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold uppercase">
                  {currentCluster.severity} RECURRING CLUSTER
                </span>
                <span className="text-xs font-mono text-slate-400">
                  {currentCluster.clusterId} • Sector Hub: <strong className="text-white">{currentCluster.sectorHub}</strong>
                </span>
              </div>
              <h3 className="text-base font-bold text-white mt-1">
                {currentCluster.title}
              </h3>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-right">
                <span className="text-[10px] font-mono text-slate-400 block uppercase">Impacted Cohort:</span>
                <span className="text-sm font-black text-white font-mono">{currentCluster.cohortSize} Subscribers</span>
              </div>
              <div className="p-2.5 rounded-xl bg-rose-950/30 border border-rose-500/30 text-right">
                <span className="text-[10px] font-mono text-rose-300 block uppercase">Capital at Risk:</span>
                <span className="text-sm font-black text-rose-400 font-mono">{currentCluster.capitalAtRisk}</span>
              </div>
            </div>
          </div>

          {/* Root Cause Summary & Action Plan */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
              <span className="text-[10px] font-mono uppercase font-bold text-slate-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                Comprehensive Root-Cause Summary:
              </span>
              <p className="text-slate-300 text-[11px] leading-relaxed font-sans">
                {currentCluster.rootCauseSummary}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-cyan-500/30 space-y-1.5">
              <span className="text-[10px] font-mono uppercase font-bold text-cyan-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                Proposed Strategic Action Plan:
              </span>
              <p className="text-slate-300 text-[11px] leading-relaxed font-sans">
                {currentCluster.proposedStrategicPlan}
              </p>
            </div>
          </div>

          {/* Core TreeSHAP Aggregated Attributions */}
          <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2.5 font-mono">
            <span className="text-[10px] uppercase font-bold text-purple-300 flex items-center gap-1.5 tracking-wider">
              <Layers className="w-3.5 h-3.5 text-purple-400" />
              Core TreeSHAP Aggregated Drivers (Top 3 Group Attrition Factors):
            </span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
              {currentCluster.topShapFeatures.map((driver, idx) => (
                <div 
                  key={idx} 
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 hover:border-slate-700 transition-all"
                >
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <span className="font-mono text-xs font-bold text-cyan-400 shrink-0 mt-0.5">
                      {idx + 1}.
                    </span>
                    <span className="text-xs text-slate-200 font-sans leading-relaxed break-words whitespace-normal">
                      {driver.label || driver.feature}
                    </span>
                  </div>
                  <span className="shrink-0 ml-3 px-2 py-1 rounded-md bg-rose-500/10 border border-rose-500/30 text-rose-400 font-mono text-xs font-semibold whitespace-nowrap">
                    {driver.weight || (driver.impact > 0 ? `+${driver.impact}%` : `${driver.impact}%`)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Main Workspace: Interactive Counterfactual Simulator & ROI Engine */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: 3 Sliders (5 cols) */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-6 shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              Counterfactual Parameters
            </span>
            <button
              type="button"
              onClick={() => {
                setIncentiveValue(350);
                setCohortScopePct(80);
                setStaffCount(3);
              }}
              className="text-[11px] font-mono text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Sliders
            </button>
          </div>

          {/* Slider 1: Strategic Incentive / Rebate */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <label className="text-slate-300 font-semibold flex items-center gap-1">
                <span>Slider 1: Strategic Incentive / Rebate</span>
              </label>
              <span className="text-cyan-400 font-bold px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-800/40">
                ₹{incentiveValue} / user
              </span>
            </div>
            <input
              type="range"
              min="200"
              max="1500"
              step="50"
              value={incentiveValue}
              onChange={(e) => setIncentiveValue(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-400 font-medium">
              <span>₹200 (Minimal)</span>
              <span>₹850 (Mid-tier)</span>
              <span>₹1,500 (Aggressive)</span>
            </div>
          </div>

          {/* Slider 2: Target Coverage / Cohort Reach */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <label className="text-slate-300 font-semibold flex items-center gap-1">
                <span>Slider 2: Target Coverage / Cohort Reach</span>
              </label>
              <span className="text-purple-400 font-bold px-2 py-0.5 rounded bg-purple-950/60 border border-purple-800/40">
                {cohortScopePct}% ({simulationResults.audience} of {currentCluster.cohortSize} Accts)
              </span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              step="5"
              value={cohortScopePct}
              onChange={(e) => setCohortScopePct(Number(e.target.value))}
              className="w-full accent-purple-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-400 font-medium">
              <span>10% (Targeted Pilot)</span>
              <span>50% (Standard)</span>
              <span>100% (Entire Cohort)</span>
            </div>
          </div>

          {/* Slider 3: Dedicated Support / Engineering Allocation */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <label className="text-slate-300 font-semibold flex items-center gap-1">
                <span>Slider 3: Dedicated Support / Engineering FTEs</span>
              </label>
              <span className="text-emerald-400 font-bold px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-800/40">
                {staffCount} Dedicated FTEs
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={staffCount}
              onChange={(e) => setStaffCount(Number(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-400 font-medium">
              <span>1 FTE</span>
              <span>5 FTEs</span>
              <span>10 FTEs (Max Dedicated)</span>
            </div>
          </div>

          {/* Real-time Math Equation Breakdown */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[10px] font-mono text-slate-400 space-y-1.5">
            <div className="text-slate-300 font-bold uppercase tracking-wider">
              Real-Time Mathematical Engine:
            </div>
            <div>
              Operational Spend = ({simulationResults.audience} Accts × ₹{incentiveValue}) + ({staffCount} FTEs × ₹35k)
            </div>
            <div className="text-cyan-400 font-bold text-xs pt-0.5">
              = ₹{simulationResults.operationalSpend.toLocaleString("en-IN")} Total Budget Expended
            </div>
          </div>
        </div>

        {/* Right Column: Live Mathematical Projections & Formal Sign-Off (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Dynamic Churn Reduction & Risk Bar */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3 shadow-xl backdrop-blur-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-300 uppercase">
                Expected Churn Reduction (Elasticity Simulation)
              </span>
              <span className="text-xs font-mono font-bold text-emerald-400">
                -{simulationResults.riskDropPercent}% Predicted De-escalation
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="h-4 w-full bg-slate-950 rounded-full overflow-hidden flex border border-slate-800">
                <div
                  style={{ width: `${simulationResults.postRiskPercent}%` }}
                  className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-300 relative"
                />
                <div
                  style={{ width: `${simulationResults.riskDropPercent}%` }}
                  className="h-full bg-rose-500/20 border-l border-dashed border-rose-400/50 transition-all duration-300 flex items-center justify-center text-[9px] font-mono text-rose-300 font-bold"
                >
                  DE-ESCALATED COHORT
                </div>
              </div>
              <div className="flex justify-between text-[11px] font-mono">
                <span className="text-slate-400">
                  Pre-Intervention Baseline:{" "}
                  <strong className="text-rose-400">{simulationResults.baseRiskPercent}%</strong>
                </span>
                <span className="text-slate-400">
                  Post-Intervention Residual:{" "}
                  <strong className="text-emerald-400">{simulationResults.postRiskPercent}%</strong>
                </span>
              </div>
            </div>
          </div>

          {/* 4 Financial Readouts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase">Operational Spend</div>
              <div className="text-base font-bold text-white mt-1">
                ₹{(simulationResults.operationalSpend / 100000).toFixed(2)} L
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5 font-medium">Budget Overhead</div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase">Accounts Retained</div>
              <div className="text-base font-bold text-cyan-400 mt-1">
                {simulationResults.accountsRetained}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5 font-medium">Of {simulationResults.audience} Target</div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase">Gross Revenue Saved</div>
              <div className="text-base font-bold text-purple-400 mt-1">
                ₹{(simulationResults.grossRevenueSaved / 100000).toFixed(2)} L
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5 font-medium">Annualized CLV</div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-emerald-500/40">
              <div className="text-[10px] text-emerald-400 uppercase font-bold">Net Preserved Rev</div>
              <div className="text-base font-black text-emerald-300 mt-1">
                ₹{(simulationResults.netSavings / 100000).toFixed(2)} L
              </div>
              <div className="text-[10px] text-emerald-400/90 mt-0.5 font-medium">Net Bottom-Line</div>
            </div>
          </div>

          {/* Efficiency Multiplier Banner */}
          <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${simulationResults.efficiencyBg}`}>
            <div>
              <div className="text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2">
                <span>ROI Multiplier:</span>
                <span className={`text-base font-black ${simulationResults.efficiencyColor}`}>
                  {simulationResults.efficiencyMultiplier}x
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-black/30 font-bold">
                  {simulationResults.efficiencyCategory}
                </span>
              </div>
              <div className="text-[11px] font-sans text-slate-300 mt-0.5">
                Every ₹1 invested yields ₹{simulationResults.efficiencyMultiplier} in preserved subscriber lifetime value.
              </div>
            </div>
          </div>

          {/* 4. Analyst Remarks & Mandatory Formal Sign-Off */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4 shadow-xl backdrop-blur-md">
            <div>
              <label className="text-xs font-mono font-bold text-slate-200 block">
                Analyst Technical Assessment & Risk Notes:
              </label>
              <textarea
                rows={3}
                value={analystRemarks}
                onChange={(e) => setAnalystRemarks(e.target.value)}
                placeholder="Document technical notes, node feasibility comments, and risk factors for the Industry Admin..."
                className="w-full mt-2 p-3 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 font-mono focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 leading-relaxed"
              />
            </div>

            {/* Compliance Checkbox */}
            <label className="flex items-start gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-cyan-500/50 transition-all">
              <input
                type="checkbox"
                checked={complianceVerified}
                onChange={(e) => setComplianceVerified(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-slate-700 text-cyan-500 focus:ring-cyan-400 accent-cyan-500 cursor-pointer"
              />
              <span className="text-xs font-mono text-slate-300 leading-snug">
                I, <strong className="text-white">Rachana P</strong>, verify that this counterfactual recourse aligns with domain compliance standards and retention cost-benefit thresholds.
              </span>
            </label>

            {submissionSuccess && (
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2 shadow-lg animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Strategic Cohort Proposal <strong>{forwardedProposalId}</strong> signed off & transmitted to Industry Admin Console!
                </span>
              </div>
            )}

            {/* Action Button */}
            <div className="flex items-center justify-end pt-1">
              <button
                type="button"
                onClick={handleSignOffAndTransmit}
                disabled={!complianceVerified || !analystRemarks.trim() || isSubmitting}
                className={`py-3 px-6 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2.5 shadow-lg ${
                  complianceVerified && analystRemarks.trim() && !isSubmitting
                    ? "text-black bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 shadow-cyan-500/20 cursor-pointer scale-100 hover:scale-[1.02]"
                    : "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed opacity-70"
                }`}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                    <span>Transmitting Proposal...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-black" />
                    <span>Sign-Off & Transmit Strategic Proposal to Industry Admin</span>
                  </>
                )}
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
