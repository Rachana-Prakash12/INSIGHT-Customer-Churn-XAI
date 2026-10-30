import React, { useState, useMemo, useEffect } from "react";
import {
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Award,
  Sparkles,
  Sliders,
  Send,
  MessageSquare,
  Flag,
  ArrowRight,
  TrendingDown,
  IndianRupee,
  Search,
  Filter,
  Check,
  RefreshCw,
  Clock,
  Layers,
  User,
  FileText,
  RotateCcw,
  Archive,
  AlertOctagon,
  ChevronRight,
  ShieldCheck,
  Activity,
} from "lucide-react";
import { RiskGauge } from "../RiskGauge";
import { ShapWaterfall } from "../ShapWaterfall";
import { getSectorTheme } from "./dashboardThemes";
import LeadWhatIfSimulator from "./LeadWhatIfSimulator";
import CustomerInspector from "./CustomerInspector";
import ShiftGovernanceBriefModal from "./ShiftGovernanceBriefModal";
import GovernanceTabNav from "./GovernanceTabNav";
import { useRealtimeCustomerStream } from "../../hooks/useRealtimeCustomerStream";
import { ErrorBoundary } from "../common/ErrorBoundary";
import { normalizeCustomer } from "../../utils/normalizeCustomer";
import { CASE_STATUS, SECTOR_GOVERNANCE_SEEDS } from "../../data/caseStateTypes";
import { db } from "../../firebase";
import { doc, setDoc } from "firebase/firestore";

// Fallback seed customer if stream is loading or empty
const fallbackCustomer = {
  id: "TEL-7590",
  customerId: "TEL-7590",
  name: "Siddharth Verma",
  customerName: "Siddharth Verma",
  tenure: "9 Months",
  plan: "Fiber Optic Triple-Play",
  monthlyCharges: 2450,
  predictedRisk: 86.4,
  baseRisk: 24.2,
  riskTier: "CRITICAL",
  shapFeatures: [
    { feature: "TechSupport == No", value: "No Support Tier", impact: 0.34, direction: "risk", description: "Absence of dedicated technical support channel" },
    { feature: "Contract == Month-to-month", value: "Rolling 30-Day", impact: 0.28, direction: "risk", description: "Zero contractual friction allowing competitor porting" }
  ],
  aiPrescription: {
    title: "Contracted Tariff Shield & VIP Tech Priority",
    diagnosis: "High price sensitivity aggravated by 4 unresolved fiber latency tickets.",
    remedy: "Authorize 12-Month contract migration with recurring ₹350 monthly rebate.",
    expectedPostRisk: 18.2,
    financialLtvSaved: "₹25,200 / year"
  }
};

export default function AnalystConsole({ sector = "telecom", user }) {
  const rawSector = (sector || user?.assignedIndustry || "telecom").toLowerCase();
  const normSector = (rawSector === "bank" ? "banking" : rawSector) || "telecom";
  const theme = getSectorTheme(normSector);

  const assignedSector = user?.assignedIndustry || normSector;
  // Automated background stream (cycles every 10-15 seconds automatically)
  const { queue } = useRealtimeCustomerStream(assignedSector);

  // 3-Tab Operational Lifecycle Navigation
  const [activeGovernanceTab, setActiveGovernanceTab] = useState("active"); // "active" | "remanded" | "mitigated"

  // Active Intervention Queue internal switch: Tier 1 vs Tier 2
  const [activeConsoleTab, setActiveConsoleTab] = useState("queue"); // "queue" | "simulator"

  // Selected Customer for Tier 1 inspection - guaranteed non-null fallback
  const [selectedCustomer, setSelectedCustomer] = useState(
    () => (queue && queue.length > 0 ? queue[0] : fallbackCustomer)
  );

  useEffect(() => {
    if (queue && queue.length > 0 && (!selectedCustomer || selectedCustomer.id === "TEL-7590")) {
      setSelectedCustomer(queue[0]);
    }
  }, [queue]);

  const [riskFilter, setRiskFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [dispatchedNotice, setDispatchedNotice] = useState("");
  const [actionFeedback, setActionFeedback] = useState(null);
  const [dispatchedIds, setDispatchedIds] = useState(new Set());
  const [isBriefModalOpen, setIsBriefModalOpen] = useState(false);
  const [resolvedCustomerIds, setResolvedCustomerIds] = useState(() => new Set());

  // Remanded cases state
  const [remandedCases, setRemandedCases] = useState(() => {
    try {
      const stored = localStorage.getItem("insight_remanded_cases");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return SECTOR_GOVERNANCE_SEEDS[normSector]?.remanded || SECTOR_GOVERNANCE_SEEDS.telecom.remanded;
  });

  // Active recalibrating case in Remanded Docket
  const [recalibratingCaseId, setRecalibratingCaseId] = useState(null);
  const [revisedIncentive, setRevisedIncentive] = useState(350);
  const [revisedJustification, setRevisedJustification] = useState("");
  const [revisedCoverage, setRevisedCoverage] = useState(75);

  // Mitigated cases state (historical archive)
  const [mitigatedCases, setMitigatedCases] = useState(() => {
    try {
      const stored = localStorage.getItem("insight_resolved_cases");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return SECTOR_GOVERNANCE_SEEDS[normSector]?.mitigated || SECTOR_GOVERNANCE_SEEDS.telecom.mitigated;
  });

  const [archiveSearch, setArchiveSearch] = useState("");
  const [archiveFilter, setArchiveFilter] = useState("ALL");

  const analystName = user?.name || "Rachana P";
  const isLead = (analystName || "").startsWith("Rachana");

  // Listen for newly resolved cases in real time (Zero lag local queue removal)
  useEffect(() => {
    const handleCaseResolved = (e) => {
      const newAction = e.detail;
      if (!newAction) return;
      const resolvedId = newAction.customerId || newAction.id || newAction.caseId;

      setResolvedCustomerIds((prev) => new Set([...prev, resolvedId]));

      setMitigatedCases((prev) => {
        const updated = [newAction, ...prev.filter((c) => (c.customerId || c.id || c.caseId) !== resolvedId)];
        return updated;
      });

      // Advance selection to next pending customer with zero lag
      setSelectedCustomer((current) => {
        if (!current || (current.id !== resolvedId && current.customerId !== resolvedId)) {
          return current;
        }
        const remaining = (queue || []).filter(
          (c) => (c.id || c.customerId) !== resolvedId && !resolvedCustomerIds.has(c.id || c.customerId)
        );
        return remaining.length > 0 ? remaining[0] : null;
      });

      setDispatchedNotice(`✓ Ticket ${newAction.customerName || resolvedId} resolved & moved to Mitigated Case Archive.`);
    };

    const handleCaseRemanded = (e) => {
      const remandedCase = e.detail;
      if (!remandedCase) return;
      setRemandedCases((prev) => [
        remandedCase,
        ...prev.filter((c) => (c.caseId || c.proposalId || c.id) !== (remandedCase.caseId || remandedCase.proposalId || remandedCase.id)),
      ]);
      setDispatchedNotice(`⚠️ Case ${remandedCase.caseId || remandedCase.proposalId} remanded by Industry Admin. Added to Remanded Docket.`);
    };

    window.addEventListener("insight_case_resolved", handleCaseResolved);
    window.addEventListener("insight_case_remanded", handleCaseRemanded);

    return () => {
      window.removeEventListener("insight_case_resolved", handleCaseResolved);
      window.removeEventListener("insight_case_remanded", handleCaseRemanded);
    };
  }, [queue, resolvedCustomerIds]);

  // Sync selectedCustomer on queue change
  useEffect(() => {
    if (queue && queue.length > 0) {
      const available = queue.filter((c) => !resolvedCustomerIds.has(c.id || c.customerId));
      if (!selectedCustomer && available.length > 0) {
        setSelectedCustomer(available[0]);
      } else if (selectedCustomer) {
        const match = available.find((c) => (c.id || c.customerId) === (selectedCustomer.id || selectedCustomer.customerId));
        if (match && match !== selectedCustomer) {
          setSelectedCustomer(match);
        } else if (!match && available.length > 0) {
          setSelectedCustomer(available[0]);
        }
      }
    }
  }, [queue, selectedCustomer, resolvedCustomerIds]);

  // Handle active sector change
  useEffect(() => {
    if (queue && queue.length > 0) {
      const available = queue.filter((c) => !resolvedCustomerIds.has(c.id || c.customerId));
      setSelectedCustomer(available.length > 0 ? available[0] : fallbackCustomer);
    } else {
      setSelectedCustomer(fallbackCustomer);
    }
    setRemandedCases(SECTOR_GOVERNANCE_SEEDS[normSector]?.remanded || []);
    setMitigatedCases(SECTOR_GOVERNANCE_SEEDS[normSector]?.mitigated || []);
  }, [assignedSector, normSector]);

  // Filter Active Queue
  const filteredQueue = useMemo(() => {
    return (queue || [])
      .filter((c) => !resolvedCustomerIds.has(c.id || c.customerId))
      .filter((c) => {
        const cTier = c.riskTier || c.tier || "CRITICAL";
        const matchesFilter = riskFilter === "ALL" || cTier === riskFilter;
        const cName = c.customerName || c.name || "";
        const cId = c.customerId || c.id || "";
        const matchesSearch =
          cName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          cId.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
      });
  }, [queue, riskFilter, searchQuery, resolvedCustomerIds]);

  const handleSelectCustomer = (customer) => {
    const safeCustomer = normalizeCustomer(customer);
    setSelectedCustomer(safeCustomer);
  };

  // Action: Load Remanded Proposal into Simulator or Recalibration Panel
  const handleLoadForRecalibration = (remCase) => {
    setRecalibratingCaseId(remCase.caseId || remCase.proposalId);
    setRevisedIncentive(remCase.suggestedMaxIncentive || 350);
    setRevisedCoverage(75);
    setRevisedJustification(
      `Recalibrated per ${remCase.remandedBy || "Admin"} directives: Lowered incentive to ₹${remCase.suggestedMaxIncentive || 350} and narrowed cohort scope to maintain positive payback threshold.`
    );
  };

  // Action: Re-Transmit Revised Proposal to Admin
  const handleReTransmitToAdmin = (remCase) => {
    const targetId = remCase.caseId || remCase.proposalId;
    const revisedProposal = {
      ...remCase,
      status: "PENDING_ADMIN_REVIEW",
      simulatedIncentive: revisedIncentive,
      simulatedCoverage: revisedCoverage,
      analystRemarks: revisedJustification.trim(),
      reSubmittedAt: new Date().toISOString(),
      reSubmittedBy: analystName,
      previousIncentive: remCase.previousIncentive || remCase.simulatedIncentive,
    };

    // Remove from remandedCases
    setRemandedCases((prev) => prev.filter((c) => (c.caseId || c.proposalId) !== targetId));
    setRecalibratingCaseId(null);

    // Save locally
    try {
      const storedRem = localStorage.getItem("insight_remanded_cases") || "[]";
      const remList = JSON.parse(storedRem).filter((c) => (c.caseId || c.proposalId) !== targetId);
      localStorage.setItem("insight_remanded_cases", JSON.stringify(remList));

      const storedProps = localStorage.getItem("insight_proposals") || "[]";
      const propsList = JSON.parse(storedProps);
      const idx = propsList.findIndex((p) => (p.caseId || p.proposalId || p.id) === targetId);
      if (idx !== -1) propsList[idx] = revisedProposal;
      else propsList.unshift(revisedProposal);
      localStorage.setItem("insight_proposals", JSON.stringify(propsList));
    } catch (e) {}

    setDispatchedNotice(`✓ RE-TRANSMITTED: Revised proposal ${targetId} submitted to Industry Admin Console for review.`);

    window.dispatchEvent(new CustomEvent("insight_proposal_updated", { detail: revisedProposal }));

    // Non-blocking Firestore write
    try {
      const propRef = doc(db, "proposals", targetId);
      setDoc(propRef, revisedProposal, { merge: true }).catch(() => {});
    } catch (e) {}

    setTimeout(() => setDispatchedNotice(""), 4500);
  };

  // Filter Mitigated Archive
  const filteredArchive = useMemo(() => {
    return (mitigatedCases || []).filter((item) => {
      const matchesDecision = archiveFilter === "ALL" || (item.decision || item.status) === archiveFilter;
      const cName = item.customerName || item.name || "";
      const cId = item.customerId || item.caseId || item.id || "";
      const matchesSearch =
        cName.toLowerCase().includes(archiveSearch.toLowerCase()) ||
        cId.toLowerCase().includes(archiveSearch.toLowerCase());
      return matchesDecision && matchesSearch;
    });
  }, [mitigatedCases, archiveFilter, archiveSearch]);

  return (
    <div className="space-y-6">
      {/* 1. Reusable 3-Tab Operational Lifecycle Navigation Header */}
      <GovernanceTabNav
        activeTab={activeGovernanceTab}
        setActiveTab={setActiveGovernanceTab}
        counts={{
          active: filteredQueue.length,
          remanded: remandedCases.length,
          mitigated: mitigatedCases.length,
        }}
        sector={normSector}
        subtitle={`Operator: ${analystName} • Domain: ${normSector.toUpperCase()}`}
      />

      {(dispatchedNotice || actionFeedback) && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center justify-between gap-2 shadow-lg animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{actionFeedback ? (actionFeedback.message || String(actionFeedback)) : dispatchedNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setDispatchedNotice("");
              setActionFeedback(null);
            }}
            className="text-slate-400 hover:text-white text-xs ml-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 1: ACTIVE INTERVENTION QUEUE (Tier 1 Triage & Tier 2 Cockpit)          */}
      {/* ========================================================================= */}
      {activeGovernanceTab === "active" && (
        <div className="space-y-6">
          {/* Tier 1 & Tier 2 Sub-Navigation Switch */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-2 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveConsoleTab("queue")}
                className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeConsoleTab === "queue"
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-600/30"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                }`}
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Tier 1: Tactical Recourse & Micro-Intervention</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveConsoleTab("simulator")}
                className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeConsoleTab === "simulator"
                    ? "bg-cyan-500 text-black shadow-lg shadow-cyan-500/30"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                }`}
              >
                <Sliders className="w-4 h-4" />
                <span>Tier 2: Strategic Counterfactual Simulation & Cohort Governance</span>
                {isLead && (
                  <span className="px-1.5 py-0.5 rounded text-[9px] bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 font-extrabold uppercase ml-1">
                    Lead Cockpit
                  </span>
                )}
              </button>
            </div>
          </div>

          {activeConsoleTab === "simulator" ? (
            <LeadWhatIfSimulator
              sector={normSector}
              user={user}
              onProposalForwarded={(prop) =>
                setDispatchedNotice(
                  `✓ Strategic Proposal ${prop.proposalId} successfully verified & transmitted to Industry Admin!`
                )
              }
            />
          ) : (
            <>
              {/* Operational KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 backdrop-blur-md">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
                    <span>LIVE TELEMETRY QUEUE</span>
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-black text-white font-mono">
                      {filteredQueue.length} Accounts
                    </span>
                    <span className="text-[10px] text-rose-400 font-semibold">Priority 1</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">Pending investigative review</div>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 backdrop-blur-md">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
                    <span>RETENTION SUCCESS RATE</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-black text-emerald-400 font-mono">89.4%</span>
                    <span className="text-[10px] text-emerald-400 font-semibold">+4.2%</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">Mitigated subscriber outcomes</div>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 backdrop-blur-md">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
                    <span>VALUE PRESERVED</span>
                    <IndianRupee className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-black text-white font-mono">₹18.4 Lakhs</span>
                  </div>
                  <div className="text-[11px] text-cyan-400 font-semibold mt-1">Direct subscriber CLV saved</div>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 backdrop-blur-md">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
                    <span>OPERATIONAL TIER</span>
                    <Award className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="mt-2">
                    <div className="text-sm font-bold text-white flex items-center gap-1.5 truncate">
                      <span>{isLead ? "Lead Strategist" : "Senior Analyst"}</span>
                      <span className="px-1.5 py-0.2 rounded text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        #1 {theme.shortName}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1 font-mono">{analystName} • 96.4% Alignment</div>
                  </div>
                </div>
              </div>

              {/* Master / Detail Cockpit */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: Priority Customer Queue */}
                <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-md space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
                    <div>
                      <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4" style={{ color: theme.primary }} />
                        Priority Inspection Queue
                      </h2>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Live stream ranked by XAI Attrition Probability
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      Live Ingestion
                    </div>
                  </div>

                  {/* Search & Tier Filters */}
                  <div className="space-y-2.5">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search Customer ID or Name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 font-mono"
                      />
                    </div>

                    <div className="flex items-center gap-1.5 text-[10px] font-mono">
                      {["ALL", "CRITICAL", "HIGH", "MODERATE", "MEDIUM"].map((t) => (
                        <button
                          key={t}
                          onClick={() => setRiskFilter(t)}
                          className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
                            riskFilter === t
                              ? "bg-slate-800 text-white font-bold border border-slate-700"
                              : "text-slate-400 hover:text-white"
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Customer Cards List */}
                  <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
                    {filteredQueue.length === 0 ? (
                      <div className="p-8 text-center text-slate-400 font-mono text-xs">
                        All incoming cases currently addressed.
                      </div>
                    ) : (
                      filteredQueue.map((item) => {
                        const cId = item.id || item.customerId;
                        const cName = item.customerName || item.name || "Subscriber";
                        const isSelected = selectedCustomer?.id === cId || selectedCustomer?.customerId === cId;
                        const itemTier = item.riskTier || item.tier || "CRITICAL";
                        const isCritical = itemTier === "CRITICAL";
                        const itemRisk = Number(item.predictedRisk ?? 75);
                        const itemCharge = item.monthlyCharges
                          ? `₹${Number(item.monthlyCharges).toLocaleString("en-IN")}`
                          : item.balance
                          ? `₹${(Number(item.balance) / 100000).toFixed(1)}L`
                          : item.monthlyCharge || "Active";
                        const itemDriver = item.shapFeatures?.[0]?.feature || item.topDriver || "TreeSHAP Driver";

                        return (
                          <div
                            key={cId}
                            onClick={() => handleSelectCustomer(item)}
                            className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all duration-200 transform animate-in fade-in slide-in-from-top-1 ${
                              isSelected
                                ? "bg-slate-800/80 border-cyan-500/50 shadow-[0_0_15px_rgba(2,132,199,0.18)] ring-1 ring-cyan-500/40"
                                : "bg-slate-900/40 border-slate-800/90 hover:bg-slate-800/40 hover:border-slate-700"
                            }`}
                          >
                            <div className="flex items-start justify-between">
                              <div>
                                <div className="font-bold text-white flex items-center gap-2">
                                  <span>{cName}</span>
                                </div>
                                <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                                  ID: {cId} • {item.tenure || "Active"}
                                </div>
                              </div>

                              <div className="text-right">
                                <span
                                  className={`inline-block font-mono font-black text-sm ${
                                    isCritical ? "text-rose-400" : "text-amber-400"
                                  }`}
                                >
                                  {itemRisk.toFixed(1)}%
                                </span>
                                <div className="text-[9px] font-mono text-slate-400 uppercase font-semibold">{itemTier}</div>
                              </div>
                            </div>

                            <div className="mt-2 text-[11px] text-slate-300 font-sans line-clamp-1">
                              {item.plan || "Enterprise Service"}
                            </div>

                            <div className="mt-1.5 pt-1.5 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono text-slate-400">
                              <span className="truncate max-w-[190px]">Driver: {itemDriver}</span>
                              <span className="text-cyan-400 font-semibold">{itemCharge}</span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Right Column: Customer Deep-Dive & XAI Inspection */}
                <div className="lg:col-span-7 space-y-6">
                  <ErrorBoundary>
                    {selectedCustomer ? (
                      <CustomerInspector
                        customer={selectedCustomer}
                        sector={normSector}
                        user={user}
                        onActionDispatched={(action) => {
                          const cName = action.customerName || selectedCustomer.customerName || selectedCustomer.name;
                          const cId = action.customerId || selectedCustomer.customerId || selectedCustomer.id;
                          setDispatchedNotice(
                            `✓ ${action.decision === "APPROVED" ? "Approved & Resolved" : "Modified & Resolved"} ticket for ${cName} (${cId})`
                          );
                          setDispatchedIds((prev) => new Set([...prev, cId]));
                        }}
                        onLaunchWhatIf={() => setActiveConsoleTab("simulator")}
                      />
                    ) : (
                      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 font-mono text-xs">
                        Select a customer from the queue to inspect XAI attributions and simulate prescriptive recourse.
                      </div>
                    )}
                  </ErrorBoundary>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: REMANDED AUDIT DOCKET (Admin-Remanded Cases & Re-Evaluation Desk)    */}
      {/* ========================================================================= */}
      {activeGovernanceTab === "remanded" && (
        <div className="space-y-5">
          <div className="p-5 rounded-2xl bg-amber-950/20 border border-amber-500/30 flex flex-col md:flex-row md:items-center justify-between gap-3 font-mono">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold uppercase">
                  Governance Re-Evaluation Desk
                </span>
                <span className="text-xs text-slate-400">
                  Supervisor Review Registry • Assigned: <strong className="text-white">{analystName}</strong>
                </span>
              </div>
              <h3 className="text-base font-bold text-white mt-1 flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-amber-400" />
                Remanded Audit Docket ({remandedCases.length} Requiring Recalibration)
              </h3>
              <p className="text-xs text-slate-300 font-sans mt-0.5">
                Proposals or critical customer cases returned by Industry Admin with specific parameter constraints.
              </p>
            </div>

            <div className="text-right">
              <span className="text-[11px] text-amber-400 font-bold block">
                Turnaround SLA: &lt; 2 Hours
              </span>
              <span className="text-[10px] text-slate-400">
                Optimizes unit margin threshold
              </span>
            </div>
          </div>

          {remandedCases.length === 0 ? (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 font-mono text-xs space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <div className="text-sm font-bold text-white">Docket Clear — Zero Remanded Cases</div>
              <p className="text-slate-400">All submitted proposals are either approved or in active review by Industry Admin.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {remandedCases.map((remCase) => {
                const caseId = remCase.caseId || remCase.proposalId;
                const isRecalibrating = recalibratingCaseId === caseId;

                return (
                  <div
                    key={caseId}
                    className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 transition-all space-y-4 shadow-xl backdrop-blur-md"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-3 border-b border-slate-800">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold uppercase">
                            REMANDED FOR REVISION
                          </span>
                          <span className="text-xs font-mono text-cyan-400 font-bold">
                            {caseId}
                          </span>
                          <span className="text-xs font-mono text-slate-400">
                            • Customer: <strong className="text-white">{remCase.customerName || remCase.customerId}</strong>
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-white mt-1">
                          {remCase.title || remCase.clusterTitle || "Systemic Cohort Recourse"}
                        </h4>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 font-mono text-[10px]">
                          Category: <strong className="text-amber-400">{remCase.remandCategory || "Margin / Budget Breach"}</strong>
                        </span>
                      </div>
                    </div>

                    {/* Admin Critique Callout Box */}
                    <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/40 space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="font-bold text-amber-400 uppercase flex items-center gap-1.5">
                          <AlertOctagon className="w-3.5 h-3.5" />
                          Industry Admin Critique & Constraints:
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Remanded by: <strong className="text-white">{remCase.remandedBy || "Industry Admin"}</strong>
                        </span>
                      </div>
                      <p className="text-xs font-sans text-slate-200 leading-relaxed italic bg-slate-950/60 p-3 rounded-lg border border-slate-800">
                        "{remCase.remandNotes || "Please recalibrate incentive to fit domain margin threshold."}"
                      </p>
                    </div>

                    {/* Parameter Constraints Strip */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                      <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                        <span className="text-[10px] text-slate-400 block uppercase">Target Feature</span>
                        <span className="text-rose-400 font-bold mt-0.5 block truncate">{remCase.targetFeature || "MonthlyCharges"}</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                        <span className="text-[10px] text-slate-400 block uppercase">Previous Incentive</span>
                        <span className="text-white font-bold mt-0.5 block">₹{remCase.previousIncentive || 500}</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-950 border border-emerald-500/30">
                        <span className="text-[10px] text-emerald-400 block uppercase font-bold">Suggested Cap</span>
                        <span className="text-emerald-300 font-black mt-0.5 block">₹{remCase.suggestedMaxIncentive || 350}</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                        <span className="text-[10px] text-slate-400 block uppercase">Cohort Scope</span>
                        <span className="text-purple-400 font-bold mt-0.5 block">{remCase.cohortSize || 42} Accounts</span>
                      </div>
                    </div>

                    {/* Interactive Recalibration Workbench */}
                    {isRecalibrating ? (
                      <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/40 space-y-4 font-mono animate-in fade-in">
                        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                          <span className="text-xs font-bold text-cyan-400 uppercase flex items-center gap-1.5">
                            <Sliders className="w-3.5 h-3.5" />
                            Recalibration Workbench (Rachana P)
                          </span>
                          <button
                            type="button"
                            onClick={() => setRecalibratingCaseId(null)}
                            className="text-[10px] text-slate-400 hover:text-white"
                          >
                            Collapse
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Revised Incentive Slider */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-xs">
                              <span className="text-slate-300">Adjusted Incentive Rebate:</span>
                              <strong className="text-emerald-400">₹{revisedIncentive} / user</strong>
                            </div>
                            <input
                              type="range"
                              min="200"
                              max="600"
                              step="25"
                              value={revisedIncentive}
                              onChange={(e) => setRevisedIncentive(Number(e.target.value))}
                              className="w-full accent-emerald-400 cursor-pointer"
                            />
                            <span className="text-[10px] text-slate-400 block">Within Admin margin ceiling (₹350 max recommended)</span>
                          </div>

                          {/* Revised Cohort Scope */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-xs">
                              <span className="text-slate-300">Cohort Coverage:</span>
                              <strong className="text-cyan-400">{revisedCoverage}%</strong>
                            </div>
                            <input
                              type="range"
                              min="50"
                              max="100"
                              step="5"
                              value={revisedCoverage}
                              onChange={(e) => setRevisedCoverage(Number(e.target.value))}
                              className="w-full accent-cyan-400 cursor-pointer"
                            />
                          </div>
                        </div>

                        {/* Updated Justification */}
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-slate-300 block">
                            Updated Analyst Justification & Risk Mitigations:
                          </label>
                          <textarea
                            rows={2}
                            value={revisedJustification}
                            onChange={(e) => setRevisedJustification(e.target.value)}
                            className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 font-mono focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                          />
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleReTransmitToAdmin(remCase)}
                            className="py-2.5 px-5 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
                          >
                            <Send className="w-3.5 h-3.5 text-black" />
                            <span>Re-Transmit Revised Proposal to Admin</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => handleLoadForRecalibration(remCase)}
                          className="py-2 px-4 rounded-xl text-xs font-mono font-bold text-amber-300 bg-amber-950/30 hover:bg-amber-950/60 border border-amber-500/40 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                        >
                          <Sliders className="w-3.5 h-3.5 text-amber-400" />
                          <span>Load into What-If Simulator for Recalibration</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: MITIGATED CASE ARCHIVE (Closed Recourse Ledger & Audit Trail)       */}
      {/* ========================================================================= */}
      {activeGovernanceTab === "mitigated" && (
        <div className="space-y-5">
          {/* Header & KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono">
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase block">Total Mitigated Cases</span>
              <div className="text-2xl font-black text-white mt-1">{mitigatedCases.length} Accounts</div>
              <span className="text-[10px] text-emerald-400 font-semibold">100% Audit Compliance</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-emerald-500/30">
              <span className="text-[10px] text-emerald-400 uppercase font-bold block">Preserved Lifetime Value</span>
              <div className="text-2xl font-black text-emerald-300 mt-1">₹6.84 Lakhs</div>
              <span className="text-[10px] text-slate-400">Total CLV retained</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase block">Average Resolution Turnaround</span>
              <div className="text-2xl font-black text-cyan-400 mt-1">18.4 mins</div>
              <span className="text-[10px] text-cyan-400 font-semibold">&lt; 45m Target SLA</span>
            </div>
          </div>

          {/* Search & Decision Filter Strip */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <Archive className="w-4 h-4 text-purple-400" />
                  Historical Recourse Ledger & Closed Audit Trail
                </h3>
                <p className="text-[11px] text-slate-400 font-sans mt-0.5">
                  Immutable records of tactical interventions approved locally and signed-off macro proposals.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search Archive by ID or Name..."
                    value={archiveSearch}
                    onChange={(e) => setArchiveSearch(e.target.value)}
                    className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 font-mono focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                  />
                </div>
              </div>
            </div>

            {/* Paginated / Clean Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/80 text-slate-300 font-mono uppercase text-[11px] tracking-wider">
                    <th className="py-2.5 px-3">Case ID</th>
                    <th className="py-2.5 px-3">Customer Name</th>
                    <th className="py-2.5 px-3">Primary SHAP Trigger</th>
                    <th className="py-2.5 px-3">Prescriptive Action Taken</th>
                    <th className="py-2.5 px-3">Preserved Value</th>
                    <th className="py-2.5 px-3">Closed At</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-200">
                  {filteredArchive.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-8 text-center text-slate-400 font-mono">
                        No closed records matching search query.
                      </td>
                    </tr>
                  ) : (
                    filteredArchive.map((item, idx) => {
                      const isExecuted = item.status === "EXECUTED_IN_PRODUCTION" || item.decision === "EXECUTED_IN_PRODUCTION";
                      const dateStr = item.closedAt || item.resolvedAt || item.dispatchedAt || new Date().toISOString();

                      return (
                        <tr key={idx} className="hover:bg-slate-800/40 transition-colors border-b border-slate-800/60 text-slate-200">
                          <td className="py-3 px-3 font-bold text-cyan-400">
                            {item.caseId || item.id || `CASE-${idx + 1}`}
                          </td>
                          <td className="py-3 px-3 text-white font-semibold">
                            {item.customerName || item.customerId}
                          </td>
                          <td className="py-3 px-3 text-slate-300 max-w-[200px] truncate" title={item.primaryShapTrigger || item.topDriver}>
                            {item.primaryShapTrigger || item.topDriver || "TreeSHAP Driver"}
                          </td>
                          <td className="py-3 px-3 text-slate-300 max-w-[240px] truncate" title={item.prescriptiveAction || item.remedyTitle}>
                            {item.prescriptiveAction || item.remedyTitle || "Prescriptive Recourse"}
                          </td>
                          <td className="py-3 px-3 text-emerald-400 font-bold">
                            {item.preservedValue || item.financialLtvSaved || "₹24,000"}
                          </td>
                          <td className="py-3 px-3 text-slate-400 text-[11px]">
                            {new Date(dateStr).toLocaleDateString("en-IN", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase border ${
                                isExecuted
                                  ? "bg-purple-500/20 text-purple-300 border-purple-500/30"
                                  : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                              }`}
                            >
                              {isExecuted ? "EXECUTED" : "MITIGATED"}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Macro Shift Governance Brief Modal */}
      <ShiftGovernanceBriefModal
        isOpen={isBriefModalOpen}
        onClose={() => setIsBriefModalOpen(false)}
        resolvedCases={mitigatedCases}
        sector={normSector}
        leadUser={user}
        onBriefTransmitted={(brief) =>
          setDispatchedNotice(
            `✓ Shift Governance Brief ${brief.briefId} transmitted to Industry Admin!`
          )
        }
      />
    </div>
  );
}
