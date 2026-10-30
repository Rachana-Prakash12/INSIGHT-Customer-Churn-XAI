import React, { useEffect, useMemo } from "react";
import {
  X,
  CheckCircle2,
  Clock,
  ShieldCheck,
  TrendingUp,
  Award,
  MapPin,
  Calendar,
  GraduationCap,
  Sparkles,
  Mail,
  Shield,
  Layers,
  ArrowUpRight,
  ExternalLink,
  ChevronRight,
  Radio,
  Building2,
  ShoppingBag,
  Globe,
  AlertCircle,
  Target,
  Zap,
  ArrowDownRight,
  Cpu,
} from "lucide-react";
import { SECTOR_THEMES } from "./dashboardThemes";
import { enrichPersonnelWithCareer } from "../../data/personnelDirectory";
import UserAvatar from "../common/UserAvatar";

export default function PersonnelProfileModal({ person, onClose }) {
  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Enrich data with career profile
  const enriched = useMemo(() => {
    if (!person) return null;
    return enrichPersonnelWithCareer(person);
  }, [person]);

  if (!enriched) return null;

  const industryKey = (enriched.assignedIndustry || "telecom").toLowerCase();
  const theme = SECTOR_THEMES[industryKey] || SECTOR_THEMES.global;
  const career = enriched.careerProfile || {};
  const isSuperAdmin = enriched.role === "SUPER_ADMIN" || enriched.email?.includes("superadmin");
  const isIndustryAdmin = enriched.role === "INDUSTRY_ADMIN" || enriched.email?.includes("admin");

  const sectorIcons = {
    telecom: Radio,
    banking: Building2,
    ecommerce: ShoppingBag,
    all: Globe,
    global: Globe,
  };
  const SectorIcon = sectorIcons[industryKey] || Globe;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-slate-950/85 backdrop-blur-md transition-all duration-300 animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl bg-slate-900/95 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden backdrop-blur-2xl my-auto text-slate-100 font-sans border-t border-t-slate-700/60 max-h-[92vh] flex flex-col">
        {/* Ambient Sector Color Glow Header */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-40 rounded-full blur-3xl pointer-events-none opacity-20"
          style={{ backgroundColor: theme.primary }}
        ></div>

        {/* Top Floating Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 z-20 p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-all border border-slate-700/60 cursor-pointer shadow-lg"
          aria-label="Close dialog"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Scrollable Content Container */}
        <div className="overflow-y-auto p-6 sm:p-8 space-y-6 custom-scrollbar">
          {/* 1. Header & Persona Card */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 relative z-10 pb-6 border-b border-slate-800/80">
            {/* Avatar with Status Beacon */}
            <div className="relative shrink-0">
              <UserAvatar
                name={person?.name || enriched.name}
                role={person?.role || enriched.role}
                sector={person?.assignedIndustry || enriched.assignedIndustry}
                size="xl"
                className="w-20 h-20 sm:w-24 sm:h-24 !text-2xl sm:!text-3xl rounded-2xl"
              />
              {/* Active Beacon */}
              <div
                className="absolute -bottom-1 -right-1 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-950 text-emerald-400 border border-emerald-500/40 shadow-md"
                title="Status: Active"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                ACTIVE
              </div>
            </div>

            {/* Persona Details */}
            <div className="flex-1 text-center sm:text-left space-y-2">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold uppercase border ${theme.badge}`}
                >
                  <SectorIcon className="w-3 h-3" />
                  {theme.shortName || enriched.assignedIndustry}
                </span>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold ${
                    isSuperAdmin
                      ? "bg-indigo-500/15 text-indigo-300 border border-indigo-500/40"
                      : isIndustryAdmin
                      ? "bg-purple-500/15 text-purple-300 border border-purple-500/40"
                      : "bg-slate-800 text-slate-300 border border-slate-700"
                  }`}
                >
                  <Shield className="w-3 h-3" />
                  {isSuperAdmin
                    ? "SUPER ADMIN"
                    : isIndustryAdmin
                    ? "DOMAIN ADMIN"
                    : "INDUSTRIAL ANALYST"}
                </span>

                {career.rankingTier && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                    <Sparkles className="w-3 h-3 text-cyan-400" />
                    {career.rankingTier}
                  </span>
                )}
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center justify-center sm:justify-start gap-2">
                  <span>{enriched.name}</span>
                  <CheckCircle2 className="w-5 h-5 text-sky-400 shrink-0" title="Verified Personnel" />
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 font-medium mt-0.5">
                  {enriched.designation || "Senior Retention Strategist"}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-400 font-mono pt-1">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {career.location || "Bengaluru Innovation Hub"}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Joined {career.joinedDate || "August 2023"}
                </span>
                <span className="flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                  {career.education?.split("(")[0]?.trim() || "Advanced Data Science"}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Key Career & Impact Metrics (4-Column KPI Strip) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 shadow-sm hover:border-slate-700 transition-colors">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-2 font-mono">
                <span>Experience</span>
                <Clock className="w-4 h-4 text-sky-400" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight">
                {career.yearsOfExperience || "5+ Years"}
              </div>
              <div className="text-[10px] text-slate-400 font-mono mt-1 font-medium">Predictive ML & XAI</div>
            </div>

            <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 shadow-sm hover:border-slate-700 transition-colors">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-2 font-mono">
                <span>Intercepted</span>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-emerald-400 font-mono tracking-tight">
                {career.criticalCasesResolved || 42}
              </div>
              <div className="text-[10px] text-slate-400 font-mono mt-1 font-medium">Critical Churn Cases</div>
            </div>

            <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 shadow-sm hover:border-slate-700 transition-colors">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-2 font-mono">
                <span>Capital Saved</span>
                <TrendingUp className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight">
                {career.totalCapitalSaved || "₹18.4L"}
              </div>
              <div className="text-[10px] text-cyan-400 font-mono mt-1">Preserved Portfolio</div>
            </div>

            <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 shadow-sm hover:border-slate-700 transition-colors">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-2 font-mono">
                <span>Alignment</span>
                <Award className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-amber-300 font-mono tracking-tight">
                {career.alignmentScore ? `${career.alignmentScore}%` : "94.8%"}
              </div>
              <div className="text-[10px] text-slate-400 font-mono mt-1 font-medium">Decision Concordance</div>
            </div>
          </div>

          {/* 3. Core Competencies & Domain Expertise */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-5">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2 mb-3">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              Core Competencies & Predictive Toolkit
            </h3>
            <div className="flex flex-wrap gap-2">
              {(career.skills || [
                "TreeSHAP Interpretability",
                "XGBoost Ensembles",
                "Survival Analysis",
                "Customer Lifetime Value (CLV)",
                "Prescriptive CRM Recourse",
              ]).map((skill, sIdx) => (
                <span
                  key={sIdx}
                  className="px-3 py-1.5 rounded-xl text-xs font-mono font-medium bg-slate-900 border border-slate-700/80 text-slate-200 hover:border-cyan-500/40 hover:text-cyan-300 transition-colors"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* 4. Recent Action Log / Decision History (Structured around the 4 XAI Pillars) */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800/60">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <Cpu className="w-4 h-4 text-emerald-400" />
                Explainable AI (XAI) Case Interventions & Decision Log
              </h3>
              <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/30">
                4-Pillar XAI Framework
              </span>
            </div>

            <div className="space-y-4">
              {(career.recentInterventions && career.recentInterventions.length > 0
                ? career.recentInterventions
                : [
                    {
                      caseId: "CASE-TEL-1042",
                      customer: "7590-VHVEG (Fiber Triple-Play)",
                      preRisk: "86.4%",
                      postRisk: "18.2%",
                      issue: "Repeated peak-hour latency complaints; competitor porting inquiry initiated following 4 unassisted tickets.",
                      topDriver: "TechSupport == No (+0.34 SHAP) & Month-to-Month (+0.28 SHAP)",
                      action: "Dispatched field engineer to recalibrate optical splice; locked 1-year contract with ₹350/mo tariff rebate and complimentary 12-month VIP support.",
                      impact: "₹25,200 annual recurring revenue preserved",
                      outcome: "RETAINED",
                      date: "2 hours ago",
                    },
                  ]
              ).map((item, iIdx) => (
                <div
                  key={iIdx}
                  className="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-4 text-xs font-mono space-y-3 hover:border-slate-700 transition-colors shadow-lg"
                >
                  {/* Case Card Header: Case ID, Customer, Pre/Post Risk Trajectory, Outcome, Date */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sky-400 font-mono tracking-tight text-xs bg-sky-950/50 px-2.5 py-1 rounded-lg border border-sky-500/30">
                        {item.caseId}
                      </span>
                      <span className="text-white font-bold text-xs">{item.customer}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {item.preRisk && item.postRisk && (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                          <span>{item.preRisk}</span>
                          <ArrowDownRight className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400">{item.postRisk}</span>
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          item.outcome === "RETAINED"
                            ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                            : item.outcome === "CALIBRATED" || item.outcome === "HARDENED"
                            ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                            : "bg-indigo-500/15 text-indigo-300 border border-indigo-500/30"
                        }`}
                      >
                        {item.outcome}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">{item.date}</span>
                    </div>
                  </div>

                  {/* 4 Pillars of Explainable AI */}
                  <div className="space-y-2 pt-0.5">
                    {/* Pillar 1: Behavioral Anomaly / Issue Description */}
                    {item.issue && (
                      <div className="bg-slate-950/70 border border-slate-800/60 rounded-xl p-2.5 space-y-1">
                        <div className="text-[10px] uppercase font-bold text-rose-400 flex items-center gap-1.5 tracking-wider font-mono">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          <span>1. Behavioral Anomaly & Context Trigger</span>
                        </div>
                        <p className="text-[11px] text-slate-300 font-sans leading-relaxed pl-4.5">
                          {item.issue}
                        </p>
                      </div>
                    )}

                    {/* Pillar 2: Root Cause XAI Diagnosis (TreeSHAP) */}
                    {item.topDriver && (
                      <div className="bg-slate-950/70 border border-slate-800/60 rounded-xl p-2.5 space-y-1">
                        <div className="text-[10px] uppercase font-bold text-amber-400 flex items-center gap-1.5 tracking-wider font-mono">
                          <Target className="w-3 h-3 shrink-0" />
                          <span>2. Root Cause XAI Diagnosis (TreeSHAP Attribution)</span>
                        </div>
                        <div className="pl-4.5">
                          <span className="inline-block px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20 font-mono text-[10.5px]">
                            {item.topDriver}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Pillar 3: Prescriptive Recourse Taken */}
                    <div className="bg-slate-950/70 border border-slate-800/60 rounded-xl p-2.5 space-y-1">
                      <div className="text-[10px] uppercase font-bold text-sky-400 flex items-center gap-1.5 tracking-wider font-mono">
                        <Zap className="w-3 h-3 shrink-0" />
                        <span>3. Prescriptive Recourse Executed</span>
                      </div>
                      <p className="text-[11px] text-slate-200 font-sans leading-relaxed pl-4.5">
                        {item.action}
                      </p>
                    </div>

                    {/* Pillar 4: Quantified Outcome & Financial Impact */}
                    <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-xl p-2.5 space-y-1">
                      <div className="text-[10px] uppercase font-bold text-emerald-400 flex items-center gap-1.5 tracking-wider font-mono">
                        <TrendingUp className="w-3 h-3 shrink-0" />
                        <span>4. Quantified Outcome & Financial Impact</span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pl-4.5 pt-0.5">
                        <span className="text-emerald-300 font-bold text-xs">{item.impact}</span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          ✓ Verified via Human-in-the-Loop Consensus
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Contact & Administrative Metadata */}
          <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono">
            <div className="space-y-1 text-center sm:text-left">
              <div className="text-slate-400 flex items-center justify-center sm:justify-start gap-2">
                <span>Official Directory Mail:</span>
                <a
                  href={`mailto:${enriched.email}`}
                  className="text-cyan-400 hover:text-cyan-300 font-bold underline-offset-2 hover:underline flex items-center gap-1"
                >
                  <Mail className="w-3.5 h-3.5" />
                  {enriched.email}
                </a>
              </div>
              <div className="text-[11px] text-slate-400">
                Security ID: <span className="text-slate-300 font-mono">{enriched.uid || `usr_${enriched.name?.toLowerCase().replace(/\s+/g, "_")}`}</span> • Clearance: <span className="text-slate-200 font-semibold">{isSuperAdmin ? "Global Tier-0" : isIndustryAdmin ? "Domain Executive" : "Tactical Analyst"}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <a
                href={`mailto:${enriched.email}?subject=INSIGHT Enterprise Retention Query`}
                className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-mono font-bold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5 text-cyan-400" />
                <span>Contact Personnel</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-mono font-bold text-black bg-gradient-to-r from-cyan-400 to-sky-500 hover:from-cyan-300 hover:to-sky-400 transition-all cursor-pointer shadow-md"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export { PersonnelProfileModal };
