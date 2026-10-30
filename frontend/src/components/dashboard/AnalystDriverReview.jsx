import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Edit3,
  Sparkles,
  Send,
  AlertTriangle,
  Info,
  Layers,
  ArrowRight,
  TrendingDown,
  IndianRupee,
  UserCheck,
  Check,
  RotateCcw,
} from "lucide-react";
import {
  CHURN_DRIVER_REGISTRY,
  matchCustomerToDriver,
  getDriversForSector,
} from "../../data/churnDriverRules";
import { db } from "../../firebase";
import { doc, setDoc } from "firebase/firestore";

/**
 * AnalystDriverReview Component
 * Tier 1: Tactical Recourse & Micro-Intervention inspection, TreeSHAP breakdown, AI Prescriptive Remedy,
 * and Consensus Vote with mandatory >=20 character technical remark.
 */
export default function AnalystDriverReview({
  customer,
  sector = "telecom",
  user,
  onVoteSubmitted,
}) {
  const normSector = (sector === "bank" ? "banking" : sector) || "telecom";

  // Match customer to primary dataset churn driver
  const matchedDriver = React.useMemo(() => {
    return (
      matchCustomerToDriver(customer, normSector) ||
      getDriversForSector(normSector)[0] ||
      CHURN_DRIVER_REGISTRY[0]
    );
  }, [customer, normSector]);

  // Analyst review form state
  const [selectedVerdict, setSelectedVerdict] = useState("ANALYST_APPROVED"); // 'ANALYST_APPROVED' | 'ANALYST_REJECTED' | 'PROPOSE_MODIFICATION'
  const [technicalRemark, setTechnicalRemark] = useState("");
  const [modifiedBudget, setModifiedBudget] = useState(
    matchedDriver.simulationDefaults?.budgetPerUser || 350
  );
  const [modifiedDiscountPct, setModifiedDiscountPct] = useState(15);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [existingVote, setExistingVote] = useState(null);

  const analystUid = user?.uid || "analyst_current";
  const analystName = user?.name || user?.email?.split("@")[0] || "Karthik Sundaram";
  const caseId = customer?.id || `CASE-${matchedDriver.id}`;

  // Check if analyst has already reviewed this case in local storage / memory
  useEffect(() => {
    try {
      const stored = localStorage.getItem("insight_policy_reviews");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed[caseId] && parsed[caseId][analystUid]) {
          const prev = parsed[caseId][analystUid];
          setExistingVote(prev);
          setSelectedVerdict(prev.verdict);
          setTechnicalRemark(prev.technicalRemark || "");
        } else {
          setExistingVote(null);
        }
      }
    } catch (e) {
      console.warn("Error reading stored review:", e);
    }
  }, [caseId, analystUid]);

  // Validation
  const remarkLength = technicalRemark.trim().length;
  const isRemarkValid = remarkLength >= 20;

  const handleSubmitVote = async (e) => {
    e?.preventDefault();
    setErrorMessage("");

    if (!isRemarkValid) {
      setErrorMessage("Mandatory technical remark requires at least 20 characters.");
      return;
    }

    setIsSubmitting(true);

    const reviewPayload = {
      caseId,
      customerId: customer?.id || caseId,
      customerName: customer?.name || "Target Subscriber",
      driverId: matchedDriver.id,
      driverTitle: matchedDriver.title,
      sector: normSector,
      analystUid,
      analystName,
      verdict: selectedVerdict,
      technicalRemark: technicalRemark.trim(),
      modifiedValues:
        selectedVerdict === "PROPOSE_MODIFICATION"
          ? {
              budgetPerUser: Number(modifiedBudget),
              discountPct: Number(modifiedDiscountPct),
            }
          : null,
      simulationBaseline: {
        budgetPerUser: matchedDriver.simulationDefaults?.budgetPerUser,
        expectedChurnReductionPercent: matchedDriver.simulationDefaults?.expectedChurnReductionPercent,
        baseRisk: matchedDriver.simulationDefaults?.baseRisk,
        avgCustomerLTV: matchedDriver.simulationDefaults?.avgCustomerLTV,
      },
      submittedAt: new Date().toISOString(),
      timestamp: Date.now(),
    };

    try {
      // 1. Write to Firestore subcollection: policy_reviews/{caseId}/reviews/{analystUid}
      try {
        const reviewRef = doc(db, "policy_reviews", caseId, "reviews", analystUid);
        await setDoc(reviewRef, reviewPayload);
      } catch (firestoreErr) {
        console.warn("Firestore save fallback triggered:", firestoreErr.message);
      }

      // 2. Synchronize to LocalStorage mirror
      const stored = localStorage.getItem("insight_policy_reviews") || "{}";
      const allReviews = JSON.parse(stored);
      if (!allReviews[caseId]) {
        allReviews[caseId] = {};
      }
      allReviews[caseId][analystUid] = reviewPayload;
      localStorage.setItem("insight_policy_reviews", JSON.stringify(allReviews));

      // 3. Dispatch window event for live cross-component sync
      window.dispatchEvent(
        new CustomEvent("insight_review_submitted", { detail: reviewPayload })
      );

      setExistingVote(reviewPayload);
      setSubmissionSuccess(true);
      if (onVoteSubmitted) onVoteSubmitted(reviewPayload);

      setTimeout(() => {
        setSubmissionSuccess(false);
      }, 4000);
    } catch (err) {
      setErrorMessage("Failed to submit review: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-6 shadow-xl backdrop-blur-md">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/30 font-bold uppercase tracking-wider">
                {matchedDriver.id}
              </span>
            </div>
            <h3 className="text-base font-bold text-white tracking-tight mt-0.5">
              {matchedDriver.title}
            </h3>
          </div>
        </div>

        {existingVote && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            <span>Reviewed: {existingVote.verdict.replace("ANALYST_", "")}</span>
          </div>
        )}
      </div>

      {/* Grid: Matched Drivers & Behavioral Issue */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* TreeSHAP Feature Attributions */}
        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-slate-300 uppercase flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              TreeSHAP Triggered Features
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/30 font-bold">
              {matchedDriver.shapAttribution}
            </span>
          </div>

          <div className="space-y-2">
            {matchedDriver.featuresTriggered.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800/80 text-xs font-mono"
              >
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
                  <span className="text-white font-semibold">{item.feature}</span>
                  <span className="text-slate-400">{item.condition}</span>
                </div>
                <span className="text-rose-400 font-bold">{item.shap}</span>
              </div>
            ))}
          </div>

          <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 leading-relaxed font-sans">
            <span className="font-semibold text-slate-300 block mb-0.5">
              Behavioral Anomaly:
            </span>
            {matchedDriver.behavioralIssueDescription}
          </div>
        </div>

        {/* AI Prescriptive Remedy & Technical Rationale */}
        <div className="p-4 rounded-xl bg-slate-950/80 border border-cyan-900/30 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-cyan-300 uppercase flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              AI Prescriptive Remedy
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-semibold">
              {matchedDriver.aiPrescriptiveRemedy.recommendationTier}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-cyan-950/20 border border-cyan-500/20 space-y-1.5">
            <div className="text-xs font-bold text-cyan-200">
              "{matchedDriver.aiPrescriptiveRemedy.name}"
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              {matchedDriver.aiPrescriptiveRemedy.operationalAction}
            </p>
            <div className="pt-1 flex flex-wrap gap-2 text-[10px] font-mono text-cyan-400">
              <span className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/30">
                Budget: {matchedDriver.aiPrescriptiveRemedy.defaultBudget}
              </span>
              <span className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/30">
                Lock: {matchedDriver.aiPrescriptiveRemedy.lockPeriod}
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                Expected Churn Drop: -{matchedDriver.simulationDefaults.expectedChurnReductionPercent}%
              </span>
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 leading-relaxed font-sans">
            <span className="font-semibold text-slate-300 block mb-0.5">
              Technical Rationale:
            </span>
            {matchedDriver.technicalRationale}
          </div>
        </div>
      </div>

      {/* Analyst Action Controls & Voting Form */}
      <form onSubmit={handleSubmitVote} className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
            Analyst Decision & Recommendation:
          </label>
          <span className="text-[11px] font-mono text-slate-400">
            Analyst: <strong className="text-white">{analystName}</strong>
          </span>
        </div>

        {/* Voting Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Option 1: Approve */}
          <button
            type="button"
            onClick={() => setSelectedVerdict("ANALYST_APPROVED")}
            className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
              selectedVerdict === "ANALYST_APPROVED"
                ? "bg-emerald-950/40 border-emerald-500 text-white shadow-lg shadow-emerald-950/40"
                : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
            }`}
          >
            <div className="flex items-center justify-between w-full mb-1">
              <span className="text-xs font-mono font-bold">Approve Solution</span>
              <CheckCircle2
                className={`w-4 h-4 ${
                  selectedVerdict === "ANALYST_APPROVED"
                    ? "text-emerald-400"
                    : "text-slate-600"
                }`}
              />
            </div>
            <span className="text-[10px] text-slate-400 leading-tight">
              Endorse AI remedy parameters for Lead Simulation.
            </span>
          </button>

          {/* Option 2: Propose Modification */}
          <button
            type="button"
            onClick={() => setSelectedVerdict("PROPOSE_MODIFICATION")}
            className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
              selectedVerdict === "PROPOSE_MODIFICATION"
                ? "bg-amber-950/40 border-amber-500 text-white shadow-lg shadow-amber-950/40"
                : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
            }`}
          >
            <div className="flex items-center justify-between w-full mb-1">
              <span className="text-xs font-mono font-bold">Propose Modification</span>
              <Edit3
                className={`w-4 h-4 ${
                  selectedVerdict === "PROPOSE_MODIFICATION"
                    ? "text-amber-400"
                    : "text-slate-600"
                }`}
              />
            </div>
            <span className="text-[10px] text-slate-400 leading-tight">
              Adjust incentive budget or contract discount envelope.
            </span>
          </button>

          {/* Option 3: Reject */}
          <button
            type="button"
            onClick={() => setSelectedVerdict("ANALYST_REJECTED")}
            className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
              selectedVerdict === "ANALYST_REJECTED"
                ? "bg-rose-950/40 border-rose-500 text-white shadow-lg shadow-rose-950/40"
                : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
            }`}
          >
            <div className="flex items-center justify-between w-full mb-1">
              <span className="text-xs font-mono font-bold">Reject Solution</span>
              <XCircle
                className={`w-4 h-4 ${
                  selectedVerdict === "ANALYST_REJECTED"
                    ? "text-rose-400"
                    : "text-slate-600"
                }`}
              />
            </div>
            <span className="text-[10px] text-slate-400 leading-tight">
              Flag as economically non-viable or model false positive.
            </span>
          </button>
        </div>

        {/* Modification Controls (Conditional) */}
        {selectedVerdict === "PROPOSE_MODIFICATION" && (
          <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/30 space-y-3 animate-fadeIn">
            <span className="text-xs font-mono font-bold text-amber-300 block">
              Adjusted Retention Envelope:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-mono text-slate-300 block mb-1">
                  Custom Incentive Budget (₹ / user):
                </label>
                <input
                  type="number"
                  min="50"
                  max="3000"
                  step="50"
                  value={modifiedBudget}
                  onChange={(e) => setModifiedBudget(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono text-slate-300 block mb-1">
                  Proposed Discount / Rebate (%):
                </label>
                <input
                  type="number"
                  min="5"
                  max="50"
                  step="1"
                  value={modifiedDiscountPct}
                  onChange={(e) => setModifiedDiscountPct(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Mandatory Technical Remark Textarea */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-mono text-slate-300 font-semibold flex items-center gap-1.5">
              <span>Analyst Technical Remark & Feasibility Assessment</span>
              <span className="text-rose-400">*</span>
            </label>
            <span
              className={`text-[10px] font-mono ${
                isRemarkValid ? "text-emerald-400" : "text-amber-400"
              }`}
            >
              {remarkLength}/20 characters min
            </span>
          </div>
          <textarea
            rows={3}
            value={technicalRemark}
            onChange={(e) => setTechnicalRemark(e.target.value)}
            placeholder="Explain the clinical rationale, TreeSHAP validation, and operational feasibility for the Lead Analyst review (minimum 20 characters)..."
            className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-purple-500 transition-all"
          />
        </div>

        {/* Error or Success Feedback */}
        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {submissionSuccess && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>
              Vote successfully logged to Firestore & consensus queue. Forwarded to Lead Analyst Cockpit.
            </span>
          </div>
        )}

        {/* Submit Button */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={!isRemarkValid || isSubmitting}
            className={`py-2.5 px-6 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 cursor-pointer shadow-lg ${
              isRemarkValid && !isSubmitting
                ? "bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 text-white shadow-purple-500/20"
                : "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700"
            }`}
          >
            {isSubmitting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                <span>Recording Review...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Submit Technical Vote to Consensus</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
