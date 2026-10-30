/**
 * IndustryTeamDirectory.jsx
 * Industry Admin Console: Domain Personnel & Review Quality Directory.
 * Lists all analysts assigned to the industry, displaying proposals reviewed,
 * alignment/accuracy scores, and recent justification remarks.
 */

import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Navbar } from "../../components/Navbar";
import {
  fetchIndustryAnalysts,
  fetchPolicies,
  fetchAnalystReviews,
} from "../../services/policyService";
import { useAuth } from "../../context/AuthContext";
import UserAvatar from "../../components/common/UserAvatar";
import {
  Users,
  Award,
  ShieldCheck,
  CheckCircle2,
  Sliders,
  TrendingUp,
  FileText,
  Mail,
  ChevronRight,
} from "lucide-react";

export const IndustryTeamDirectory = () => {
  const { industry } = useParams();
  const navigate = useNavigate();
  const { userProfile } = useAuth();

  const userDomain = (userProfile?.assignedIndustry || "telecom").toLowerCase();
  const targetIndustry = industry || (userDomain === "banking" ? "bank" : userDomain);

  const [analysts, setAnalysts] = useState([]);
  const [analystReviewsMap, setAnalystReviewsMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTeam = async () => {
      setLoading(true);
      try {
        const team = await fetchIndustryAnalysts(targetIndustry);
        setAnalysts(team);

        // Fetch recent reviews for these analysts
        const policies = await fetchPolicies(targetIndustry);
        const reviewsMap = {};

        for (const p of policies) {
          const revs = await fetchAnalystReviews(p.policyId);
          for (const r of revs) {
            if (!reviewsMap[r.analystUid]) {
              reviewsMap[r.analystUid] = [];
            }
            reviewsMap[r.analystUid].push({
              policyTitle: p.title,
              policyId: p.policyId,
              unit: p.unit,
              ...r,
            });
          }
        }
        setAnalystReviewsMap(reviewsMap);
      } catch (e) {
        console.error("Error loading team:", e);
      } finally {
        setLoading(false);
      }
    };
    loadTeam();
  }, [targetIndustry]);

  return (
    <div className="min-h-screen bg-[#07090E] text-slate-100 flex flex-col font-sans">
      <Navbar currentIndustry={targetIndustry} />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8 space-y-6">
        {/* Header */}
        <div className="p-6 rounded-2xl bg-[#0B0F19] border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                Industry Admin Governance
              </span>
              <span className="text-xs text-slate-500">•</span>
              <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                Domain Strategy Team Directory
              </span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Analyst Competency & Justification Directory
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Supervise domain analysts assigned to {targetIndustry.toUpperCase()}. Review historic proposal evaluation volumes, peer consensus alignment scores, and recent technical remarks.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(`/admin/policies/${targetIndustry}`)}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white transition-all cursor-pointer shadow-lg shadow-purple-600/20"
            >
              Go to Approval Queue
            </button>
          </div>
        </div>

        {/* Analysts Grid */}
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500 animate-pulse">
            Loading team roster...
          </div>
        ) : analysts.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-[#0B0F19] border border-slate-800 text-slate-400">
            No analysts currently assigned to this sector.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {analysts.map((analyst) => {
              const rep = analyst.reputationMetrics || {
                proposalsReviewed: 10,
                alignmentScore: 80,
                rankingTier: "Senior Strategist",
              };
              const pastReviews = analystReviewsMap[analyst.uid] || [];
              return (
                <div
                  key={analyst.uid}
                  className="bg-[#0B0F19] border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 hover:border-slate-700 transition-all"
                >
                  {/* Analyst Profile Header */}
                  <div className="flex items-start justify-between pb-4 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        name={analyst.name}
                        role={analyst.role}
                        sector={analyst.assignedIndustry || industry}
                        size="md"
                      />
                      <div>
                        <h3 className="text-sm font-bold text-white leading-tight">{analyst.name}</h3>
                        <div className="text-xs text-slate-400 font-mono mt-0.5 flex items-center gap-1">
                          <Mail className="w-3 h-3 text-slate-500" /> {analyst.email}
                        </div>
                      </div>
                    </div>

                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-bold flex items-center gap-1">
                      <Award className="w-3 h-3" /> {rep.rankingTier}
                    </span>
                  </div>

                  {/* Quantitative Metrics */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                      <div className="text-[10px] font-mono text-slate-500 uppercase">
                        Proposals Reviewed
                      </div>
                      <div className="text-lg font-bold text-white font-mono mt-0.5">
                        {rep.proposalsReviewed}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                      <div className="text-[10px] font-mono text-slate-500 uppercase">
                        Consensus Alignment
                      </div>
                      <div className="text-lg font-bold text-cyan-400 font-mono mt-0.5">
                        {rep.alignmentScore}%
                      </div>
                    </div>
                  </div>

                  {/* Recent Justification Remarks */}
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-purple-400" /> Recent Technical Assessment Remarks:
                    </div>

                    {pastReviews.length === 0 ? (
                      <p className="text-xs text-slate-500 italic">No recorded remarks on ledger.</p>
                    ) : (
                      <div className="space-y-2">
                        {pastReviews.slice(0, 2).map((rev, rIdx) => (
                          <div
                            key={rIdx}
                            className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs space-y-1"
                          >
                            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                              <span className="font-semibold text-slate-300 truncate max-w-[200px]">
                                {rev.policyTitle}
                              </span>
                              <span
                                className={`px-1.5 py-0.2 rounded font-bold ${
                                  rev.verdict === "APPROVE"
                                    ? "text-emerald-400 bg-emerald-500/10"
                                    : "text-amber-400 bg-amber-500/10"
                                }`}
                              >
                                {rev.verdict.replace("_", " ")}
                              </span>
                            </div>
                            <p className="text-slate-300 italic text-[11px] leading-relaxed">
                              "{rev.detailedRemark}"
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
