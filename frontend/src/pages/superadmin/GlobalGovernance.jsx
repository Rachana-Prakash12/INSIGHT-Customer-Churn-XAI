/**
 * GlobalGovernance.jsx
 * Super Admin Executive Governance Console.
 * Cross-Industry Policy Registry, Global Retained Capital Metrics,
 * and Personnel Directory with Competency & Accuracy Scores.
 */

import React, { useState, useEffect } from "react";
import { Navbar } from "../../components/Navbar";
import {
  fetchGlobalGovernanceMetrics,
  fetchPolicies,
  fetchIndustryAnalysts,
} from "../../services/policyService";
import { useAuth } from "../../context/AuthContext";
import {
  Globe,
  IndianRupee,
  ShieldCheck,
  Users,
  Award,
  Layers,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  Search,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Sparkles,
} from "lucide-react";

export const GlobalGovernance = () => {
  const { userProfile } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [industryFilter, setIndustryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchGlobalGovernanceMetrics();
      setMetrics(data);
    } catch (e) {
      console.error("Error loading global governance:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const policies = metrics?.policies || [];
  const analysts = metrics?.analysts || [];

  // Filter policies
  const filteredPolicies = policies.filter((p) => {
    const indMatch =
      industryFilter === "all" ||
      p.industry === industryFilter ||
      (industryFilter === "bank" && p.industry === "banking");
    const statusMatch = statusFilter === "all" || p.status === statusFilter;
    const queryMatch =
      !searchQuery ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.policyId.toLowerCase().includes(searchQuery.toLowerCase());
    return indMatch && statusMatch && queryMatch;
  });

  const getIndustryBadge = (ind) => {
    switch (ind) {
      case "telecom":
        return { label: "📡 Telecom", color: "bg-sky-500/10 text-sky-400 border-sky-500/30" };
      case "bank":
      case "banking":
        return { label: "🏦 Banking", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" };
      case "ecommerce":
        return { label: "🛍️ E-Commerce", color: "bg-amber-500/10 text-amber-400 border-amber-500/30" };
      default:
        return { label: ind, color: "bg-slate-800 text-slate-300 border-slate-700" };
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "APPROVED":
        return { label: "Approved for Execution", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" };
      case "REJECTED":
        return { label: "Rejected", color: "text-rose-400 bg-rose-500/10 border-rose-500/30" };
      case "SUBMITTED_TO_ADMIN":
        return { label: "Submitted to Admin", color: "text-purple-400 bg-purple-500/10 border-purple-500/30" };
      default:
        return { label: "Under Analyst Review", color: "text-amber-400 bg-amber-500/10 border-amber-500/30" };
    }
  };

  return (
    <div className="min-h-screen bg-[#07090E] text-slate-100 flex flex-col font-sans">
      <Navbar currentIndustry="all" />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8 space-y-8">
        {/* Executive Header Banner */}
        <div className="p-8 rounded-3xl bg-gradient-to-r from-purple-950/30 via-[#0B0F19] to-slate-900 border border-purple-500/20 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold tracking-wider uppercase bg-purple-500/20 text-purple-300 border border-purple-500/40 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-purple-400" /> Tier-3: Super Admin Executive Console
              </span>
              <span className="text-xs text-slate-500">•</span>
              <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                Augmented Intelligence Decision Pipeline
              </span>
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Global Policy Governance & Capital Registry
            </h1>
            <p className="text-xs text-slate-400 mt-2 max-w-3xl leading-relaxed">
              Consolidated macro oversight across Telecommunications, Banking & FinTech, and E-Commerce. Inspect the global audit trail of approved interventions, personnel competency rankings, and annualized preserved subscriber capital.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-purple-300">
              LEDGER: ACTIVE • V2.4.0
            </span>
          </div>
        </div>

        {/* Global Key Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Card 1: Global Retained Capital Metric */}
          <div className="p-5 rounded-2xl bg-[#0B0F19] border border-emerald-500/30 shadow-lg relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl pointer-events-none"></div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold uppercase tracking-wider">Global Retained Capital</span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="mt-3 text-2xl font-black text-emerald-400 font-mono tracking-tight">
              ${(metrics?.totalRetainedCapitalAnnual || 268800).toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono flex items-center gap-1">
              <span>Annualized preserved LTV margin</span>
            </div>
          </div>

          {/* Card 2: Total Policies Count */}
          <div className="p-5 rounded-2xl bg-[#0B0F19] border border-slate-800 shadow-lg">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold uppercase tracking-wider">Total Policy Registry</span>
              <Layers className="w-4 h-4 text-purple-400" />
            </div>
            <div className="mt-3 text-2xl font-black text-white font-mono">
              {metrics?.totalPoliciesCount || 6} Policies
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono">
              Across Telecom, Banking, Retail
            </div>
          </div>

          {/* Card 3: Approved Execution Stance */}
          <div className="p-5 rounded-2xl bg-[#0B0F19] border border-slate-800 shadow-lg">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold uppercase tracking-wider">Execution Approvals</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="mt-3 text-2xl font-black text-white font-mono">
              {metrics?.approvedCount || 0}{" "}
              <span className="text-xs font-normal text-slate-400">
                / {metrics?.totalPoliciesCount || 6}
              </span>
            </div>
            <div className="text-[11px] text-emerald-400 mt-1 font-mono">
              {metrics?.pendingCount || 0} currently in review queue
            </div>
          </div>

          {/* Card 4: Certified Analysts Roster */}
          <div className="p-5 rounded-2xl bg-[#0B0F19] border border-slate-800 shadow-lg">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold uppercase tracking-wider">Domain Analysts</span>
              <Users className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="mt-3 text-2xl font-black text-cyan-400 font-mono">
              {analysts.length} Strategists
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono">
              Ranked with live accuracy scores
            </div>
          </div>
        </div>

        {/* Global Policy Matrix Section */}
        <div className="bg-[#0B0F19] border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-400" />
                Cross-Industry Operational Policy Matrix
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Complete audit trail of AI-proposed and analyst-voted organizational changes
              </p>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Filter by title or ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                />
              </div>

              {/* Sector Filter */}
              <select
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none"
              >
                <option value="all">All Sectors</option>
                <option value="telecom">Telecommunications</option>
                <option value="bank">Banking & FinTech</option>
                <option value="ecommerce">E-Commerce</option>
              </select>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="UNDER_ANALYST_REVIEW">Under Analyst Review</option>
                <option value="SUBMITTED_TO_ADMIN">Submitted to Admin</option>
                <option value="APPROVED">Approved for Execution</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>
          </div>

          {/* Policy Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-300 font-mono uppercase text-[11px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Policy ID & Title</th>
                  <th className="py-3 px-4">Sector</th>
                  <th className="py-3 px-4">AI Target</th>
                  <th className="py-3 px-4">Projected Net ROI</th>
                  <th className="py-3 px-4">Lifecycle Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans text-slate-200">
                {filteredPolicies.map((p) => {
                  const indBadge = getIndustryBadge(p.industry);
                  const stBadge = getStatusBadge(p.status);
                  return (
                    <tr key={p.policyId} className="hover:bg-slate-900/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white leading-snug">{p.title}</div>
                        <div className="text-[10px] font-mono text-slate-400 mt-0.5">{p.policyId}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${indBadge.color}`}>
                          {indBadge.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-300">
                        {p.aiRecommendedValue} {p.unit}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                        {p.currencySymbol || "₹"}
                        {(p.consensusSummary?.meanProjectedRoi || 18500).toLocaleString()}/mo
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${stBadge.color}`}>
                          {stBadge.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <a
                          href={`/admin/policies/${p.industry}`}
                          className="text-purple-400 hover:text-purple-300 font-mono text-xs inline-flex items-center gap-1 underline"
                        >
                          Review <ChevronRight className="w-3 h-3" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Personnel Directory: Admins & Analysts with Reputation Metrics */}
        <div className="bg-[#0B0F19] border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-cyan-400" />
                Global Personnel & Capability Directory
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Directory of all Industry Admins and Analysts with historic consensus alignment and competency rankings
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">
              Total Staff: {analysts.length + 3} Verified
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-950/80 text-slate-300 font-mono uppercase text-[11px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Personnel</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Domain Assigned</th>
                  <th className="py-3 px-4">Ranking Tier</th>
                  <th className="py-3 px-4">Proposals Reviewed</th>
                  <th className="py-3 px-4">Accuracy / Alignment</th>
                  <th className="py-3 px-4">Account Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {analysts.map((a) => {
                  const rep = a.reputationMetrics || {
                    proposalsReviewed: 10,
                    alignmentScore: 80,
                    rankingTier: "Senior Strategist",
                  };
                  const indBadge = getIndustryBadge(a.assignedIndustry);
                  return (
                    <tr key={a.uid} className="hover:bg-slate-900/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white">{a.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{a.email}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-300">
                        {a.role.replace(/_/g, " ")}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${indBadge.color}`}>
                          {indBadge.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 flex items-center gap-1 w-fit">
                          <Award className="w-3 h-3" /> {rep.rankingTier}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-white">
                        {rep.proposalsReviewed}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-slate-800 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-cyan-500 h-2 rounded-full"
                              style={{ width: `${rep.alignmentScore}%` }}
                            ></div>
                          </div>
                          <span className="font-mono text-xs font-bold text-cyan-400">
                            {rep.alignmentScore}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          {a.status || "ACTIVE"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};
