import React, { useState, useMemo, useEffect } from "react";
import {
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  IndianRupee,
  Users,
  Activity,
  Layers,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Lock,
  BarChart2,
  Sparkles,
  ArrowRight,
  UserPlus,
  RefreshCw,
  ExternalLink,
  RotateCcw,
  Archive,
  FileText,
  Download,
  Clock,
  AlertOctagon,
  Search,
  Check,
  CornerDownRight,
  ChevronRight,
  X,
  Eye,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";
import { getSectorTheme } from "./dashboardThemes";
import { useAuth } from "../../context/AuthContext";
import seedSnapshot from "../../data/production_seed_snapshot.json";
import { PersonnelProfileModal } from "./PersonnelProfileModal";
import AdminProposalReview from "./AdminProposalReview";
import GovernanceTabNav from "./GovernanceTabNav";
import { CASE_STATUS, SECTOR_GOVERNANCE_SEEDS } from "../../data/caseStateTypes";
import { exportExecutiveReportPdf } from "../../utils/executiveReportPdfGenerator";
import UserAvatar from "../common/UserAvatar";

// Top 10 Global SHAP Feature Importance per Sector
const SECTOR_SHAP_DRIVERS = {
  telecom: [
    { feature: "Contract_Month-to-month", importance: 0.428, direction: "push" },
    { feature: "MonthlyCharges", importance: 0.312, direction: "push" },
    { feature: "TechSupport_No", importance: 0.284, direction: "push" },
    { feature: "Tenure_Months", importance: 0.245, direction: "buffer" },
    { feature: "OnlineSecurity_No", importance: 0.198, direction: "push" },
    { feature: "PaperlessBilling_Yes", importance: 0.165, direction: "push" },
    { feature: "PaymentMethod_ElectronicCheck", importance: 0.142, direction: "push" },
    { feature: "TotalCharges", importance: 0.128, direction: "buffer" },
    { feature: "MultipleLines_No", importance: 0.105, direction: "push" },
    { feature: "DeviceProtection_No", importance: 0.089, direction: "push" },
  ],
  banking: [
    { feature: "IsActiveMember_0", importance: 0.442, direction: "push" },
    { feature: "NumOfProducts_3+", importance: 0.385, direction: "push" },
    { feature: "Balance_High", importance: 0.304, direction: "push" },
    { feature: "Age_Over50", importance: 0.268, direction: "push" },
    { feature: "EstimatedSalary", importance: 0.195, direction: "buffer" },
    { feature: "CreditScore_Low", importance: 0.174, direction: "push" },
    { feature: "Geography_Germany", importance: 0.152, direction: "push" },
    { feature: "Tenure_Years", importance: 0.138, direction: "buffer" },
    { feature: "HasCrCard_1", importance: 0.102, direction: "buffer" },
    { feature: "Gender_Female", importance: 0.088, direction: "push" },
  ],
  ecommerce: [
    { feature: "Complain_Registered", importance: 0.465, direction: "push" },
    { feature: "DaySinceLastOrder_High", importance: 0.392, direction: "push" },
    { feature: "CashbackAmount_Low", importance: 0.310, direction: "push" },
    { feature: "WarehouseToHome_Far", importance: 0.278, direction: "push" },
    { feature: "SatisfactionScore_Low", importance: 0.215, direction: "push" },
    { feature: "NumberOfAddress_High", importance: 0.182, direction: "push" },
    { feature: "Tenure_Months", importance: 0.164, direction: "buffer" },
    { feature: "OrderAmountHike_Low", importance: 0.132, direction: "push" },
    { feature: "CityTier_3", importance: 0.108, direction: "push" },
    { feature: "CouponUsed_Low", importance: 0.085, direction: "push" },
  ],
};

const SECTOR_METRICS = {
  telecom: {
    adminName: "Dr. Chatrapathy K",
    title: "Telecom Retention Administration",
    netCapitalRetained: "₹1.18 Cr",
    churnVelocity: "-3.8% MoM",
    velocityIsDown: true,
    throughput: { reviewed: 420, total: 480, pct: "87.5%" },
    psiDrift: "0.018 — Stable",
  },
  banking: {
    adminName: "Rashmi S",
    title: "Banking & Wealth Retention Lead",
    netCapitalRetained: "₹1.84 Cr",
    churnVelocity: "-4.2% MoM",
    velocityIsDown: true,
    throughput: { reviewed: 580, total: 640, pct: "90.6%" },
    psiDrift: "0.021 — Stable",
  },
  ecommerce: {
    adminName: "Akshatha K Patil",
    title: "E-Commerce Growth & Retention Lead",
    netCapitalRetained: "₹1.02 Cr",
    churnVelocity: "-5.1% MoM",
    velocityIsDown: true,
    throughput: { reviewed: 390, total: 450, pct: "86.7%" },
    psiDrift: "0.019 — Stable",
  },
};

// Fallback pending applicants for the domain approval queue
const DEFAULT_PENDING_APPLICANTS = {
  telecom: [
    { uid: "pend_tel_01", name: "Suresh Menon", email: "suresh.menon@telecom-insight.com", role: "INDUSTRY_ANALYST", assignedIndustry: "telecom", appliedAt: "2 hours ago" },
    { uid: "pend_tel_02", name: "Kavita Rao", email: "kavita.rao@telecom-insight.com", role: "INDUSTRY_ANALYST", assignedIndustry: "telecom", appliedAt: "1 day ago" },
  ],
  banking: [
    { uid: "pend_bnk_01", name: "Deepak Verma", email: "deepak.verma@fintech-insight.com", role: "INDUSTRY_ANALYST", assignedIndustry: "banking", appliedAt: "3 hours ago" },
  ],
  ecommerce: [
    { uid: "pend_ecom_01", name: "Naveen Hegde", email: "naveen.hegde@retail-insight.com", role: "INDUSTRY_ANALYST", assignedIndustry: "ecommerce", appliedAt: "5 hours ago" },
  ],
};

function getRelativeTime(isoDate) {
  if (!isoDate) return "Recently";
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const diffHrs = Math.floor(diffMs / 3600000);
  if (diffHrs < 1) {
    const diffMins = Math.max(1, Math.floor(diffMs / 60000));
    return `${diffMins}m ago`;
  }
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const diffDays = Math.floor(diffHrs / 24);
  return `${diffDays}d ago`;
}

function resolveSectorKey(sector) {
  const s = String(sector || "telecom").toLowerCase().trim();
  if (s === "banking" || s === "bank") return "banking";
  if (s === "ecommerce" || s === "e-commerce") return "ecommerce";
  return "telecom";
}

export default function IndustryAdminConsole({ sector = "telecom", user }) {
  const normSector = resolveSectorKey(sector);
  const theme = getSectorTheme(normSector);
  const metrics = SECTOR_METRICS[normSector] || SECTOR_METRICS.telecom;
  const shapDrivers = SECTOR_SHAP_DRIVERS[normSector] || SECTOR_SHAP_DRIVERS.telecom;

  const { approveUser, rejectUser, userProfile } = useAuth();
  const adminUser = user || userProfile;
  const adminName = adminUser?.displayName || metrics.adminName;

  // Unified 3-Tab Operational Lifecycle state
  const [activeGovernanceTab, setActiveGovernanceTab] = useState("active");
  const [actionNotice, setActionNotice] = useState("");
  const [selectedPersonnel, setSelectedPersonnel] = useState(null);
  const [selectedAuditCase, setSelectedAuditCase] = useState(null);
  const [exportingPdfId, setExportingPdfId] = useState(null);

  // Search & filter for Mitigated Archive
  const [mitigatedSearch, setMitigatedSearch] = useState("");
  const [mitigatedFilter, setMitigatedFilter] = useState("ALL");

  // Load Remanded Cases (synced with localStorage & seeds)
  const [remandedList, setRemandedList] = useState(() => {
    const saved = localStorage.getItem("insight_remanded_cases");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const filtered = parsed.filter(c => (c.sector || "telecom") === normSector);
        if (filtered.length > 0) return filtered;
      } catch (e) {
        console.error("Failed to parse insight_remanded_cases", e);
      }
    }
    return SECTOR_GOVERNANCE_SEEDS[normSector]?.remanded || [];
  });

  // Load Mitigated Cases (synced with localStorage & seeds)
  const [mitigatedList, setMitigatedList] = useState(() => {
    const saved = localStorage.getItem("insight_resolved_cases");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const filtered = parsed.filter(c => (c.sector || "telecom") === normSector);
        if (filtered.length > 0) {
          return [...filtered, ...(SECTOR_GOVERNANCE_SEEDS[normSector]?.mitigated || [])];
        }
      } catch (e) {
        console.error("Failed to parse insight_resolved_cases", e);
      }
    }
    return SECTOR_GOVERNANCE_SEEDS[normSector]?.mitigated || [];
  });

  // Listen for remand & authorization events from AdminProposalReview or AnalystConsole
  useEffect(() => {
    const handleCaseRemanded = (e) => {
      const caseData = e.detail;
      if (!caseData) return;
      setRemandedList((prev) => {
        const exists = prev.some((c) => c.caseId === caseData.caseId);
        const next = exists ? prev.map((c) => (c.caseId === caseData.caseId ? caseData : c)) : [caseData, ...prev];
        try {
          localStorage.setItem("insight_remanded_cases", JSON.stringify(next));
        } catch (err) {
          console.error(err);
        }
        return next;
      });
      setActionNotice(`⚠️ Proposal ${caseData.caseId || caseData.id} successfully remanded to Rachana P for calibration.`);
      setTimeout(() => setActionNotice(""), 4500);
    };

    const handleProposalUpdated = () => {
      const saved = localStorage.getItem("insight_remanded_cases");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setRemandedList(parsed.filter(c => (c.sector || "telecom") === normSector));
        } catch (err) {
          console.error(err);
        }
      }
    };

    const handleProposalAuthorized = (e) => {
      const authData = e.detail;
      if (!authData) return;
      const newMitigated = {
        caseId: authData.briefId || authData.proposalId || `MIT-${normSector.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
        customerId: authData.customerId || "MACRO-COHORT-AUTHORIZED",
        customerName: authData.title || authData.name || "Macro Strategic Cohort Intervention",
        status: CASE_STATUS.EXECUTED_IN_PRODUCTION,
        primaryShapTrigger: authData.primaryDriver || "Macro Systemic Defect & Rate Shock",
        prescriptiveAction: authData.remedyType || "Systemic Tariff Shield & Infrastructure Remediation",
        remedyCost: authData.remedyCost || 2450,
        preservedValue: authData.grossRevenueSaved ? `₹${(authData.grossRevenueSaved / 100000).toFixed(1)} Lakhs` : "₹18.4 Lakhs",
        closedAt: new Date().toISOString(),
        resolvedBy: `${adminName} (Executive Authorization)`,
        sector: normSector,
        decision: "EXECUTED_IN_PRODUCTION",
      };

      setMitigatedList((prev) => {
        const updated = [newMitigated, ...prev];
        try {
          localStorage.setItem("insight_resolved_cases", JSON.stringify(updated));
        } catch (err) {
          console.error(err);
        }
        return updated;
      });

      // Remove from remanded list if it was a remanded case that got authorized
      setRemandedList((prev) => {
        const next = prev.filter(c => c.caseId !== authData.caseId && c.proposalId !== authData.proposalId);
        try {
          localStorage.setItem("insight_remanded_cases", JSON.stringify(next));
        } catch (err) {
          console.error(err);
        }
        return next;
      });
    };

    window.addEventListener("insight_case_remanded", handleCaseRemanded);
    window.addEventListener("insight_proposal_updated", handleProposalUpdated);
    window.addEventListener("insight_proposal_authorized", handleProposalAuthorized);

    return () => {
      window.removeEventListener("insight_case_remanded", handleCaseRemanded);
      window.removeEventListener("insight_proposal_updated", handleProposalUpdated);
      window.removeEventListener("insight_proposal_authorized", handleProposalAuthorized);
    };
  }, [normSector, adminName]);

  // Filter the 10 domain analysts from the seed directory
  const domainAnalysts = useMemo(() => {
    const roster = seedSnapshot?.all_roster || [];
    return roster.filter(
      (u) => u.assignedIndustry === normSector && u.role === "INDUSTRY_ANALYST"
    );
  }, [normSector]);

  // ACTION: Retract Remand and directly Authorize in Production
  const handleRetractRemand = (caseItem) => {
    const updatedRemanded = remandedList.filter(c => c.caseId !== caseItem.caseId);
    setRemandedList(updatedRemanded);
    try {
      localStorage.setItem("insight_remanded_cases", JSON.stringify(updatedRemanded));
    } catch (e) {
      console.error(e);
    }

    const authorizedEntry = {
      ...caseItem,
      caseId: caseItem.caseId.replace("CASE-", "MIT-"),
      status: CASE_STATUS.EXECUTED_IN_PRODUCTION,
      closedAt: new Date().toISOString(),
      resolvedBy: `${adminName} (Direct Executive Sign-Off)`,
      decision: "EXECUTED_IN_PRODUCTION",
      prescriptiveAction: caseItem.prescriptiveAction || "Recalibrated Tariff Shield & Retention Override",
      primaryShapTrigger: caseItem.primaryDriver || caseItem.targetFeature || "MonthlyCharges (+0.312)",
      preservedValue: caseItem.capitalAtRisk || "₹8.4 Lakhs",
    };

    const updatedMitigated = [authorizedEntry, ...mitigatedList];
    setMitigatedList(updatedMitigated);
    try {
      localStorage.setItem("insight_resolved_cases", JSON.stringify(updatedMitigated));
    } catch (e) {
      console.error(e);
    }

    // Dispatch events
    window.dispatchEvent(new CustomEvent("insight_proposal_updated"));
    window.dispatchEvent(new CustomEvent("insight_proposal_authorized", { detail: authorizedEntry }));

    setActionNotice(`✓ Retracted remand for ${caseItem.caseId}. Strategic policy signed off and dispatched to Production CRM!`);
    setTimeout(() => setActionNotice(""), 4500);
  };

  // ACTION: Export Executive PDF for an archived case
  const handleExportCasePdf = (caseItem) => {
    setExportingPdfId(caseItem.caseId);
    setActionNotice(`📄 Generating Executive Audit PDF for ${caseItem.caseId}...`);

    try {
      const res = exportExecutiveReportPdf({
        briefId: caseItem.caseId || caseItem.proposalId || `INSIGHT-${caseItem.customerId}`,
        proposalId: caseItem.proposalId || caseItem.caseId,
        title: caseItem.customerName || `Intervention Audit for ${caseItem.customerId}`,
        leadAnalystName: caseItem.resolvedBy?.includes("Rachana") ? "Rachana P" : (caseItem.resolvedBy || "Rachana P"),
        sector: normSector,
        adminName,
        executiveSummary: {
          totalReviewed: caseItem.cohortSize || 1,
          capitalPreserved: caseItem.preservedValue || "₹22,800",
          netApprovalRate: "100%",
          operationalSpend: `₹${(caseItem.remedyCost || 350).toLocaleString("en-IN")}`,
        },
        systemicDefectAlert: {
          flaggedNode: caseItem.sectorHub || "PEENYA-FIBER-OLT-04",
          description: `Target SHAP root cause: ${caseItem.primaryShapTrigger || "Root Cause Attributed"}. Executed action: ${caseItem.prescriptiveAction || "Prescriptive Recourse"}.`,
        },
      });

      setActionNotice(`✓ Downloaded ${res.filename} (3-Page Executive Audit Brief with INSIGHT Iris Branding)!`);
      setTimeout(() => setActionNotice(""), 4500);
    } catch (err) {
      console.error("PDF generation error:", err);
      setActionNotice(`⚠️ PDF Export notice: ${err.message}`);
      setTimeout(() => setActionNotice(""), 4000);
    } finally {
      setExportingPdfId(null);
    }
  };

  // Filtered Mitigated Cases
  const filteredMitigatedList = useMemo(() => {
    return mitigatedList.filter((item) => {
      const matchesSearch =
        !mitigatedSearch ||
        (item.caseId && item.caseId.toLowerCase().includes(mitigatedSearch.toLowerCase())) ||
        (item.customerId && item.customerId.toLowerCase().includes(mitigatedSearch.toLowerCase())) ||
        (item.customerName && item.customerName.toLowerCase().includes(mitigatedSearch.toLowerCase())) ||
        (item.primaryShapTrigger && item.primaryShapTrigger.toLowerCase().includes(mitigatedSearch.toLowerCase()));

      const matchesFilter =
        mitigatedFilter === "ALL" ||
        item.status === mitigatedFilter ||
        item.decision === mitigatedFilter;

      return matchesSearch && matchesFilter;
    });
  }, [mitigatedList, mitigatedSearch, mitigatedFilter]);

  // Aggregate preserved capital
  const totalCapitalPreservedNumber = useMemo(() => {
    return mitigatedList.reduce((sum, item) => {
      if (item.preservedValueNumber) return sum + item.preservedValueNumber;
      if (typeof item.preservedValue === "string") {
        if (item.preservedValue.includes("Lakh")) {
          const num = parseFloat(item.preservedValue.replace(/[^\d.]/g, ""));
          return sum + (num ? num * 100000 : 0);
        }
        const num = parseFloat(item.preservedValue.replace(/[^\d.]/g, ""));
        return sum + (num || 0);
      }
      return sum;
    }, 0);
  }, [mitigatedList]);

  const formattedPreservedCapital = totalCapitalPreservedNumber >= 10000000
    ? `₹${(totalCapitalPreservedNumber / 10000000).toFixed(2)} Cr`
    : `₹${(totalCapitalPreservedNumber / 100000).toFixed(1)} Lakhs`;

  return (
    <div className="space-y-6">
      {/* 1. Domain Header & Lock Indicator */}
      <div
        className={`rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border ${theme.borderAccent} p-6 shadow-2xl relative overflow-hidden backdrop-blur-md`}
      >
        <div
          className="absolute -top-10 -right-10 w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ backgroundColor: theme.primary }}
        ></div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold uppercase border ${theme.badge}`}>
                {theme.shortName} Domain Command
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                Sector Workspace
              </span>
            </div>

            <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
              {metrics.adminName}
              <span className="text-slate-400 font-normal text-lg">| {metrics.title}</span>
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Governing sector cohort models, team throughput velocity, feature attribution drift, and analyst credential verifications.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-mono text-slate-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: theme.primary }}></span>
              <span>Model Status: Active V2.4-XGBoost</span>
            </div>
          </div>
        </div>
      </div>

      {actionNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center justify-between gap-2 shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{actionNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionNotice("")}
            className="text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* UNIFIED 3-TAB OPERATIONAL GOVERNANCE NAVIGATION */}
      <GovernanceTabNav
        activeTab={activeGovernanceTab}
        setActiveTab={setActiveGovernanceTab}
        counts={{
          active: 3,
          remanded: remandedList.length,
          mitigated: mitigatedList.length,
        }}
        sector={normSector}
      />

      {/* ============================================================ */}
      {/* TAB 1: ACTIVE INTERVENTION QUEUE */}
      {/* ============================================================ */}
      {activeGovernanceTab === "active" && (
        <div className="space-y-6">
          {/* 2. Sector Operational KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Industry Churn Velocity */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 backdrop-blur-md">
              <div className="flex items-center justify-between text-slate-400 text-xs">
                <span className="font-semibold uppercase tracking-wider font-mono">Churn Velocity</span>
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <TrendingDown className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-2xl font-black text-emerald-400 font-mono tracking-tight">
                  {metrics.churnVelocity}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">Declining subscriber attrition</div>
              </div>
            </div>

            {/* Net Capital Retained */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 backdrop-blur-md">
              <div className="flex items-center justify-between text-slate-400 text-xs">
                <span className="font-semibold uppercase tracking-wider font-mono">Net Capital Retained</span>
                <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  <IndianRupee className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-2xl font-black text-white font-mono tracking-tight">
                  {metrics.netCapitalRetained}
                </div>
                <div className="text-[11px] text-cyan-400 font-semibold mt-1">Saved via prescriptive actions</div>
              </div>
            </div>

            {/* Team Queue Throughput */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 backdrop-blur-md">
              <div className="flex items-center justify-between text-slate-400 text-xs">
                <span className="font-semibold uppercase tracking-wider font-mono">Queue Throughput</span>
                <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  <Activity className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-2xl font-black text-white font-mono tracking-tight">
                  {metrics.throughput.pct}
                </div>
                <div className="text-[11px] text-slate-400 font-mono mt-1">
                  {metrics.throughput.reviewed} of {metrics.throughput.total} cases investigated
                </div>
              </div>
            </div>

            {/* Covariate Model Drift Index */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 backdrop-blur-md">
              <div className="flex items-center justify-between text-slate-400 text-xs">
                <span className="font-semibold uppercase tracking-wider font-mono">Covariate Model Drift</span>
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-2xl font-black text-white font-mono tracking-tight">
                  {metrics.psiDrift}
                </div>
                <div className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1 mt-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Zero retraining required</span>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Global SHAP Cohort Feature Importance Bar Chart */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800/80 gap-2 mb-4">
              <div>
                <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <BarChart2 className="w-4 h-4" style={{ color: theme.primary }} />
                  Top 10 Global SHAP Cohort Churn Drivers ({theme.shortName})
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Mean absolute SHAP value impact | Red denotes Churn Push, Green denotes Loyalty Buffer
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-rose-500"></span> Churn Driver
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-emerald-500"></span> Retention Buffer
                </span>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={shapDrivers}
                  margin={{ top: 5, right: 30, left: 140, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                  <XAxis
                    type="number"
                    stroke="#475569"
                    tick={{ fill: "#94A3B8", fontSize: 11, fontFamily: "monospace" }}
                    domain={[0, 0.5]}
                  />
                  <YAxis
                    type="category"
                    dataKey="feature"
                    stroke="#475569"
                    tick={{ fill: "#E2E8F0", fontSize: 11, fontFamily: "monospace" }}
                    tickLine={false}
                    width={130}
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
                    formatter={(val, name, item) => [
                      `${val.toFixed(3)} SHAP (${item.payload.direction === "push" ? "Increases Churn" : "Buffers Retention"})`,
                      "Impact",
                    ]}
                  />
                  <Bar dataKey="importance" radius={[0, 6, 6, 0]}>
                    {shapDrivers.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.direction === "push" ? "#f43f5e" : "#10b981"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Level 3: Verified Proposals & Production CRM Authorization */}
          <AdminProposalReview sector={normSector} adminUser={adminUser} />

          {/* 4. Domain Team Roster */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-4">
              <div>
                <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <Users className="w-4 h-4" style={{ color: theme.primary }} />
                  Domain Analyst Team Roster ({domainAnalysts.length} Assigned)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Investigative analysts actively managing subscriber queues in {theme.shortName}
                </p>
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono border ${theme.badge}`}>
                100% Verified
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/80 text-slate-300 font-mono uppercase text-[11px] tracking-wider">
                    <th className="py-2.5 px-3">Analyst Name</th>
                    <th className="py-2.5 px-3 text-center">Cases Solved</th>
                    <th className="py-2.5 px-3 text-center">Alignment Score</th>
                    <th className="py-2.5 px-3 text-right">Tier Classification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-200">
                  {domainAnalysts.map((analyst, idx) => {
                    const isLead = (analyst.name || "").startsWith("Rachana");
                    return (
                      <tr
                        key={idx}
                        className={`hover:bg-slate-800/20 transition-colors ${
                          isLead ? "bg-cyan-500/5 font-semibold" : ""
                        }`}
                      >
                        <td className="py-3 px-3">
                          <button
                            type="button"
                            onClick={() => setSelectedPersonnel(analyst)}
                            className="text-left flex items-center gap-2 group cursor-pointer hover:translate-x-0.5 transition-transform"
                            title="Click to view analyst career profile and impact metrics"
                          >
                            <UserAvatar
                              name={analyst.name}
                              role={analyst.role}
                              sector={analyst.assignedIndustry || normSector}
                              size="sm"
                            />
                            <div>
                              <div className="text-white group-hover:text-cyan-400 font-medium transition-colors flex items-center gap-1.5 underline-offset-2 group-hover:underline">
                                <span>{analyst.name}</span>
                                {isLead && (
                                  <span className="px-1.5 py-0.2 rounded text-[8px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono font-bold">
                                    LEAD STRATEGIST
                                  </span>
                                )}
                                <ExternalLink className="w-2.5 h-2.5 text-slate-400 group-hover:text-cyan-400 opacity-70 group-hover:opacity-100 transition-opacity" />
                              </div>
                              <div className="text-[10px] text-slate-400 group-hover:text-slate-300 transition-colors">
                                {analyst.email}
                              </div>
                            </div>
                          </button>
                        </td>
                        <td className="py-3 px-3 text-center text-slate-300 font-bold">
                          {isLead ? "142" : `${35 + (idx * 7) % 30}`}
                        </td>
                        <td className="py-3 px-3 text-center text-emerald-400 font-bold">
                          {isLead ? "96.4%" : `${(91 + (idx * 1.2) % 6).toFixed(1)}%`}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <span className="text-[10px] text-slate-300 px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
                            {isLead ? "Lead Strategist" : "Senior Retention Analyst"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 2: REMANDED AUDIT DOCKET */}
      {/* ============================================================ */}
      {activeGovernanceTab === "remanded" && (
        <div className="space-y-6">
          {/* Header Banner & Stats */}
          <div className="bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-950 border border-amber-500/30 rounded-2xl p-6 shadow-xl backdrop-blur-md">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
                    <RotateCcw className="w-3 h-3 text-amber-400" />
                    Supervisor Re-Evaluation Desk
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    Real-time Turnaround Tracking
                  </span>
                </div>
                <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                  Remanded Audit Docket ({remandedList.length} Active Remands)
                </h2>
                <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
                  Cohort proposals and high-impact interventions returned by Industry Admin <strong className="text-amber-300">{metrics.adminName}</strong> to Lead Retention Strategist <strong className="text-white">Rachana P</strong> for parameter re-tuning, margin compliance, or What-If re-simulation.
                </p>
              </div>

              {/* Status summary badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="text-[10px] uppercase text-slate-400">Total Remanded</div>
                  <div className="text-lg font-black text-amber-400 mt-0.5">{remandedList.length} Cases</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="text-[10px] uppercase text-slate-400">Lead Assignee</div>
                  <div className="text-lg font-black text-white mt-0.5">Rachana P</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="text-[10px] uppercase text-slate-400">Avg Turnaround</div>
                  <div className="text-lg font-black text-cyan-400 mt-0.5">2.8 Hours</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="text-[10px] uppercase text-slate-400">Status</div>
                  <div className="text-xs font-bold text-emerald-400 mt-1 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    Under Re-Sim
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* List of Remanded Proposals */}
          {remandedList.length === 0 ? (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-12 text-center backdrop-blur-md">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-white font-mono">Zero Pending Remands</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto font-sans">
                All proposals submitted by Rachana P have been approved or authorized for Production CRM Dispatch. No cases currently require supervisor remand.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5">
              {remandedList.map((item) => {
                const elapsedStr = getRelativeTime(item.remandedAt);
                return (
                  <div
                    key={item.caseId}
                    className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-4 hover:border-amber-500/50 transition-colors"
                  >
                    {/* Header bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
                      <div className="flex items-center gap-3">
                        <span className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-mono font-bold">
                          {item.caseId}
                        </span>
                        <div>
                          <h3 className="text-sm font-bold text-white flex items-center gap-2">
                            {item.title || item.customerName || `Remanded Cohort: ${item.customerId}`}
                          </h3>
                          <div className="text-[11px] text-slate-400 font-mono mt-0.5 flex items-center gap-2">
                            <span>Hub: <strong className="text-slate-300">{item.sectorHub || "Regional Node"}</strong></span>
                            <span>•</span>
                            <span>Accounts: <strong className="text-slate-300">{item.cohortSize || 1}</strong></span>
                            <span>•</span>
                            <span>Capital at Risk: <strong className="text-rose-400">{item.capitalAtRisk || "₹8.4 Lakhs"}</strong></span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Live state beacon */}
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/40">
                          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
                          <span>Under Re-Simulation</span>
                        </div>

                        {/* Remand elapsed time */}
                        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono text-slate-400 bg-slate-950 border border-slate-800">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>Remanded {elapsedStr}</span>
                        </div>
                      </div>
                    </div>

                    {/* Remand Critique & Guidance Callout */}
                    <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-bold font-mono text-amber-300">
                          <AlertOctagon className="w-4 h-4 text-amber-400" />
                          <span>Industry Admin Directive ({item.remandCategory || "Margin / Budget Breach"})</span>
                        </div>
                        <span className="text-[10px] font-mono text-amber-400/80">
                          Remanded by {item.remandedBy || metrics.adminName}
                        </span>
                      </div>
                      <p className="font-sans leading-relaxed text-amber-100 pl-6">
                        "{item.remandNotes}"
                      </p>
                      {item.suggestedMaxIncentive && (
                        <div className="pl-6 pt-1 flex items-center gap-3 text-[11px] font-mono">
                          <span className="text-slate-300">Previous Incentive: <strong className="text-rose-400 line-through">₹{item.previousIncentive}</strong></span>
                          <span className="text-amber-300">Mandated Parameter Cap: <strong className="text-emerald-400 font-bold">≤ ₹{item.suggestedMaxIncentive}</strong></span>
                          <span className="text-slate-300">Target Feature: <code className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-300">{item.targetFeature || "MonthlyCharges"}</code></span>
                        </div>
                      )}
                    </div>

                    {/* Assignee & Action Row */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-1 gap-3">
                      <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                        <span>Assigned Strategist:</span>
                        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-white font-semibold">
                          <UserAvatar name="Rachana P" role="INDUSTRY_ANALYST" sector={normSector} size="xs" />
                          <span>Rachana P (Lead Retention Strategist)</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Audit Log modal toggle */}
                        <button
                          type="button"
                          onClick={() => setSelectedAuditCase(item)}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono flex items-center gap-1.5 transition-colors border border-slate-700"
                        >
                          <FileText className="w-3.5 h-3.5 text-slate-400" />
                          <span>View Audit Trace</span>
                        </button>

                        {/* Retract remand button */}
                        <button
                          type="button"
                          onClick={() => handleRetractRemand(item)}
                          className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 transition-all shadow-lg shadow-emerald-950/40"
                          title="Revoke remand and directly approve proposal for production CRM dispatch"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Retract Remand & Authorize Dispatch</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 3: MITIGATED CASE ARCHIVE */}
      {/* ============================================================ */}
      {activeGovernanceTab === "mitigated" && (
        <div className="space-y-6">
          {/* Header Banner & Executive KPI Strip */}
          <div className="bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-950 border border-emerald-500/30 rounded-2xl p-6 shadow-xl backdrop-blur-md">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    Historical Recourse Ledger
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    Immutable Compliance Record
                  </span>
                </div>
                <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                  Mitigated Case Archive ({mitigatedList.length} Closed Interventions)
                </h2>
                <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
                  Closed audit trail of successfully retained subscribers, resolved telemetry hazards, and signed-off macro strategies. Each signed record is verifiable and can be exported as an official INSIGHT Executive PDF Audit Brief.
                </p>
              </div>

              {/* KPI Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="text-[10px] uppercase text-slate-400">Capital Preserved</div>
                  <div className="text-lg font-black text-emerald-400 mt-0.5">{formattedPreservedCapital}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="text-[10px] uppercase text-slate-400">Policies Executed</div>
                  <div className="text-lg font-black text-white mt-0.5">{mitigatedList.length}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="text-[10px] uppercase text-slate-400">Avg Risk Delta</div>
                  <div className="text-lg font-black text-cyan-400 mt-0.5">-54.2%</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="text-[10px] uppercase text-slate-400">Authority</div>
                  <div className="text-xs font-bold text-slate-200 mt-1 truncate" title={metrics.adminName}>
                    {metrics.adminName}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Search, Filter & Export Header */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={mitigatedSearch}
                onChange={(e) => setMitigatedSearch(e.target.value)}
                placeholder="Search by Case ID, Subscriber, or SHAP trigger..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400">Filter:</span>
              <div className="flex items-center p-1 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono">
                {["ALL", CASE_STATUS.EXECUTED_IN_PRODUCTION, CASE_STATUS.MITIGATED_RESOLVED].map((filterKey) => (
                  <button
                    key={filterKey}
                    type="button"
                    onClick={() => setMitigatedFilter(filterKey)}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      mitigatedFilter === filterKey
                        ? "bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {filterKey === "ALL" ? "All Records" : filterKey === CASE_STATUS.EXECUTED_IN_PRODUCTION ? "Production Executed" : "Tactical Approved"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Historical Ledger Table */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl backdrop-blur-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/80 text-slate-300 font-mono uppercase text-[11px] tracking-wider">
                    <th className="py-3 px-4">Case Ref</th>
                    <th className="py-3 px-4">Subscriber / Cohort</th>
                    <th className="py-3 px-4">Primary SHAP Trigger</th>
                    <th className="py-3 px-4">Prescriptive Action</th>
                    <th className="py-3 px-4 text-right">Preserved Value</th>
                    <th className="py-3 px-4">Authorized By</th>
                    <th className="py-3 px-4">Closed Timestamp</th>
                    <th className="py-3 px-4 text-center">Executive PDF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-200">
                  {filteredMitigatedList.map((caseItem) => {
                    const isProductionMacro = caseItem.status === CASE_STATUS.EXECUTED_IN_PRODUCTION;
                    const isExporting = exportingPdfId === caseItem.caseId;

                    return (
                      <tr
                        key={caseItem.caseId}
                        className="hover:bg-slate-800/30 transition-colors"
                      >
                        {/* Case Ref */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                              isProductionMacro
                                ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                                : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                            }`}>
                              {caseItem.caseId}
                            </span>
                          </div>
                        </td>

                        {/* Subscriber / Cohort */}
                        <td className="py-3.5 px-4 font-semibold text-white">
                          <div>
                            <div>{caseItem.customerName || caseItem.customerId}</div>
                            {caseItem.customerId && caseItem.customerId !== caseItem.customerName && (
                              <div className="text-[10px] text-slate-400 font-normal">
                                ID: {caseItem.customerId}
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Primary SHAP Trigger */}
                        <td className="py-3.5 px-4 text-rose-300">
                          <div className="max-w-xs truncate" title={caseItem.primaryShapTrigger}>
                            {caseItem.primaryShapTrigger || "Root Cause Mitigated"}
                          </div>
                        </td>

                        {/* Prescriptive Action Taken */}
                        <td className="py-3.5 px-4 text-slate-300">
                          <div className="max-w-xs truncate" title={caseItem.prescriptiveAction}>
                            {caseItem.prescriptiveAction || "Tariff Adjustment & Outreach"}
                          </div>
                        </td>

                        {/* Preserved Capital */}
                        <td className="py-3.5 px-4 text-right font-black text-emerald-400 font-mono">
                          {caseItem.preservedValue || "₹22,800"}
                        </td>

                        {/* Authorized By */}
                        <td className="py-3.5 px-4 text-slate-300">
                          <div className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="truncate max-w-[130px]" title={caseItem.resolvedBy}>
                              {caseItem.resolvedBy || "Rachana P"}
                            </span>
                          </div>
                        </td>

                        {/* Closed Timestamp */}
                        <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                          {caseItem.closedAt ? getRelativeTime(caseItem.closedAt) : "Archived"}
                        </td>

                        {/* Action: Export Executive PDF */}
                        <td className="py-3.5 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleExportCasePdf(caseItem)}
                            disabled={isExporting}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-700 hover:border-slate-600 text-xs font-mono transition-all disabled:opacity-50 cursor-pointer shadow-md"
                            title="Export formal multi-page Executive PDF brief with INSIGHT Iris Branding"
                          >
                            <Download className={`w-3.5 h-3.5 text-cyan-400 ${isExporting ? "animate-bounce" : ""}`} />
                            <span>{isExporting ? "Generating..." : "Export PDF"}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredMitigatedList.length === 0 && (
                <div className="p-8 text-center text-slate-400 font-mono text-xs">
                  No archived cases match your filter query.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Interactive Personnel Profile Modal / Drawer */}
      {selectedPersonnel && (
        <PersonnelProfileModal
          person={selectedPersonnel}
          onClose={() => setSelectedPersonnel(null)}
        />
      )}

      {/* Audit Log / Telemetry Trace Modal */}
      {selectedAuditCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl p-6 shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-white font-mono">
                  Governance Audit Trail: {selectedAuditCase.caseId}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAuditCase(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs font-mono">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="text-slate-400 uppercase text-[10px]">Lifecycle Overview</div>
                <div className="text-white font-bold">{selectedAuditCase.title || selectedAuditCase.customerName}</div>
                <div className="text-slate-400">Sector Hub: {selectedAuditCase.sectorHub || "Peenya Industrial Area OLT-04"}</div>
                <div className="text-slate-400">Lead Strategist: {selectedAuditCase.analystAssigned || "Rachana P"}</div>
              </div>

              {/* Event Timeline */}
              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 mt-1 shrink-0"></div>
                  <div>
                    <div className="text-slate-200 font-bold">1. Telemetry Ingest & Churn Spike Detected</div>
                    <div className="text-slate-400 text-[11px]">Hazard cluster flagged by Real-time XGBoost + SHAP pipeline.</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-purple-400 mt-1 shrink-0"></div>
                  <div>
                    <div className="text-slate-200 font-bold">2. What-If Counterfactual Formulation</div>
                    <div className="text-slate-400 text-[11px]">Lead Strategist Rachana P tuned simulation and submitted to Admin Desk.</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400 mt-1 shrink-0"></div>
                  <div>
                    <div className="text-amber-300 font-bold">3. Admin Remand for Parameter Calibration</div>
                    <div className="text-amber-200 text-[11px]">"{selectedAuditCase.remandNotes}"</div>
                    <div className="text-slate-400 text-[10px] mt-0.5">Remanded by {selectedAuditCase.remandedBy || metrics.adminName}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 mt-1 shrink-0"></div>
                  <div>
                    <div className="text-emerald-300 font-bold">4. Current Operational State: Remanded Audit Docket</div>
                    <div className="text-slate-400 text-[11px]">Awaiting Rachana P's updated simulation with margin compliance.</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedAuditCase(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono transition-colors"
              >
                Close Audit View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
