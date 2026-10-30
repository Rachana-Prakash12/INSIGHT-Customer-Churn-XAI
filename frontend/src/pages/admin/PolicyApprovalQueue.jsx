/**
 * PolicyApprovalQueue.jsx
 * Industry Admin & Executive Consensus Decision Console.
 * Synthesizes analyst consensus, inspects simulation envelopes,
 * and executes final operational approval or rejection with justification remarks.
 */

import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Navbar } from "../../components/Navbar";
import {
  fetchPolicies,
  fetchAnalystReviews,
  submitAdminDecision,
  triggerConsensusSynthesis,
} from "../../services/policyService";
import { useAuth } from "../../context/AuthContext";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Sparkles,
  Award,
  Users,
  ShieldCheck,
  TrendingUp,
  Sliders,
  IndianRupee,
  FileCheck,
  RotateCcw,
} from "lucide-react";

export const PolicyApprovalQueue = () => {
  const { industry } = useParams();
  const navigate = useNavigate();
  const { userProfile } = useAuth();

  const isSuperAdmin = userProfile?.role === "SUPER_ADMIN";
  const userDomain = (userProfile?.assignedIndustry || "telecom").toLowerCase();
  const targetIndustry = isSuperAdmin ? (industry || "all") : (userDomain === "banking" ? "bank" : userDomain);

  const [policies, setPolicies] = useState([]);
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Decision modal / input state
  const [adminRemarks, setAdminRemarks] = useState("");
  const [submittingDecision, setSubmittingDecision] = useState(false);
  const [decisionSuccess, setDecisionSuccess] = useState(null);
  const [synthesizingConsensus, setSynthesizingConsensus] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const all = await fetchPolicies(targetIndustry);
      setPolicies(all);
      if (all.length > 0 && !selectedPolicy) {
        // default select policy pending review or first
        const pending = all.find((p) => p.status === "SUBMITTED_TO_ADMIN") || all[0];
        setSelectedPolicy(pending);
      } else if (selectedPolicy) {
        const updated = all.find((p) => p.policyId === selectedPolicy.policyId);
        if (updated) setSelectedPolicy(updated);
      }
    } catch (e) {
      console.error("Error loading policies:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [targetIndustry]);

  useEffect(() => {
    if (!selectedPolicy) return;
    const loadReviews = async () => {
      try {
        const revs = await fetchAnalystReviews(selectedPolicy.policyId);
        setReviews(revs);
      } catch (e) {
        console.error("Error loading reviews:", e);
      }
    };
    loadReviews();
  }, [selectedPolicy]);

  const handleAdminAction = async (decision) => {
    if (!selectedPolicy) return;
    if (!adminRemarks.trim()) {
      alert("Please provide executive decision remarks before dispatching.");
      return;
    }

    setSubmittingDecision(true);
    try {
      await submitAdminDecision(
        selectedPolicy.policyId,
        decision,
        adminRemarks.trim(),
        userProfile || { uid: "admin_root", name: "Industry Lead", role: "INDUSTRY_ADMIN" }
      );
      setDecisionSuccess(decision);
      setAdminRemarks("");
      await loadData();
    } catch (err) {
      alert(`Decision recording failed: ${err.message}`);
    } finally {
      setSubmittingDecision(false);
    }
  };

  const handleTriggerReSynthesis = async () => {
    if (!selectedPolicy || reviews.length === 0) return;
    setSynthesizingConsensus(true);
    try {
      await triggerConsensusSynthesis(selectedPolicy.policyId, reviews);
      await loadData();
    } catch (e) {
      console.error("Re-synthesis failed:", e);
    } finally {
      setSynthesizingConsensus(false);
    }
  };

  const tally = selectedPolicy?.consensusSummary?.consensusTally || {
    APPROVE: reviews.filter((r) => r.verdict === "APPROVE").length,
    REQUEST_MODIFICATION: reviews.filter((r) => r.verdict === "REQUEST_MODIFICATION").length,
    REJECT: reviews.filter((r) => r.verdict === "REJECT").length,
  };

  const avgValue = selectedPolicy?.consensusSummary?.averageTestedValue ||
    (reviews.length > 0
      ? Math.round((reviews.reduce((acc, r) => acc + r.testedParameterValue, 0) / reviews.length) * 10) / 10
      : selectedPolicy?.aiRecommendedValue);

  return (
    <div className="min-h-screen bg-[#07090E] text-slate-100 flex flex-col font-sans">
      <Navbar currentIndustry={targetIndustry} />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-[#0B0F19] border border-slate-800 shadow-xl">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase bg-purple-500/15 text-purple-400 border border-purple-500/30">
                Industry Admin Governance Stage
              </span>
              <span className="text-xs text-slate-500">•</span>
              <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                Peer Consensus Review & Execution Authorization
              </span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Prescriptive Policy Approval Queue
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Synthesize collective peer votes and quantitative What-If simulation envelopes submitted by domain analysts. Authorize operational rollout or return proposals for technical modification.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(`/analyst/simulate/${targetIndustry}`)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-300 transition-all cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5 text-cyan-400" /> Switch to Analyst Simulator
            </button>
          </div>
        </div>

        {/* 2-Column Layout: Left Queue, Right Executive Synthesis & Action */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Proposals Pipeline (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-[#0B0F19] border border-slate-800 rounded-2xl p-4 shadow-lg space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-purple-400" />
                  <h2 className="text-xs font-bold text-white uppercase tracking-wider">
                    Approval Pipeline ({policies.length})
                  </h2>
                </div>
                <span className="text-[10px] font-mono text-slate-400 uppercase">
                  {targetIndustry.toUpperCase()}
                </span>
              </div>

              {loading ? (
                <div className="py-8 text-center text-xs text-slate-500 animate-pulse">
                  Loading approval roster...
                </div>
              ) : policies.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  No policies awaiting approval.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
                  {policies.map((p) => {
                    const isSelected = selectedPolicy?.policyId === p.policyId;
                    const isSubmitted = p.status === "SUBMITTED_TO_ADMIN";
                    const isApproved = p.status === "APPROVED";
                    const isRejected = p.status === "REJECTED";
                    return (
                      <div
                        key={p.policyId}
                        onClick={() => setSelectedPolicy(p)}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-slate-900 border-purple-500/60 shadow-[0_0_15px_rgba(168,85,247,0.1)]"
                            : "bg-slate-950/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
                              isApproved
                                ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
                                : isRejected
                                ? "text-rose-400 bg-rose-500/10 border-rose-500/30"
                                : isSubmitted
                                ? "text-purple-400 bg-purple-500/10 border-purple-500/30 font-bold"
                                : "text-amber-400 bg-amber-500/10 border-amber-500/30"
                            }`}
                          >
                            {p.status.replace(/_/g, " ")}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">{p.policyId}</span>
                        </div>
                        <h3 className="text-xs font-bold text-white leading-snug line-clamp-2">
                          {p.title}
                        </h3>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                          <span>
                            AI Target: <strong className="text-cyan-400">{p.aiRecommendedValue}</strong> {p.unit}
                          </span>
                          <span className="text-purple-400 font-semibold">
                            Consensus: {p.consensusSummary?.averageTestedValue || "--"} {p.unit}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Executive Consensus Dossier & Approval Controls (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {selectedPolicy ? (
              <div className="space-y-6">
                {/* Policy Dossier Header */}
                <div className="p-6 rounded-2xl bg-[#0B0F19] border border-slate-800 shadow-xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase">
                        Operational Policy Ledger • {selectedPolicy.policyId}
                      </span>
                      <h2 className="text-xl font-bold text-white mt-0.5">{selectedPolicy.title}</h2>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-xl border ${
                          selectedPolicy.status === "APPROVED"
                            ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
                            : selectedPolicy.status === "REJECTED"
                            ? "text-rose-400 bg-rose-500/10 border-rose-500/30"
                            : "text-purple-400 bg-purple-500/10 border-purple-500/30"
                        }`}
                      >
                        {selectedPolicy.status.replace(/_/g, " ")}
                      </span>
                    </div>
                  </div>

                  {/* Consensus Synthesis Overview Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Card 1: AI Baseline vs Analyst Tested Average */}
                    <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                      <div className="text-[10px] font-mono text-slate-500 uppercase">
                        AI Proposal vs Peer Consensus
                      </div>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-sm font-bold text-slate-400 font-mono">
                          {selectedPolicy.aiRecommendedValue}
                        </span>
                        <span className="text-xs text-slate-600">➔</span>
                        <span className="text-xl font-bold text-cyan-400 font-mono">
                          {avgValue} <span className="text-xs text-slate-400 font-normal">{selectedPolicy.unit}</span>
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        Calibrated by {reviews.length} domain analysts
                      </div>
                    </div>

                    {/* Card 2: Peer Vote Tally */}
                    <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                      <div className="text-[10px] font-mono text-slate-500 uppercase">
                        Analyst Vote Breakdown
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold">
                          {tally.APPROVE || 0} Approve
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30 font-bold">
                          {tally.REQUEST_MODIFICATION || 0} Mod
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded bg-rose-500/15 text-rose-400 border border-rose-500/30 font-bold">
                          {tally.REJECT || 0} Reject
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        Majority: <strong className="text-white">{selectedPolicy.consensusSummary?.majorityVerdict || "PENDING"}</strong>
                      </div>
                    </div>

                    {/* Card 3: Projected Monthly Net ROI */}
                    <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                      <div className="text-[10px] font-mono text-slate-500 uppercase">
                        Projected Net Monthly ROI
                      </div>
                      <div className="text-xl font-bold text-emerald-400 font-mono mt-1">
                        {selectedPolicy.currencySymbol}
                        {(selectedPolicy.consensusSummary?.meanProjectedRoi || 18500).toLocaleString()}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        Average of simulated scenarios
                      </div>
                    </div>
                  </div>

                  {/* Gemini Executive Consensus Brief */}
                  <div className="p-5 rounded-xl bg-gradient-to-br from-purple-950/20 via-slate-900 to-slate-950 border border-purple-500/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-purple-400 text-xs font-bold uppercase tracking-wider">
                        <Sparkles className="w-4 h-4" />
                        Gemini Consensus Synthesis (Executive Brief)
                      </div>
                      <button
                        onClick={handleTriggerReSynthesis}
                        disabled={synthesizingConsensus || reviews.length === 0}
                        className="text-[11px] text-purple-300 hover:text-white flex items-center gap-1 font-mono cursor-pointer disabled:opacity-40"
                      >
                        <RotateCcw className={`w-3 h-3 ${synthesizingConsensus ? "animate-spin" : ""}`} />
                        Re-Synthesize Brief
                      </button>
                    </div>

                    <div className="text-xs text-slate-200 leading-relaxed font-sans whitespace-pre-line bg-black/30 p-4 rounded-lg border border-purple-500/20">
                      {selectedPolicy.consensusSummary?.executiveBrief || (
                        <span className="text-slate-400 italic">
                          Consensus synthesis will generate automatically once 2 or more peer analysts submit their simulation evaluations.
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Peer Analyst Remarks & Roster Breakdown */}
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <Users className="w-4 h-4 text-cyan-400" />
                        Analyst Roster Breakdown & Justifications ({reviews.length})
                      </h3>
                      <span className="text-[11px] text-slate-400 font-mono">
                        Sorted by Analyst Ranking & Recency
                      </span>
                    </div>

                    {reviews.length === 0 ? (
                      <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 text-center text-xs text-slate-500">
                        No analyst reviews logged yet.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {reviews.map((rev, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-white">{rev.analystName}</span>
                                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
                                  <Award className="w-3 h-3" /> {rev.rankingTier || "Senior Strategist"}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[11px] text-slate-400">
                                  Tested: <strong className="text-cyan-400">{rev.testedParameterValue}</strong> {selectedPolicy.unit}
                                </span>
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                                    rev.verdict === "APPROVE"
                                      ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
                                      : rev.verdict === "REQUEST_MODIFICATION"
                                      ? "text-amber-400 bg-amber-500/10 border-amber-500/30"
                                      : "text-rose-400 bg-rose-500/10 border-rose-500/30"
                                  }`}
                                >
                                  {rev.verdict.replace("_", " ")}
                                </span>
                              </div>
                            </div>

                            <p className="text-xs text-slate-300 italic leading-relaxed pl-3 border-l-2 border-cyan-500/40">
                              "{rev.detailedRemark}"
                            </p>

                            <div className="text-[10px] font-mono text-slate-500 flex justify-between">
                              <span>
                                Projected ROI: {selectedPolicy.currencySymbol}
                                {rev.simulatedOutput?.netMonthlyRoi?.toLocaleString()} • Efficiency: {rev.simulatedOutput?.efficiencyRatio}x
                              </span>
                              <span>{new Date(rev.submittedAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Existing Admin Verdict (if already decided) */}
                  {selectedPolicy.adminVerdict && (
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-700/80 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          Official Executive Record:
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">
                          {new Date(selectedPolicy.adminVerdict.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-emerald-300">
                        Verdict: {selectedPolicy.adminVerdict.decision} by {selectedPolicy.adminVerdict.adminName}
                      </div>
                      <p className="text-xs text-slate-300 italic">
                        "{selectedPolicy.adminVerdict.remarks}"
                      </p>
                    </div>
                  )}

                  {/* Executive Action Controls Form */}
                  <div className="pt-4 border-t border-slate-800 space-y-3">
                    <label className="text-xs font-bold text-white uppercase tracking-wider block">
                      Executive Authorization & Directives Remarks <span className="text-rose-400">*</span>
                    </label>
                    <textarea
                      rows={3}
                      value={adminRemarks}
                      onChange={(e) => setAdminRemarks(e.target.value)}
                      placeholder="Enter executive authorization instructions or rationale for rejection. E.g., 'Approved for phase-1 rollout calibrated to analyst consensus value of 8 support engineers...'"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 leading-relaxed font-mono"
                    />

                    {decisionSuccess && (
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>
                          Policy decision recorded as <strong>{decisionSuccess}</strong>! Analyst alignment scores updated.
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => handleAdminAction("REJECTED")}
                        disabled={submittingDecision || !adminRemarks.trim()}
                        className="px-5 py-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 text-xs font-bold transition-all disabled:opacity-40 cursor-pointer flex items-center gap-2"
                      >
                        <XCircle className="w-4 h-4" /> Reject Proposal
                      </button>

                      <button
                        type="button"
                        onClick={() => handleAdminAction("APPROVED")}
                        disabled={submittingDecision || !adminRemarks.trim()}
                        className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold transition-all shadow-lg shadow-emerald-600/20 disabled:opacity-40 cursor-pointer flex items-center gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Approve and Dispatch to Execution
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center rounded-2xl bg-[#0B0F19] border border-slate-800 text-slate-400">
                Select a policy proposal from the pipeline to review consensus and dispatch decision.
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
