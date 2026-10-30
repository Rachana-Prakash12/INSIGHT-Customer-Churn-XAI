import React, { useState, useMemo } from "react";
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  Send,
  X,
  TrendingDown,
  IndianRupee,
  Layers,
  Sparkles,
  ShieldAlert,
  Server,
  Activity,
  Check,
} from "lucide-react";
import { db } from "../../firebase";
import { doc, setDoc } from "firebase/firestore";

export default function ShiftGovernanceBriefModal({
  isOpen,
  onClose,
  resolvedCases = [],
  sector = "telecom",
  leadUser,
  onBriefTransmitted,
}) {
  const normSector = (sector === "bank" ? "banking" : sector) || "telecom";
  const leadName = leadUser?.name || "Rachana P";

  // Systemic defect defaults per sector
  const defaultDefect = useMemo(() => {
    if (normSector === "telecom") {
      return {
        flaggedNode: "PEENYA-FIBER-OLT-04",
        department: "Field NOC Engineering & Core Transmission",
        severity: "P1_CRITICAL",
        text: "Optical Line Terminal PEENYA-FIBER-OLT-04 in Peenya Industrial Area experiencing 14.8dB attenuation spike across 18 enterprise lines. Repeated packet drop warrants immediate field dispatch for physical fiber splicing & cabinet realignment.",
      };
    } else if (normSector === "banking") {
      return {
        flaggedNode: "APP-AUTH-GATEWAY-V4",
        department: "Mobile Core Banking Engineering & Infosec",
        severity: "P1_CRITICAL",
        text: "Biometric login crash cliff on Mobile App v4.2 resulting in 0-login dormancy among young corporate salary accounts. Hotfix deployment required to halt capital migration.",
      };
    } else {
      return {
        flaggedNode: "HUB-LOGISTICS-BLR-02",
        department: "Logistics Fulfillment & Regional 3PL Routing",
        severity: "P1_CRITICAL",
        text: "Delivery SLA transit breach in Tier-3 hubs exceeding 9 days average delay. Carrier dispatch routing requires immediate emergency air cargo bypass.",
      };
    }
  }, [normSector]);

  const [leadNotes, setLeadNotes] = useState(
    `Synthesized shift review completed. Tactical analyst interventions prevented immediate churn across ${Math.max(
      3,
      resolvedCases.length
    )} accounts. Recommend macro tariff shielding and immediate engineering escalation for node instability.`
  );
  const [defectText, setDefectText] = useState(defaultDefect.text);
  const [isTransmitting, setIsTransmitting] = useState(false);
  const [transmittedBriefId, setTransmittedBriefId] = useState(null);

  // Compute Macro Metrics
  const summary = useMemo(() => {
    const totalCount = Math.max(3, resolvedCases.length);
    const approvedCount = resolvedCases.filter((c) => c.decision === "APPROVED").length || totalCount - 1;
    const modifiedCount = resolvedCases.filter((c) => c.decision === "MODIFIED").length || 1;
    const approvalRate = Math.round((approvedCount / totalCount) * 100);

    // Compute capital preserved
    let totalCap = 0;
    resolvedCases.forEach((c) => {
      const numMatch = String(c.financialLtvSaved || "").match(/[\d,]+/);
      if (numMatch) {
        totalCap += parseInt(numMatch[0].replace(/,/g, ""), 10) || 24000;
      } else {
        totalCap += 24000;
      }
    });
    if (totalCap === 0) totalCap = normSector === "telecom" ? 1840000 : normSector === "banking" ? 3850000 : 1240000;

    const opSpend = totalCount * 370;

    // Cluster Breakdown
    let clusters = [];
    if (normSector === "telecom") {
      clusters = [
        { name: "Hardware & Fiber Latency (Optical Attenuation)", percentage: 55, color: "bg-rose-500", count: 3 },
        { name: "Post-Promotion Tariff Shock", percentage: 30, color: "bg-amber-500", count: 2 },
        { name: "Electronic Check Billing Glitch", percentage: 15, color: "bg-cyan-500", count: 1 },
      ];
    } else if (normSector === "banking") {
      clusters = [
        { name: "Dormant HNI Capital Flight", percentage: 50, color: "bg-rose-500", count: 3 },
        { name: "Multiple Maintenance Fee Friction", percentage: 30, color: "bg-amber-500", count: 2 },
        { name: "Mobile App UX Login Failure", percentage: 20, color: "bg-cyan-500", count: 1 },
      ];
    } else {
      clusters = [
        { name: "Logistics Hub Delivery SLA Breach", percentage: 50, color: "bg-rose-500", count: 3 },
        { name: "Return / RTO Warehouse Friction", percentage: 30, color: "bg-amber-500", count: 2 },
        { name: "Payment Gateway OTP Timeout", percentage: 20, color: "bg-cyan-500", count: 1 },
      ];
    }

    // Prescriptive Actions
    const remedies = [
      { name: normSector === "telecom" ? "Contracted Tariff Shield" : normSector === "banking" ? "Senior RM & High-Yield FD Lock" : "Apology Wallet Credit & Express Air", count: 3, spend: 1050 },
      { name: normSector === "telecom" ? "NOC Optical Splice Calibration" : normSector === "banking" ? "Family Zero-Balance Fee Waiver" : "Managerial Return Override Pass", count: 2, spend: 500 },
      { name: normSector === "telecom" ? "UPI Auto-Debit Cashback" : normSector === "banking" ? "Zero-Forex Markup Card Waiver" : "WhatsApp 1-Click Checkout Link", count: 1, spend: 300 },
    ];

    return {
      totalCount,
      approvedCount,
      modifiedCount,
      approvalRate,
      capitalPreserved: `₹${(totalCap / 100000).toFixed(1)} Lakhs`,
      totalCap,
      opSpend,
      clusters,
      remedies,
    };
  }, [resolvedCases, normSector]);

  if (!isOpen) return null;

  const handleTransmitBrief = () => {
    setIsTransmitting(true);
    const briefId = `BRIEF-${normSector.toUpperCase()}-${Date.now().toString().slice(-6)}`;

    const briefPayload = {
      id: briefId,
      briefId,
      proposalId: briefId, // Compatible with AdminProposalReview
      type: "SHIFT_BRIEF",
      title: `Macro Shift Governance Brief — ${normSector.toUpperCase()} Operations`,
      sector: normSector,
      industry: normSector,
      shift: "Morning / Shift Alpha",
      leadAnalystName: leadName,
      leadAnalystTitle: "Lead Retention Strategist",
      submittedAt: new Date().toISOString(),
      forwardedAt: new Date().toISOString(),
      timestamp: Date.now(),
      status: "FORWARDED_TO_ADMIN",
      executiveSummary: {
        totalReviewed: summary.totalCount,
        capitalPreserved: summary.capitalPreserved,
        capitalPreservedNumber: summary.totalCap,
        netApprovalRate: `${summary.approvalRate}%`,
        operationalSpend: `₹${summary.opSpend.toLocaleString("en-IN")}`,
        approvedCount: summary.approvedCount,
        modifiedCount: summary.modifiedCount,
      },
      churnClusters: summary.clusters,
      prescriptiveActions: summary.remedies,
      systemicDefectAlert: {
        flaggedNode: defaultDefect.flaggedNode,
        department: defaultDefect.department,
        severity: defaultDefect.severity,
        description: defectText,
        auditRequired: true,
      },
      leadRecommendation: leadNotes,
      consensusBrief: `Macro Shift Brief compiled by Lead Analyst ${leadName}. ${summary.totalCount} cases reviewed with ${summary.approvalRate}% approval rate. Net capital preserved: ${summary.capitalPreserved} against operational spend of ₹${summary.opSpend}.`,
      simulationEnvelope: {
        operationalCost: summary.opSpend,
        grossRevenueSaved: summary.totalCap,
        accountsRetained: summary.totalCount,
        netRoi: summary.totalCap - summary.opSpend,
        efficiencyMultiplier: Number((summary.totalCap / Math.max(1, summary.opSpend)).toFixed(1)),
        baseRiskPercent: "82.4",
        projectedRiskPercent: "18.6",
        riskDropPercent: "63.8",
      },
      resolvedCasesSnapshot: resolvedCases.map((c) => ({
        id: c.customerId || c.id,
        name: c.customerName || c.name,
        decision: c.decision,
        remedy: c.remedyTitle,
        analystNote: c.analystNote,
      })),
    };

    // Save to local storage
    try {
      const storedBriefs = localStorage.getItem("insight_shift_briefs") || "[]";
      const briefs = JSON.parse(storedBriefs);
      briefs.unshift(briefPayload);
      localStorage.setItem("insight_shift_briefs", JSON.stringify(briefs));

      // Also sync to insight_proposals so AdminProposalReview sees it immediately
      const storedProposals = localStorage.getItem("insight_proposals") || "[]";
      const proposals = JSON.parse(storedProposals);
      proposals.unshift(briefPayload);
      localStorage.setItem("insight_proposals", JSON.stringify(proposals));

      window.dispatchEvent(new CustomEvent("insight_shift_brief_created", { detail: briefPayload }));
      window.dispatchEvent(new CustomEvent("insight_proposal_updated", { detail: briefPayload }));
    } catch (e) {
      console.warn("Storage sync error:", e);
    }

    // Save to Firestore collections: shift_briefs and proposals
    try {
      const briefRef = doc(db, "shift_briefs", briefId);
      setDoc(briefRef, briefPayload, { merge: true }).catch(() => {});

      const propRef = doc(db, "proposals", briefId);
      setDoc(propRef, briefPayload, { merge: true }).catch(() => {});
    } catch (e) {
      console.warn("Firestore sync error:", e);
    }

    setTransmittedBriefId(briefId);
    setIsTransmitting(false);

    if (onBriefTransmitted) {
      onBriefTransmitted(briefPayload);
    }

    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8 space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-white font-mono tracking-tight">
                  Shift Governance Brief Synthesis
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold uppercase">
                  Batch Consensus Tier
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Operator: <strong className="text-white">{leadName}</strong> • Sector:{" "}
                <strong className="text-cyan-400 uppercase">{normSector}</strong> • Aggregating {summary.totalCount} Tactical Resolutions
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. Executive Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 font-mono">
            <div className="text-[11px] text-slate-400 uppercase">Cases Reviewed</div>
            <div className="text-xl font-black text-white mt-1">{summary.totalCount}</div>
            <div className="text-[10px] text-emerald-400 mt-0.5">100% In-Shift Triage</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 font-mono">
            <div className="text-[11px] text-slate-400 uppercase">Capital Preserved</div>
            <div className="text-xl font-black text-emerald-400 mt-1">{summary.capitalPreserved}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Cumulative Subscriber LTV</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 font-mono">
            <div className="text-[11px] text-slate-400 uppercase">Net Approval Rate</div>
            <div className="text-xl font-black text-cyan-400 mt-1">{summary.approvalRate}%</div>
            <div className="text-[10px] text-slate-400 mt-0.5">{summary.approvedCount} Appr • {summary.modifiedCount} Mod</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 font-mono">
            <div className="text-[11px] text-slate-400 uppercase">Operational Spend</div>
            <div className="text-xl font-black text-amber-400 mt-1">₹{summary.opSpend}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Incentives Dispatched</div>
          </div>
        </div>

        {/* 2. Top Systemic Churn Clusters */}
        <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-400" />
              Top Systemic Churn Clusters
            </span>
            <span className="text-slate-400">Clustered Root Causes</span>
          </div>

          <div className="space-y-2.5">
            {summary.clusters.map((c, i) => (
              <div key={i} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-200">{c.name}</span>
                  <span className="text-white font-bold">{c.percentage}% ({c.count} cases)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full ${c.color} rounded-full transition-all duration-500`}
                    style={{ width: `${c.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Prescriptive Actions Executed */}
        <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-white flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-emerald-400" />
              Prescriptive Actions Executed
            </span>
            <span className="text-slate-400">Total Shift OpEx: <strong className="text-emerald-400">₹{summary.opSpend}</strong></span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
            {summary.remedies.map((rem, i) => (
              <div key={i} className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-white font-bold">{rem.count}x {rem.name}</div>
                <div className="text-slate-400 text-[11px] mt-1">Operational Outlay: ₹{rem.spend}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Strategic Escalation & Systemic Defect Alert */}
        <div className="p-5 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-rose-400 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              Systemic Defect Alert (Flagging to Engineering / Infrastructure)
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] bg-rose-500/20 text-rose-300 font-bold border border-rose-500/40">
              {defaultDefect.severity}
            </span>
          </div>

          <div className="text-xs font-mono text-slate-300">
            Node: <strong className="text-white">{defaultDefect.flaggedNode}</strong> • Target Dept:{" "}
            <strong className="text-amber-400">{defaultDefect.department}</strong>
          </div>

          <textarea
            rows={3}
            value={defectText}
            onChange={(e) => setDefectText(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 font-mono focus:outline-none focus:border-rose-400 focus:ring-1 focus:ring-rose-400"
          />
        </div>

        {/* 5. Lead Strategist Synthesis Note */}
        <div className="space-y-2">
          <label className="text-xs font-mono text-slate-300 font-bold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            Lead Analyst Shift Synthesis & Strategic Guidance:
          </label>
          <textarea
            rows={2}
            value={leadNotes}
            onChange={(e) => setLeadNotes(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 font-mono focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
          />
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
          <div className="text-[11px] font-mono text-slate-400">
            Batch synthesis protects Industry Admins from row-level ticket overload.
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-mono text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleTransmitBrief}
              disabled={isTransmitting}
              className="px-6 py-2.5 rounded-xl text-xs font-mono font-bold text-black bg-gradient-to-r from-cyan-400 to-purple-400 hover:from-cyan-300 hover:to-purple-300 transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-cyan-500/20"
            >
              {transmittedBriefId ? (
                <>
                  <Check className="w-4 h-4 text-black" />
                  <span>Transmitted ({transmittedBriefId})</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 text-black" />
                  <span>Transmit Shift Governance Brief to Industry Admin</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
