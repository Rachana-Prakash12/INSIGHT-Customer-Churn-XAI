import React, { useState, useMemo } from "react";
import {
  ShieldAlert,
  Users,
  CheckCircle2,
  TrendingDown,
  IndianRupee,
  Layers,
  Search,
  Filter,
  BarChart3,
  Radar,
  ArrowUpRight,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Award,
  Clock,
} from "lucide-react";
import { UserApprovalQueue } from "./UserApprovalQueue";
import { PersonnelProfileModal } from "./PersonnelProfileModal";
import UserAvatar from "../common/UserAvatar";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar as RechartsRadar,
} from "recharts";
import { SECTOR_THEMES } from "./dashboardThemes";
import seedSnapshot from "../../data/production_seed_snapshot.json";

// Cross-industry comparative benchmarks
const CROSS_INDUSTRY_DATA = [
  {
    sector: "Telecom",
    activeSubscribers: 7043,
    churnRate: 26.5,
    capitalAtRisk: 142.5, // in Lakhs
    capitalPreserved: 118.2,
    meanPrAuc: 0.842,
  },
  {
    sector: "Banking",
    activeSubscribers: 10000,
    churnRate: 20.4,
    capitalAtRisk: 215.8,
    capitalPreserved: 184.6,
    meanPrAuc: 0.829,
  },
  {
    sector: "E-Commerce",
    activeSubscribers: 5630,
    churnRate: 16.8,
    capitalAtRisk: 123.7,
    capitalPreserved: 102.4,
    meanPrAuc: 0.822,
  },
];

// Macro feature importance radar comparing drivers across sectors
const RADAR_DRIVERS_DATA = [
  { category: "Pricing Sensitivity", Telecom: 92, Banking: 45, ECommerce: 68 },
  { category: "Service Quality", Telecom: 85, Banking: 52, ECommerce: 88 },
  { category: "Account Inactivity", Telecom: 34, Banking: 95, ECommerce: 74 },
  { category: "Contract Lock-In", Telecom: 96, Banking: 30, ECommerce: 40 },
  { category: "Tenure Stability", Telecom: 78, Banking: 84, ECommerce: 62 },
  { category: "Support Escalations", Telecom: 88, Banking: 65, ECommerce: 91 },
];

export default function SuperAdminConsole({ onSelectSector }) {
  const [sectorFilter, setSectorFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [pendingApprovalsCount, setPendingApprovalsCount] = useState(3);
  const [selectedPersonnel, setSelectedPersonnel] = useState(null);

  // Extract all personnel from seed snapshot or fallback
  const personnelRoster = useMemo(() => {
    if (seedSnapshot?.all_roster && Array.isArray(seedSnapshot.all_roster)) {
      return seedSnapshot.all_roster;
    }
    return [
      { name: "Dr. Chatrapathy K", email: "telecomadmin@insight.com", role: "INDUSTRY_ADMIN", assignedIndustry: "telecom", designation: "Center Lead & Telecom Retention Admin" },
      { name: "Rashmi S", email: "bankingadmin@insight.com", role: "INDUSTRY_ADMIN", assignedIndustry: "banking", designation: "VP Banking & Wealth Retention Lead" },
      { name: "Akshatha K Patil", email: "ecommerceadmin@insight.com", role: "INDUSTRY_ADMIN", assignedIndustry: "ecommerce", designation: "Head of E-Commerce Growth & Retention" },
      { name: "Rachana P", email: "rachana.telecom@insight.com", role: "INDUSTRY_ANALYST", assignedIndustry: "telecom", designation: "Lead Retention Strategist" },
      { name: "Rachana P", email: "rachana.banking@insight.com", role: "INDUSTRY_ANALYST", assignedIndustry: "banking", designation: "Lead Retention Strategist" },
      { name: "Rachana P", email: "rachana.ecommerce@insight.com", role: "INDUSTRY_ANALYST", assignedIndustry: "ecommerce", designation: "Lead Retention Strategist" },
    ];
  }, []);

  const filteredPersonnel = useMemo(() => {
    return personnelRoster.filter((p) => {
      const matchesSector = sectorFilter === "all" || p.assignedIndustry === sectorFilter;
      const matchesSearch =
        p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.designation?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSector && matchesSearch;
    });
  }, [personnelRoster, sectorFilter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Console Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-950/60 via-slate-900/80 to-slate-900/90 border border-indigo-500/30 p-6 shadow-2xl relative overflow-hidden backdrop-blur-md">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                <Award className="w-3.5 h-3.5 text-indigo-400" />
                GLOBAL EXECUTIVE TIER • MULTI-TENANT CONSOLE
              </div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/40">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>Pending Approvals ({pendingApprovalsCount})</span>
              </div>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2.5">
              Enterprise Cross-Sector Command Deck
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Real-time multi-industry oversight aggregating predictive churn telemetry, model drift metrics, and human-in-the-loop analyst interventions across Telecom, Banking, and E-Commerce.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onSelectSector && onSelectSector("telecom")}
              className="px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-cyan-950/40 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-900/40 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span>Telecom</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onSelectSector && onSelectSector("banking")}
              className="px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-emerald-950/40 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-900/40 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span>Banking</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onSelectSector && onSelectSector("ecommerce")}
              className="px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-orange-950/40 text-orange-400 border border-orange-500/30 hover:bg-orange-900/40 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span>E-Commerce</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 1. Macro KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Capital at Risk */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 relative overflow-hidden backdrop-blur-md">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold uppercase tracking-wider font-mono">Portfolio Capital at Risk</span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white font-mono tracking-tight">₹4.82 Cr</div>
            <div className="text-[11px] text-rose-400 font-semibold flex items-center gap-1 mt-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Across 3,680 flagged accounts</span>
            </div>
          </div>
        </div>

        {/* Interceptions Thwarted */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 relative overflow-hidden backdrop-blur-md">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold uppercase tracking-wider font-mono">Interceptions Thwarted</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white font-mono tracking-tight">1,248 Saved</div>
            <div className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1 mt-1">
              <TrendingDown className="w-3.5 h-3.5" />
              <span>₹4.05 Cr value preserved</span>
            </div>
          </div>
        </div>

        {/* Sector Comparative Churn */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 relative overflow-hidden backdrop-blur-md">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold uppercase tracking-wider font-mono">Sector Benchmark Churn</span>
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white font-mono tracking-tight">21.2% Avg</div>
            <div className="text-[11px] text-slate-400 font-mono mt-1 flex items-center gap-2">
              <span className="text-cyan-400">T: 26.5%</span>
              <span className="text-emerald-400">B: 20.4%</span>
              <span className="text-orange-400">E: 16.8%</span>
            </div>
          </div>
        </div>

        {/* Mean Ensemble PR-AUC */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 relative overflow-hidden backdrop-blur-md">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold uppercase tracking-wider font-mono">Mean Ensemble PR-AUC</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white font-mono tracking-tight">0.831</div>
            <div className="text-[11px] text-indigo-400 font-semibold flex items-center gap-1 mt-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>3 active production pipelines</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cross-Industry Comparative Matrix */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-4">
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-400" />
                Cross-Sector Capital & Churn Matrix
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Preserved capital vs. Capital at Risk (in ₹ Lakhs)
              </p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
              Live Benchmark
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CROSS_INDUSTRY_DATA} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis
                  dataKey="sector"
                  stroke="#475569"
                  tick={{ fill: "#94A3B8", fontSize: 11, fontFamily: "monospace" }}
                  tickLine={false}
                />
                <YAxis
                  stroke="#475569"
                  tick={{ fill: "#94A3B8", fontSize: 11, fontFamily: "monospace" }}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0F172A",
                    borderColor: "#334155",
                    color: "#F8FAFC",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                  itemStyle={{ color: "#E2E8F0" }}
                />
                <Legend wrapperStyle={{ color: "#CBD5E1", fontSize: "11px", paddingTop: "8px" }} />
                <Bar dataKey="capitalAtRisk" name="Capital at Risk (₹L)" fill="#f43f5e" radius={[6, 6, 0, 0]} />
                <Bar dataKey="capitalPreserved" name="Preserved Capital (₹L)" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Macro Feature Importance Radar */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-4">
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <Radar className="w-4 h-4 text-indigo-400" />
                Macro Churn Driver Sensitivity
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Relative influence of root causes across domains (0 - 100)
              </p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
              XAI Global SHAP
            </span>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={RADAR_DRIVERS_DATA}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis
                  dataKey="category"
                  stroke="#475569"
                  tick={{ fill: "#94A3B8", fontSize: 10, fontFamily: "monospace" }}
                />
                <PolarRadiusAxis
                  stroke="#475569"
                  tick={{ fill: "#94A3B8", fontSize: 9, fontFamily: "monospace" }}
                />
                <RechartsRadar name="Telecom" dataKey="Telecom" stroke="#0284C7" fill="#0284C7" fillOpacity={0.25} />
                <RechartsRadar name="Banking" dataKey="Banking" stroke="#059669" fill="#059669" fillOpacity={0.25} />
                <RechartsRadar name="E-Commerce" dataKey="ECommerce" stroke="#EA580C" fill="#EA580C" fillOpacity={0.25} />
                <Legend wrapperStyle={{ color: "#CBD5E1", fontSize: "11px", paddingTop: "8px" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0F172A",
                    borderColor: "#334155",
                    color: "#F8FAFC",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                  itemStyle={{ color: "#E2E8F0" }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3. Dedicated User Verification & Access Approvals Queue (Tier-0 Super Admin Exclusive) */}
      <UserApprovalQueue onCountChange={setPendingApprovalsCount} />

      {/* 4. Enterprise Personnel & Audit Directory */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-400" />
              Enterprise Personnel & Governance Directory
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Multi-tenant workforce comprising 3 Industry Domain Admins and 30 Industrial Analysts
            </p>
          </div>

          {/* Controls: Search & Sector Filter */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search name or designation..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-mono w-48 sm:w-56"
              />
            </div>

            <div className="flex items-center rounded-xl bg-slate-950 p-1 border border-slate-800 text-xs font-mono">
              {["all", "telecom", "banking", "ecommerce"].map((s) => (
                <button
                  key={s}
                  onClick={() => setSectorFilter(s)}
                  className={`px-2.5 py-1 rounded-lg capitalize transition-all cursor-pointer ${
                    sectorFilter === s
                      ? "bg-indigo-600 text-white font-bold"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Directory Table */}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/80 text-slate-300 font-mono uppercase tracking-wider text-[11px]">
                <th className="py-3 px-3">Personnel / Designation</th>
                <th className="py-3 px-3">Sector</th>
                <th className="py-3 px-3">Role Tier</th>
                <th className="py-3 px-3 text-center">Proposals Reviewed</th>
                <th className="py-3 px-3 text-center">Alignment Score</th>
                <th className="py-3 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {filteredPersonnel.map((person, idx) => {
                const isLead = person.name.startsWith("Rachana") || person.role === "INDUSTRY_ADMIN";
                const theme = SECTOR_THEMES[person.assignedIndustry] || SECTOR_THEMES.global;

                return (
                  <tr
                    key={idx}
                    className={`hover:bg-slate-800/30 transition-colors ${
                      person.name.startsWith("Rachana") ? "bg-cyan-500/5 font-semibold" : ""
                    }`}
                  >
                    <td className="py-3 px-3">
                      <button
                        type="button"
                        onClick={() => setSelectedPersonnel(person)}
                        className="text-left flex items-center gap-2.5 group cursor-pointer w-full transition-transform hover:translate-x-0.5"
                        title="Click to view comprehensive executive career profile and impact metrics"
                      >
                        <UserAvatar
                          name={person.name}
                          role={person.role}
                          sector={person.assignedIndustry}
                          size="sm"
                        />
                        <div>
                          <div className="text-white group-hover:text-cyan-400 font-medium transition-colors flex items-center gap-1.5 underline-offset-2 group-hover:underline">
                            <span>{person.name}</span>
                            {person.name.startsWith("Rachana") && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono font-bold">
                                LEAD
                              </span>
                            )}
                            <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-cyan-400 opacity-70 group-hover:opacity-100 transition-opacity" />
                          </div>
                          <div className="text-[10px] text-slate-400 group-hover:text-slate-300 transition-colors">
                            {person.designation || person.email}
                          </div>
                        </div>
                      </button>
                    </td>

                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-semibold border ${theme.badge}`}>
                        {person.assignedIndustry}
                      </span>
                    </td>

                    <td className="py-3 px-3">
                      <span
                        className={`text-[11px] font-semibold ${
                          person.role === "INDUSTRY_ADMIN" ? "text-indigo-400" : "text-slate-300"
                        }`}
                      >
                        {person.role === "INDUSTRY_ADMIN" ? "Domain Admin" : "Industrial Analyst"}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-center text-slate-300">
                      {isLead ? 120 + (idx % 20) : 40 + (idx % 25)}
                    </td>

                    <td className="py-3 px-3 text-center">
                      <span className="text-emerald-400 font-bold">
                        {isLead ? (94.0 + (idx % 5) * 0.8).toFixed(1) : (88.0 + (idx % 7) * 1.1).toFixed(1)}%
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                        ACTIVE
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Personnel Profile Modal / Drawer */}
      {selectedPersonnel && (
        <PersonnelProfileModal
          person={selectedPersonnel}
          onClose={() => setSelectedPersonnel(null)}
        />
      )}
    </div>
  );
}
