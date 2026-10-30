/**
 * ReviewHistory.jsx
 * Analyst Personal Track Record & Reputation Console.
 * Displays all policies voted on, whether Industry Admin accepted or rejected recommendations,
 * and tracks personal consensus alignment score progression.
 */

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../../components/Navbar";
import { fetchAnalystHistory } from "../../services/policyService";
import { useAuth } from "../../context/AuthContext";
import {
  Award,
  CheckCircle2,
  XCircle,
  Sliders,
  FileCheck,
  ShieldCheck,
} from "lucide-react";


export const ReviewHistory = () => {
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const analystUid = userProfile?.uid || "uid_jane_doe";

  useEffect(() => {
    const loadHistory = async () => {
      setLoading(true);
      try {
        const records = await fetchAnalystHistory(analystUid);
        setHistory(records);
      } catch (e) {
        console.error("Error loading analyst history:", e);
      } finally {
        setLoading(false);
      }
    };
    loadHistory();
  }, [analystUid]);

  const rep = userProfile?.reputationMetrics || {
    proposalsReviewed: 28,
    approvedProposalsCount: 24,
    alignmentScore: 85.7,
    rankingTier: "Senior Strategist",
  };

  const getTierBenefit = (tier) => {
    switch (tier) {
      case "Principal Fellow":
        return "Executive Vote Weight (1.5x) • Direct Policy Proposal Drafting Access";
      case "Senior Strategist":
        return "Priority Review Allocation • Consensus Quorum Co-sign Authority";
      case "Analyst II":
        return "Full Simulation & Peer Consensus Voting Rights";
      default:
        return "Supervised Simulation & Peer Observation Tier";
    }
  };

  return (
    <div className="min-h-screen bg-[#07090E] text-slate-100 flex flex-col font-sans">
      <Navbar currentIndustry={userProfile?.assignedIndustry || "telecom"} />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8 space-y-6">
        {/* Header & Reputation Level Card */}
        <div className="p-8 rounded-3xl bg-gradient-to-r from-cyan-950/30 via-[#0B0F19] to-slate-900 border border-cyan-500/20 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold tracking-wider uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-cyan-400" /> Analyst Reputation Ledger
              </span>
              <span className="text-xs text-slate-500">•</span>
              <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                Personal Consensus Track Record
              </span>
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              {userProfile?.name || "Analyst"} Portfolio & Accuracy Score
            </h1>
            <p className="text-xs text-slate-400 mt-2 max-w-2xl leading-relaxed">
              Transparent record of your What-If operational simulations, recommendations, and executive administration determinations.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
            <div className="w-14 h-14 rounded-2xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-300">
              <Award className="w-7 h-7" />
            </div>
            <div>
              <div className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">
                Current Standing
              </div>
              <div className="text-lg font-bold text-white font-mono flex items-center gap-2">
                <span>{rep.rankingTier}</span>
              </div>
              <div className="text-xs font-mono text-cyan-400 mt-0.5">
                {rep.alignmentScore}% Peer & Executive Alignment
              </div>
            </div>
          </div>
        </div>

        {/* Reputation Progression & Perks Card */}
        <div className="bg-[#0B0F19] border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <div className="text-xs font-bold text-white">Tier Governance Privileges:</div>
              <div className="text-xs text-slate-400">{getTierBenefit(rep.rankingTier)}</div>
            </div>
          </div>

          <button
            onClick={() => navigate(`/analyst/simulate/${userProfile?.assignedIndustry || "telecom"}`)}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white transition-all cursor-pointer flex items-center gap-1.5 shadow-lg shadow-cyan-600/20 self-start md:self-auto"
          >
            <Sliders className="w-3.5 h-3.5" /> Return to Simulator
          </button>
        </div>

        {/* Voting Ledger Table */}
        <div className="bg-[#0B0F19] border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Personal Voting History ({history.length} Proposals Evaluated)
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-400">
              Alignment: {rep.approvedProposalsCount || 0} Successful Alignments
            </span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-slate-500 animate-pulse">
              Loading voting ledger...
            </div>
          ) : history.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              You haven't submitted any policy votes yet. Visit the Operational Simulator to evaluate proposals.
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((item, idx) => {
                const { policy, review, adminVerdict, policyStatus } = item;
                const isApproved = policyStatus === "APPROVED";
                const isRejected = policyStatus === "REJECTED";
                const isPending = !isApproved && !isRejected;

                const wasAligned =
                  (isApproved && (review.verdict === "APPROVE" || review.verdict === "REQUEST_MODIFICATION")) ||
                  (isRejected && review.verdict === "REJECT");

                return (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all space-y-3"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-slate-500 uppercase">
                            {policy.industry?.toUpperCase()} • {policy.policyId}
                          </span>
                          <span
                            className={`px-2 py-0.2 rounded text-[10px] font-bold border ${
                              isApproved
                                ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
                                : isRejected
                                ? "text-rose-400 bg-rose-500/10 border-rose-500/30"
                                : "text-amber-400 bg-amber-500/10 border-amber-500/30"
                            }`}
                          >
                            Status: {policyStatus.replace(/_/g, " ")}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-white mt-0.5">{policy.title}</h3>
                      </div>

                      {/* Final Alignment Badge */}
                      {!isPending && (
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-xs font-bold px-2.5 py-1 rounded-lg border flex items-center gap-1 ${
                              wasAligned
                                ? "text-emerald-400 bg-emerald-500/15 border-emerald-500/30"
                                : "text-rose-400 bg-rose-500/15 border-rose-500/30"
                            }`}
                          >
                            {wasAligned ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" /> Outcome Aligned (+Score)
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3.5 h-3.5" /> Divergent Outcome
                              </>
                            )}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Review Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-950/60 p-3 rounded-lg border border-slate-800/80 font-mono">
                      <div>
                        <span className="text-slate-500 text-[10px] uppercase block">Your Tested Value</span>
                        <span className="text-cyan-300 font-bold">
                          {review.testedParameterValue} {policy.unit}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] uppercase block">Your Vote</span>
                        <span
                          className={`font-bold ${
                            review.verdict === "APPROVE"
                              ? "text-emerald-400"
                              : review.verdict === "REQUEST_MODIFICATION"
                              ? "text-amber-400"
                              : "text-rose-400"
                          }`}
                        >
                          {review.verdict.replace(/_/g, " ")}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] uppercase block">Simulated Net ROI</span>
                        <span className="text-emerald-400 font-bold">
                          {policy.currencySymbol}
                          {review.simulatedOutput?.netMonthlyRoi?.toLocaleString() || "--"}/mo
                        </span>
                      </div>
                    </div>

                    {/* Remark */}
                    <p className="text-xs text-slate-300 italic pl-3 border-l-2 border-cyan-500/40 leading-relaxed">
                      "{review.detailedRemark}"
                    </p>

                    {/* Admin Verdict if available */}
                    {adminVerdict && (
                      <div className="p-3 rounded-lg bg-purple-950/20 border border-purple-500/20 text-xs space-y-1">
                        <div className="font-semibold text-purple-300 flex items-center justify-between">
                          <span>Executive Determination ({adminVerdict.adminName}):</span>
                          <span className="font-mono text-[10px] text-slate-500">
                            {new Date(adminVerdict.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-slate-300 italic text-[11px]">
                          "{adminVerdict.remarks}"
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
