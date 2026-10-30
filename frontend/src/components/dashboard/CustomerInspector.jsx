import React, { useState } from "react";
import {
  ShieldAlert,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Send,
  Sparkles,
  IndianRupee,
  TrendingDown,
  TrendingUp,
  Sliders,
  User,
  Clock,
  Layers,
  Award,
  Check,
  ArrowRight,
  ExternalLink,
  MessageSquare,
} from "lucide-react";
import ShapWaterfallPlot from "./ShapWaterfallPlot";
import { db } from "../../firebase";
import { doc, setDoc } from "firebase/firestore";
import { normalizeCustomer } from "../../utils/normalizeCustomer";

// Re-export normalizeCustomer for convenience
export { normalizeCustomer };

const formatFinancialMetric = (customer, sector) => {
  if (!customer) return "₹0";

  const normSector = (sector || "").toLowerCase();

  // Sector 2: Banking -> Account Balance / Portfolio
  if (normSector === "banking" || normSector === "bank" || (normSector !== "telecom" && normSector !== "ecommerce" && customer.balance !== undefined)) {
    const val = customer.balance ?? customer.totalBalance;
    if (val !== undefined && Number(val) >= 100000) return `₹${(Number(val) / 100000).toFixed(2)} Lakhs`;
    return val !== undefined && Number(val) > 0 ? `₹${Number(val).toLocaleString("en-IN")}` : "₹18.5 Lakhs";
  }

  // Sector 3: E-Commerce -> Monthly Spend / Average Order
  if (normSector === "ecommerce" || (normSector !== "telecom" && (customer.monthlySpend !== undefined || customer.totalSpend !== undefined))) {
    const val = customer.monthlySpend ?? customer.avgMonthlySpend ?? customer.totalSpend;
    return val !== undefined && Number(val) > 0 ? `₹${Number(val).toLocaleString("en-IN")}/mo` : "₹3,400/mo";
  }

  // Sector 1: Telecom -> Monthly Charges
  if (normSector === "telecom" || customer.monthlyCharges !== undefined || customer.monthlyBilling !== undefined) {
    const val = customer.monthlyCharges ?? customer.monthlyBilling ?? customer.charges;
    return val !== undefined && Number(val) > 0 ? `₹${Number(val).toLocaleString("en-IN")}/mo` : "₹2,450/mo";
  }

  return "₹1,200/mo";
};

/**
 * CustomerInspector Component
 * Individual Customer Inspection Terminal & Prescriptive Dispatch
 * - Robust defensive normalization guarding against missing/undefined properties
 * - Customer Metadata Card
 * - Animated Radial Churn Risk Gauge
 * - Interactive TreeSHAP Waterfall Visualizer
 * - Prescriptive Recommendation & Action Dispatch Console
 */
export default function CustomerInspector({
  customer: rawCustomer,
  sector = "telecom",
  user,
  onActionDispatched,
  onLaunchWhatIf,
}) {
  const currentSector = (sector || rawCustomer?.industry || "telecom").toLowerCase();
  const [overrideMode, setOverrideMode] = useState(false);
  const [analystNote, setAnalystNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackNotice, setFeedbackNotice] = useState("");
  const [actionFeedback, setActionFeedback] = useState(null);
  const [actionTaken, setActionTaken] = useState(null);

  // 1. Root Crash Fix: Defensive Normalization
  const customer = normalizeCustomer(rawCustomer);

  if (!customer) {
    return (
      <div className="h-full flex items-center justify-center p-8 bg-slate-900/40 border border-slate-800 rounded-2xl text-slate-400 font-mono text-xs">
        Select an active case from the queue to load TreeSHAP telemetry.
      </div>
    );
  }

  const baseRisk = Number(customer?.baseRisk ?? 24.0);
  const predictedRisk = Number(customer?.predictedRisk ?? 75.0);
  const deltaFromBase = (predictedRisk - baseRisk).toFixed(1);
  const riskTier = customer?.riskTier || "CRITICAL";
  const features = Array.isArray(customer?.shapFeatures) ? customer.shapFeatures : [];

  // Radial Dial Math
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(100, Math.max(0, predictedRisk)) / 100) * circumference;

  let gaugeColor = "#f43f5e"; // Rose-500
  let tierBadgeBg = "bg-rose-500/10 text-rose-300 border border-rose-500/30";
  if (predictedRisk < 40) {
    gaugeColor = "#10b981"; // Emerald-500
    tierBadgeBg = "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30";
  } else if (predictedRisk < 60) {
    gaugeColor = "#f59e0b"; // Amber-500
    tierBadgeBg = "bg-amber-500/10 text-amber-300 border border-amber-500/30";
  } else if (predictedRisk < 80) {
    gaugeColor = "#fb7185"; // Rose-400
    tierBadgeBg = "bg-rose-500/10 text-rose-300 border border-rose-500/30";
  }

  const analystName = user?.name || user?.email?.split("@")[0] || "Rachana P";

  // Action Dispatch: Optimistic (<50ms) - Tier 1 Tactical Autonomy
  const handleApprove = () => {
    setIsSubmitting(true);
    const actionPayload = {
      caseId: customer.id,
      customerId: customer.id,
      customerName: customer.name,
      sector,
      status: "RESOLVED_BY_ANALYST",
      decision: "APPROVED",
      remedyTitle: customer.aiPrescription?.title || "Prescriptive Recourse",
      remedyCost: 350,
      financialLtvSaved: customer.aiPrescription?.financialLtvSaved || "₹24,000 / year",
      topDriver: customer.shapFeatures?.[0]?.feature || "XAI Risk Factor",
      analystName,
      analystNote: analystNote.trim() || "Approved recommended prescriptive tactical remedy.",
      resolvedAt: new Date().toISOString(),
      dispatchedAt: new Date().toISOString(),
      timestamp: Date.now(),
    };

    setActionTaken("APPROVED");
    setFeedbackNotice(`✓ Approved tactical remedy for ${customer.name} (${customer.id}) — Resolved locally & added to buffer`);
    setIsSubmitting(false);

    if (onActionDispatched) onActionDispatched(actionPayload);

    // Save to resolvedTicketBuffer and resolved_cases in local storage mirror
    try {
      // 1. Session buffer for 90-second batch synthesis
      const bufferStored = localStorage.getItem("insight_resolved_ticket_buffer") || "[]";
      const bufferList = JSON.parse(bufferStored);
      const updatedBuffer = [actionPayload, ...bufferList.filter((c) => (c.customerId || c.id || c.caseId) !== customer.id)];
      localStorage.setItem("insight_resolved_ticket_buffer", JSON.stringify(updatedBuffer));

      // 2. Resolved cases historical log
      const stored = localStorage.getItem("insight_resolved_cases") || "[]";
      const resolvedList = JSON.parse(stored);
      const updatedList = [actionPayload, ...resolvedList.filter((c) => (c.customerId || c.id || c.caseId) !== customer.id)];
      localStorage.setItem("insight_resolved_cases", JSON.stringify(updatedList));

      const oldStored = localStorage.getItem("insight_customer_actions") || "{}";
      const actions = JSON.parse(oldStored);
      actions[customer.id] = actionPayload;
      localStorage.setItem("insight_customer_actions", JSON.stringify(actions));

      window.dispatchEvent(new CustomEvent("insight_case_resolved", { detail: actionPayload }));
      window.dispatchEvent(new CustomEvent("insight_customer_action", { detail: actionPayload }));
    } catch (e) {}

    // Non-blocking background Firestore write to resolved_cases (does NOT notify admin)
    try {
      const resolvedRef = doc(db, "resolved_cases", customer.id);
      setDoc(resolvedRef, actionPayload, { merge: true })
        .then(() => console.log("Ticket resolved locally in resolved_cases:", customer.id))
        .catch((err) => console.warn("Firestore resolved_cases notice:", err.message));
    } catch (e) {}

    setTimeout(() => setFeedbackNotice(""), 3500);
  };

  const handleRejectOrOverride = (decisionType = "REJECTED") => {
    setIsSubmitting(true);
    const isModified = decisionType === "MODIFIED" || decisionType === "OVERRIDDEN";
    const actionPayload = {
      caseId: customer.id,
      customerId: customer.id,
      customerName: customer.name,
      sector,
      status: "RESOLVED_BY_ANALYST",
      decision: isModified ? "MODIFIED" : "REJECTED",
      remedyTitle: customer.aiPrescription?.title || "Prescriptive Recourse",
      remedyCost: isModified ? 250 : 0,
      financialLtvSaved: customer.aiPrescription?.financialLtvSaved || "₹24,000 / year",
      topDriver: customer.shapFeatures?.[0]?.feature || "XAI Risk Factor",
      analystName,
      analystNote: analystNote.trim() || (isModified ? "Modified & resolved with tailored clinical recourse." : "Remedy rejected by analyst."),
      resolvedAt: new Date().toISOString(),
      dispatchedAt: new Date().toISOString(),
      timestamp: Date.now(),
    };

    setActionTaken(actionPayload.decision);
    setFeedbackNotice(
      isModified
        ? `✓ Remedy modified & resolved for ${customer.name} (${customer.id}) — Resolved locally & buffered`
        : `⚠️ Remedy rejected for ${customer.name}. Logged locally & buffered.`
    );
    setIsSubmitting(false);

    if (onActionDispatched) onActionDispatched(actionPayload);

    try {
      // 1. Session buffer for 90-second batch synthesis
      const bufferStored = localStorage.getItem("insight_resolved_ticket_buffer") || "[]";
      const bufferList = JSON.parse(bufferStored);
      const updatedBuffer = [actionPayload, ...bufferList.filter((c) => (c.customerId || c.id || c.caseId) !== customer.id)];
      localStorage.setItem("insight_resolved_ticket_buffer", JSON.stringify(updatedBuffer));

      // 2. Resolved cases historical log
      const stored = localStorage.getItem("insight_resolved_cases") || "[]";
      const resolvedList = JSON.parse(stored);
      const updatedList = [actionPayload, ...resolvedList.filter((c) => (c.customerId || c.id || c.caseId) !== customer.id)];
      localStorage.setItem("insight_resolved_cases", JSON.stringify(updatedList));

      const oldStored = localStorage.getItem("insight_customer_actions") || "{}";
      const actions = JSON.parse(oldStored);
      actions[customer.id] = actionPayload;
      localStorage.setItem("insight_customer_actions", JSON.stringify(actions));

      window.dispatchEvent(new CustomEvent("insight_case_resolved", { detail: actionPayload }));
      window.dispatchEvent(new CustomEvent("insight_customer_action", { detail: actionPayload }));
    } catch (e) {}

    try {
      const resolvedRef = doc(db, "resolved_cases", customer.id);
      setDoc(resolvedRef, actionPayload, { merge: true })
        .then(() => console.log("Case resolved by analyst logged locally to Firestore:", customer.id))
        .catch((err) => console.warn("Firestore resolved_cases notice:", err.message));
    } catch (e) {}

    setTimeout(() => setFeedbackNotice(""), 3500);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header: Customer Identity Card & Radial Risk Dial */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Customer Metadata (8 cols) */}
          <div className="md:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-bold uppercase tracking-wider">
                {customer.id}
              </span>
              <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded border font-bold uppercase ${tierBadgeBg}`}>
                {riskTier} TIER
              </span>
              <span className="text-xs font-mono text-slate-400">
                Tenure: <strong className="text-white">{customer.tenure}</strong>
              </span>
            </div>

            <div>
              <h2 className="text-2xl font-black text-white tracking-tight">
                {customer.name}
              </h2>
              <p className="text-xs font-mono text-slate-400 mt-0.5">
                Plan: <strong className="text-cyan-300">{customer.plan}</strong> • Contract:{" "}
                <strong className="text-white">{customer.contract || "Active"}</strong>
              </p>
            </div>

            {/* Quick Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-xs">
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">
                  {currentSector === "banking" || currentSector === "bank" ? "Liquid Balance" : "Monthly Billing"}
                </span>
                <span className="text-sm font-bold text-white font-mono">
                  {formatFinancialMetric(customer, currentSector)}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">
                  {currentSector === "banking" || currentSector === "bank" ? "Credit Score" : "Total Billed"}
                </span>
                <span className="text-cyan-400 font-bold text-sm">
                  {currentSector === "banking" || currentSector === "bank"
                    ? (customer.creditScore ? `${customer.creditScore} (CIBIL)` : "782 (CIBIL)")
                    : (customer.totalCharges ? `₹${Number(customer.totalCharges).toLocaleString("en-IN")}` : "₹28,500")}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Support Tickets</span>
                <span className="text-rose-400 font-bold text-sm">
                  {customer.supportTickets || (customer.lastOrderDays ? `${customer.lastOrderDays}d Ago` : "1 Incident")}
                </span>
              </div>
            </div>
          </div>

          {/* Radial Churn Severity Gauge (4 cols) */}
          <div className="md:col-span-4 flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-950 border border-slate-800/80">
            <div className="relative w-28 h-28 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                {/* Background Track */}
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  stroke="#334155"
                  strokeWidth="8"
                  fill="transparent"
                />
                {/* Value Progress Arc */}
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  stroke={gaugeColor}
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-700 ease-out"
                />
              </svg>

              {/* Gauge Inner Content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-black text-white font-mono tracking-tight leading-none">
                  {predictedRisk.toFixed(1)}%
                </span>
                <span className="text-[9px] font-mono text-rose-400 font-bold uppercase mt-1">
                  Churn Risk
                </span>
              </div>
            </div>

            {/* Delta from Base Tag */}
            <div className="mt-3 text-center">
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-300 border border-rose-500/30 font-bold">
                Δ +{deltaFromBase}% vs Baseline ({baseRisk.toFixed(1)}%)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Middle Section: Interactive TreeSHAP Waterfall Visualization */}
      <ShapWaterfallPlot customer={customer} />

      {/* 3. Bottom Section: Prescriptive Recourse & Action Dispatch Terminal */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-xl backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500/20 to-cyan-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/30 font-bold uppercase">
                Gemini Prescriptive Protocol
              </span>
              <h3 className="text-sm font-bold text-white tracking-tight mt-0.5">
                {customer.aiPrescription?.title || "Prescriptive Intervention Recommendation"}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 font-semibold">
              Expected Post-Risk: {customer.aiPrescription?.expectedPostRisk ?? 18.2}%
            </span>
          </div>
        </div>

        {/* 3-Part Prescriptive Strategy Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
          {/* Diagnosis */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
            <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block">
              1. Behavioral Diagnosis:
            </span>
            <p className="text-slate-300 text-[11px] leading-relaxed font-sans">
              {customer.aiPrescription?.diagnosis || "Elevated churn risk detected across customer behavioural patterns."}
            </p>
          </div>

          {/* Prescriptive Remedy */}
          <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/30 space-y-1.5">
            <span className="text-[10px] font-mono uppercase font-bold text-cyan-400 block">
              2. Prescriptive Recourse:
            </span>
            <p className="text-slate-300 text-[11px] leading-relaxed font-sans">
              {customer.aiPrescription?.remedy || "Authorize tier upgrade rebate and assign customer priority routing."}
            </p>
          </div>

          {/* Financial Recovery */}
          <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/30 space-y-1.5">
            <span className="text-[10px] font-mono uppercase font-bold text-emerald-400 block">
              3. Projected Capital Saved:
            </span>
            <div className="text-base font-black text-emerald-300 font-mono">
              {customer.aiPrescription?.financialLtvSaved || "₹18,000 / year"}
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">
              Customer lifetime value preserved via targeted retention lock.
            </p>
          </div>
        </div>

        {/* Custom Override Textarea (Conditional) */}
        {overrideMode && (
          <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/30 space-y-2 animate-fadeIn">
            <label className="text-[11px] font-mono text-amber-300 font-semibold block">
              Analyst Clinical Justification / Custom Counter-Proposal:
            </label>
            <textarea
              rows={2}
              value={analystNote}
              onChange={(e) => setAnalystNote(e.target.value)}
              placeholder="State clinical reason for overriding default AI recommendation..."
              className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 font-mono focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
            />
          </div>
        )}

        {/* Feedback Alert */}
        {(feedbackNotice || actionFeedback) && (
          <div className={`p-3.5 rounded-xl border text-xs font-mono flex items-center justify-between gap-2 shadow-lg transition-all ${
            (actionFeedback?.type === "error" || actionFeedback?.type === "danger")
              ? "bg-rose-500/10 border-rose-500/30 text-rose-300"
              : "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
          }`}>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{actionFeedback ? (actionFeedback.message || String(actionFeedback)) : feedbackNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setFeedbackNotice("");
                setActionFeedback(null);
              }}
              className="text-slate-400 hover:text-white text-xs ml-2 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Action Controls Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {/* Left: What-If Simulator Trigger */}
          <button
            type="button"
            onClick={() => {
              if (onLaunchWhatIf) onLaunchWhatIf(customer);
            }}
            className="py-2.5 px-4 rounded-xl text-xs font-mono font-bold text-cyan-300 bg-cyan-950/30 hover:bg-cyan-950/50 border border-cyan-500/40 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            <span>Launch What-If Simulator</span>
          </button>

          {/* Right: Approve & Reject Buttons */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (!overrideMode) {
                  setOverrideMode(true);
                } else {
                  handleRejectOrOverride("MODIFIED");
                }
              }}
              className="py-2.5 px-4 rounded-xl text-xs font-mono font-semibold text-slate-300 bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-amber-500/40 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
              <span>{overrideMode ? "Confirm Modified Remedy" : "Modify Remedy"}</span>
            </button>

            <button
              type="button"
              onClick={() => handleRejectOrOverride("REJECTED")}
              className="py-2.5 px-4 rounded-xl text-xs font-mono font-semibold text-rose-400 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-500/30 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Reject Remedy</span>
            </button>

            <button
              type="button"
              onClick={handleApprove}
              disabled={isSubmitting}
              className="py-2.5 px-6 rounded-xl text-xs font-mono font-bold text-black bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
            >
              <Check className="w-3.5 h-3.5 text-black" />
              <span>Approve Tactical Remedy</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
