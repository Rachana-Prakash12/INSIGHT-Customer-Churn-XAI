import React, { useState, useEffect, useMemo } from "react";
import {
  FileCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Send,
  Sparkles,
  Users,
  IndianRupee,
  TrendingUp,
  TrendingDown,
  Layers,
  ArrowRight,
  ShieldCheck,
  Clock,
  ExternalLink,
  Printer,
  ShieldAlert,
  Server,
  Activity,
  FileText,
  Check,
  ChevronRight,
} from "lucide-react";
import { db } from "../../firebase";
import { doc, updateDoc, collection, onSnapshot, setDoc } from "firebase/firestore";
import { exportExecutiveReportPdf } from "../../utils/executiveReportPdfGenerator";

/**
 * AdminProposalReview Component
 * Industry Admin Review Gateway
 * Receives and audits Strategic Cohort Proposals submitted by Rachana P (Lead Retention Strategist).
 *
 * Displays:
 *   1. Clustered Issue Title & Root Cause Summary
 *   2. Rachana P's simulation results (Projected ROI, Cohort Size, Cost-Benefit)
 *   3. Analyst Remarks & Digital Signature Timestamp
 * Actions:
 *   - "Authorize Production Dispatch" (Sets status to EXECUTED_IN_PRODUCTION)
 *   - "Request Re-Simulation" (Returns proposal with admin feedback notes)
 *   - "Export Executive PDF" (Generates publication-grade audit report with INSIGHT Iris branding)
 */

import { CASE_STATUS, REMAND_REASONS } from "../../data/caseStateTypes";

const SECTOR_DEFAULT_PROPOSALS = {
  telecom: {
    proposalId: "PROP-90S-TEL-8841",
    briefId: "PROP-90S-TEL-8841",
    id: "PROP-90S-TEL-8841",
    clusterId: "CLUSTER-90S-TEL-01",
    clusterTitle: "Optical Node Attenuation & Month-to-Month Contract Shock",
    fullClusterTitle: "Cluster #TEL-409: Optical Node Attenuation & Month-to-Month Contract Shock (Affecting 42 Subscribers in Sector Hub)",
    sector: "telecom",
    industry: "telecom",
    shift: "Tier 2 Strategic Cohort Proposal",
    submittedBy: "Rachana P (Lead Retention Strategist)",
    leadAnalystName: "Rachana P",
    leadAnalystTitle: "Lead Retention Strategist",
    submittedAt: new Date(Date.now() - 3600000 * 1.5).toISOString(),
    signedOffAt: new Date(Date.now() - 3600000 * 1.5).toISOString(),
    status: "PENDING_ADMIN_REVIEW",
    cohortSize: 42,
    capitalAtRisk: "₹8.4 Lakhs",
    capitalAtRiskNumber: 840000,
    simulatedIncentive: 350,
    simulatedCoverage: 80,
    simulatedStaff: 3,
    operationalSpend: "₹1.19 Lakhs",
    operationalSpendNumber: 119000,
    projectedNetSavings: "₹5.8 Lakhs",
    netSavingsNumber: 580000,
    roiMultiplier: "5.9x",
    accountsRetained: 34,
    churnReductionPercent: 72,
    sectorHub: "Peenya Industrial Area OLT-04",
    rootCauseSummary:
      "Optical Line Terminal PEENYA-FIBER-OLT-04 experiencing progressive attenuation degradation (+14.8dB loss across 42 enterprise fiber circuits). Introductory promotion expired simultaneously, triggering a 28% rate shock and compounding customer attrition.",
    proposedStrategicPlan:
      "Deploy emergency field splicing crew to calibrate optical splitters, provision temporary 12-month tariff grandfather lock with ₹350 auto-credit, and waive pending NACH clearing penalties.",
    topShapFeatures: [
      { feature: "Fiber Attenuation dB (+14.8dB attenuation on Peenya OLT-04)", weight: "+34.2%", delta: "+0.342" },
      { feature: "Month-to-Month Contract Type (Grandfathered tariff expiration)", weight: "+28.5%", delta: "+0.285" },
      { feature: "Electronic Check / NACH Clearing Failure (Late fee friction)", weight: "+18.4%", delta: "+0.184" },
    ],
    churnClusters: [
      { name: "Fiber Attenuation dB (+14.8dB Peenya OLT-04)", percentage: 55, color: "bg-rose-500", count: 23, severity: "CRITICAL" },
      { name: "Month-to-Month Tariff Shock", percentage: 30, color: "bg-amber-500", count: 13, severity: "HIGH" },
      { name: "Electronic Check Processing Friction", percentage: 15, color: "bg-cyan-500", count: 6, severity: "MODERATE" },
    ],
    prescriptiveActions: [
      { name: "Contracted Tariff Shield & Grandfather Lock (₹350)", count: 34, spend: 11900 },
      { name: "Emergency NOC Splicer Calibration (3 FTEs)", count: 1, spend: 105000 },
      { name: "Late Fee Reversal & NACH Waiver", count: 12, spend: 2100 },
    ],
    simulationEnvelope: {
      operationalCost: 119000,
      grossRevenueSaved: 680000,
      netRoi: 561000,
      efficiencyMultiplier: 5.7,
      accountsRetained: 34,
      baseRiskPercent: "78.4",
      projectedRiskPercent: "16.8",
      riskDropPercent: "61.6",
    },
    systemicDefectAlert: {
      flaggedNode: "PEENYA-FIBER-OLT-04",
      department: "Field NOC Engineering & Core Transmission",
      severity: "P1_CRITICAL",
      description: "Optical Line Terminal PEENYA-FIBER-OLT-04 in Peenya Industrial Area experiencing 14.8dB attenuation spike across 18 enterprise lines. Repeated packet drop warrants immediate field dispatch for physical fiber splicing & cabinet realignment.",
      auditRequired: true,
      auditStatus: "PENDING_AUDIT",
    },
    analystRemarks:
      "Root cause verified: 42 accounts in Peenya Industrial Area breached the 80% attrition threshold due to physical fiber degradation coupled with unexpected tariff adjustment. Tested ₹350 retention credit with 3 dedicated specialists across 80% cohort. Projected net capital saved: ₹5.8 Lakhs with 5.9x ROI multiplier. Recommended for immediate production dispatch.",
    leadRecommendation:
      "Root cause verified: 42 accounts in Peenya Industrial Area breached the 80% attrition threshold due to physical fiber degradation coupled with unexpected tariff adjustment. Tested ₹350 retention credit with 3 dedicated specialists across 80% cohort. Projected net capital saved: ₹5.8 Lakhs with 5.9x ROI multiplier. Recommended for immediate production dispatch.",
  },

  banking: {
    proposalId: "PROP-90S-BNK-7721",
    briefId: "PROP-90S-BNK-7721",
    id: "PROP-90S-BNK-7721",
    clusterId: "CLUSTER-90S-BNK-01",
    clusterTitle: "Dormant HNI Wealth Bleed Post-Benchmark Rate Revision",
    fullClusterTitle: "Cluster #BNK-812: Dormant HNI Wealth Bleed Post-Benchmark Rate Revision (18 Accounts, ₹1.4 Cr Liquid Exposure)",
    sector: "banking",
    industry: "banking",
    shift: "Tier 2 Strategic Cohort Proposal",
    submittedBy: "Rachana P (Lead Retention Strategist)",
    leadAnalystName: "Rachana P",
    leadAnalystTitle: "Lead Retention Strategist",
    submittedAt: new Date(Date.now() - 3600000 * 2.5).toISOString(),
    signedOffAt: new Date(Date.now() - 3600000 * 2.5).toISOString(),
    status: "PENDING_ADMIN_REVIEW",
    cohortSize: 18,
    capitalAtRisk: "₹1.40 Crores",
    capitalAtRiskNumber: 14000000,
    simulatedIncentive: 500,
    simulatedCoverage: 85,
    simulatedStaff: 2,
    operationalSpend: "₹77,500",
    operationalSpendNumber: 77500,
    projectedNetSavings: "₹1.15 Crores",
    netSavingsNumber: 11500000,
    roiMultiplier: "15.4x",
    accountsRetained: 15,
    churnReductionPercent: 78,
    sectorHub: "MG Road & Indiranagar Wealth Desks",
    rootCauseSummary:
      "High-Net-Worth Individual (HNI) accounts experiencing substantial liquid capital flight following recent RBI benchmark repo rate revisions. Yield gap of 65 bps vs competing institutions has triggered silent fund transfers.",
    proposedStrategicPlan:
      "Designate dedicated Senior Wealth RMs for in-person portfolio review, offer special 7.40% high-yield 400-day depository lock, and permanently waive quarterly maintenance debit charges.",
    topShapFeatures: [
      { feature: "Liquid Depository Drainage (Outflow to rival repo-rate FDs)", weight: "+38.6%", delta: "+0.386" },
      { feature: "Quarterly Account Maintenance Charges (Multiple debit friction)", weight: "+24.1%", delta: "+0.241" },
      { feature: "Zero Senior Relationship Manager Contact (>60 days)", weight: "+19.3%", delta: "+0.193" },
    ],
    churnClusters: [
      { name: "Liquid Depository Drainage", percentage: 50, color: "bg-rose-500", count: 9, severity: "CRITICAL" },
      { name: "Quarterly Ledger Fee Friction", percentage: 30, color: "bg-amber-500", count: 5, severity: "HIGH" },
      { name: "Mobile App Biometric Auth Glitch", percentage: 20, color: "bg-cyan-500", count: 4, severity: "MODERATE" },
    ],
    prescriptiveActions: [
      { name: "Senior RM Assignment & 7.4% High-Yield FD", count: 15, spend: 7500 },
      { name: "Quarterly Fee Waiver Privilege", count: 15, spend: 0 },
      { name: "Dedicated Private Wealth Allocation", count: 2, spend: 70000 },
    ],
    simulationEnvelope: {
      operationalCost: 77500,
      grossRevenueSaved: 11666655,
      netRoi: 11589155,
      efficiencyMultiplier: 15.4,
      accountsRetained: 15,
      baseRiskPercent: "79.5",
      projectedRiskPercent: "14.2",
      riskDropPercent: "65.3",
    },
    systemicDefectAlert: {
      flaggedNode: "APP-AUTH-GATEWAY-V4",
      department: "Mobile Core Banking Platform Engineering",
      severity: "P1_CRITICAL",
      description: "Biometric login crash cliff on Mobile App v4.2 resulting in 0-login dormancy among young corporate salary accounts. Hotfix deployment required to halt capital migration to rival neo-banks.",
      auditRequired: true,
      auditStatus: "PENDING_AUDIT",
    },
    analystRemarks:
      "Liquid balance outflows verified across 18 HNI clients representing ₹1.40 Cr liquid exposure. Counterfactual model proves that dedicated wealth relationship managers with a 7.4% FD incentive recovers 15 accounts with 15.4x capital efficiency multiplier.",
    leadRecommendation:
      "Liquid balance outflows verified across 18 HNI clients representing ₹1.40 Cr liquid exposure. Counterfactual model proves that dedicated wealth relationship managers with a 7.4% FD incentive recovers 15 accounts with 15.4x capital efficiency multiplier.",
  },

  ecommerce: {
    proposalId: "PROP-90S-ECM-6612",
    briefId: "PROP-90S-ECM-6612",
    id: "PROP-90S-ECM-6612",
    clusterId: "CLUSTER-90S-ECM-01",
    clusterTitle: "Logistics SLA Breach & Cart Drop on Regional Sorting Hub",
    fullClusterTitle: "Cluster #ECM-304: Logistics SLA Breach & Cart Drop on Regional Sorting Hub (68 Prime Accounts)",
    sector: "ecommerce",
    industry: "ecommerce",
    shift: "Tier 2 Strategic Cohort Proposal",
    submittedBy: "Rachana P (Lead Retention Strategist)",
    leadAnalystName: "Rachana P",
    leadAnalystTitle: "Lead Retention Strategist",
    submittedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    signedOffAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    status: "PENDING_ADMIN_REVIEW",
    cohortSize: 68,
    capitalAtRisk: "₹12.6 Lakhs",
    capitalAtRiskNumber: 1260000,
    simulatedIncentive: 300,
    simulatedCoverage: 80,
    simulatedStaff: 2,
    operationalSpend: "₹86,200",
    operationalSpendNumber: 86200,
    projectedNetSavings: "₹7.4 Lakhs",
    netSavingsNumber: 740000,
    roiMultiplier: "9.6x",
    accountsRetained: 45,
    churnReductionPercent: 66,
    sectorHub: "Nelamangala Regional Fulfillment Hub",
    rootCauseSummary:
      "Nelamangala fulfillment hub bottleneck causing severe 4-to-7 day SLA breaches on scheduled Prime deliveries. High checkout payment gateway timeouts during flash sale hours compounded cart abandonment.",
    proposedStrategicPlan:
      "Activate emergency 3PL express air cargo bypass for stranded shipments, issue automatic ₹300 apology wallet credit, and provide instant WhatsApp preserved one-click re-order links.",
    topShapFeatures: [
      { feature: "Tier-3 Delivery SLA Transit Breach (>9-day transit delay)", weight: "+36.8%", delta: "+0.368" },
      { feature: "Checkout Payment Gateway Latency (>45s Razorpay pending)", weight: "+27.4%", delta: "+0.274" },
      { feature: "Automated Return QA Rejection (Customer friction)", weight: "+21.0%", delta: "+0.210" },
    ],
    churnClusters: [
      { name: "Nelamangala Hub SLA Transit Breach", percentage: 50, color: "bg-rose-500", count: 34, severity: "CRITICAL" },
      { name: "Payment Gateway Checkout Drop", percentage: 30, color: "bg-amber-500", count: 20, severity: "HIGH" },
      { name: "Automated Return QA Rejection", percentage: 20, color: "bg-cyan-500", count: 14, severity: "MODERATE" },
    ],
    prescriptiveActions: [
      { name: "Prime Apology Wallet Credits (₹300)", count: 45, spend: 13500 },
      { name: "Emergency Air Freight 3PL Reroute (2 FTEs)", count: 2, spend: 70000 },
      { name: "WhatsApp 1-Click Checkout Links", count: 20, spend: 2700 },
    ],
    simulationEnvelope: {
      operationalCost: 86200,
      grossRevenueSaved: 833805,
      netRoi: 747605,
      efficiencyMultiplier: 9.6,
      accountsRetained: 45,
      baseRiskPercent: "84.0",
      projectedRiskPercent: "17.5",
      riskDropPercent: "66.5",
    },
    systemicDefectAlert: {
      flaggedNode: "HUB-LOGISTICS-BLR-02",
      department: "Logistics Fulfillment & Regional 3PL Routing",
      severity: "P1_CRITICAL",
      description: "Delivery SLA transit breach in Tier-3 hubs exceeding 9 days average delay. Carrier dispatch routing requires immediate emergency air cargo bypass.",
      auditRequired: true,
      auditStatus: "PENDING_AUDIT",
    },
    analystRemarks:
      "Nelamangala sorting hub delay accounts for 50% of Prime customer cancellations. Rerouting via priority air and disbursing ₹300 wallet credits preserves ₹7.4 Lakhs in annual GMV with 9.6x ROI multiplier. Immediate admin authorization recommended.",
    leadRecommendation:
      "Nelamangala sorting hub delay accounts for 50% of Prime customer cancellations. Rerouting via priority air and disbursing ₹300 wallet credits preserves ₹7.4 Lakhs in annual GMV with 9.6x ROI multiplier. Immediate admin authorization recommended.",
  },
};

export default function AdminProposalReview({
  sector = "telecom",
  adminUser,
  onDecisionMade,
}) {
  const normSector = (sector === "bank" ? "banking" : sector) || "telecom";
  const defaultBrief = SECTOR_DEFAULT_PROPOSALS[normSector] || SECTOR_DEFAULT_PROPOSALS.telecom;

  const [briefs, setBriefs] = useState([defaultBrief]);
  const [selectedBriefId, setSelectedBriefId] = useState(defaultBrief.proposalId);
  const [adminNote, setAdminNote] = useState("");
  const [isRemandModalOpen, setIsRemandModalOpen] = useState(false);
  const [remandCategory, setRemandCategory] = useState("Margin / Budget Breach");
  const [remandCustomNotes, setRemandCustomNotes] = useState("");
  const [actionFeedback, setActionFeedback] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const adminName = adminUser?.name || "Dr. Chatrapathy K";

  const handleConfirmRemand = () => {
    if (!activeBrief) return;
    setIsProcessing(true);

    const feedbackNotes =
      remandCustomNotes.trim() ||
      adminNote.trim() ||
      "Remanded for parameter recalibration: Please re-evaluate counterfactual parameters with conservative incentive caps.";

    const updated = {
      ...activeBrief,
      status: CASE_STATUS.REMANDED_FOR_REVISION,
      adminDecision: "REMANDED_FOR_REVISION",
      remandedBy: `${adminName} (${normSector.toUpperCase()} Admin)`,
      remandedAt: new Date().toISOString(),
      remandCategory,
      remandNotes: feedbackNotes,
      targetFeature: activeBrief.topShapFeatures?.[0]?.feature || "MonthlyCharges",
      previousIncentive: activeBrief.simulatedIncentive || 350,
      suggestedMaxIncentive: Math.max(200, (activeBrief.simulatedIncentive || 350) - 100),
      analystAssigned: "Rachana P",
    };

    setBriefs((prev) =>
      prev.map((b) => ((b.proposalId || b.briefId || b.id) === targetId ? updated : b))
    );

    try {
      const stored = localStorage.getItem("insight_proposals") || "[]";
      const list = JSON.parse(stored);
      const idx = list.findIndex((b) => (b.proposalId || b.briefId || b.id) === targetId);
      if (idx !== -1) list[idx] = updated;
      else list.unshift(updated);
      localStorage.setItem("insight_proposals", JSON.stringify(list));

      const storedRemanded = localStorage.getItem("insight_remanded_cases") || "[]";
      const remList = JSON.parse(storedRemanded);
      const remUpdated = [updated, ...remList.filter((r) => (r.proposalId || r.caseId || r.id) !== targetId)];
      localStorage.setItem("insight_remanded_cases", JSON.stringify(remUpdated));
    } catch (e) {}

    setActionFeedback(
      `⚠️ PROPOSAL REMANDED: Case ${targetId} returned to Rachana P for re-evaluation (${remandCategory}).`
    );
    setIsProcessing(false);
    setIsRemandModalOpen(false);
    setRemandCustomNotes("");

    if (onDecisionMade) onDecisionMade(updated);

    window.dispatchEvent(new CustomEvent("insight_proposal_updated", { detail: updated }));
    window.dispatchEvent(new CustomEvent("insight_case_remanded", { detail: updated }));

    try {
      const propRef = doc(db, "proposals", targetId);
      setDoc(propRef, updated, { merge: true }).catch(() => {});
    } catch (e) {}

    setTimeout(() => setActionFeedback(""), 4500);
  };

  // Load Strategic Proposals & Shift Briefs from local cache & Firestore
  useEffect(() => {
    const loadProposals = () => {
      try {
        const storedProps = localStorage.getItem("insight_proposals");
        const storedStrategic = localStorage.getItem("insight_strategic_proposals");
        const storedBriefs = localStorage.getItem("insight_shift_briefs");

        let combined = [];

        if (storedStrategic) {
          try {
            combined = [...combined, ...JSON.parse(storedStrategic)];
          } catch (e) {}
        }
        if (storedProps) {
          try {
            combined = [...combined, ...JSON.parse(storedProps)];
          } catch (e) {}
        }
        if (storedBriefs) {
          try {
            combined = [...combined, ...JSON.parse(storedBriefs)];
          } catch (e) {}
        }

        // Deduplicate by ID
        const seen = new Set();
        const sectorFiltered = combined.filter((b) => {
          const bId = b.proposalId || b.briefId || b.id;
          const bSec = (b.sector || b.industry || "").toLowerCase();
          const targetSec = (normSector === "bank" ? "banking" : normSector).toLowerCase();
          const matchSector = bSec === targetSec || (targetSec === "banking" && bSec === "bank");
          if (matchSector && bId && !seen.has(bId)) {
            seen.add(bId);
            return true;
          }
          return false;
        });

        if (sectorFiltered.length > 0) {
          sectorFiltered.sort(
            (a, b) =>
              new Date(b.signedOffAt || b.submittedAt || b.forwardedAt || 0) -
              new Date(a.signedOffAt || a.submittedAt || a.forwardedAt || 0)
          );
          setBriefs(sectorFiltered);
          setSelectedBriefId((prev) =>
            prev && sectorFiltered.some((b) => (b.proposalId || b.briefId || b.id) === prev)
              ? prev
              : sectorFiltered[0].proposalId || sectorFiltered[0].briefId || sectorFiltered[0].id
          );
        } else {
          setBriefs([defaultBrief]);
          setSelectedBriefId(defaultBrief.proposalId);
        }
      } catch (e) {
        console.warn("Proposal loader notice:", e);
      }
    };

    loadProposals();

    const handleUpdate = () => loadProposals();
    window.addEventListener("insight_proposal_updated", handleUpdate);
    window.addEventListener("insight_shift_brief_created", handleUpdate);

    // Non-blocking Firestore subscription to proposals collection
    let unsubscribe = () => {};
    try {
      const proposalsRef = collection(db, "proposals");
      unsubscribe = onSnapshot(
        proposalsRef,
        (snapshot) => {
          const incoming = [];
          snapshot.forEach((snap) => {
            const data = snap.data();
            const bSec = (data.sector || data.industry || "").toLowerCase();
            const targetSec = (normSector === "bank" ? "banking" : normSector).toLowerCase();
            if (bSec === targetSec || (targetSec === "banking" && bSec === "bank")) {
              incoming.push({
                id: snap.id,
                proposalId: snap.id,
                briefId: snap.id,
                ...data,
              });
            }
          });

          if (incoming.length > 0) {
            incoming.sort(
              (a, b) =>
                new Date(b.signedOffAt || b.submittedAt || b.forwardedAt || 0) -
                new Date(a.signedOffAt || a.submittedAt || a.forwardedAt || 0)
            );
            setBriefs(incoming);
            setSelectedBriefId((prev) =>
              prev && incoming.some((b) => (b.proposalId || b.id) === prev)
                ? prev
                : incoming[0].proposalId || incoming[0].id
            );
          }
        },
        () => {}
      );
    } catch (e) {}

    return () => {
      window.removeEventListener("insight_proposal_updated", handleUpdate);
      window.removeEventListener("insight_shift_brief_created", handleUpdate);
      unsubscribe();
    };
  }, [normSector, defaultBrief]);

  const activeBrief = useMemo(() => {
    return (
      briefs.find((b) => (b.proposalId || b.briefId || b.id) === selectedBriefId) ||
      briefs[0] ||
      defaultBrief
    );
  }, [briefs, selectedBriefId, defaultBrief]);

  const targetId = activeBrief.proposalId || activeBrief.briefId || activeBrief.id;

  // Normalized Display Values
  const displayTitle = activeBrief.fullClusterTitle || activeBrief.title || activeBrief.clusterTitle || "Strategic Macro Proposal";
  const displayRootCause = activeBrief.rootCauseSummary || activeBrief.leadRecommendation || activeBrief.executiveSummary?.description || "Systemic friction point detected across subscriber cohort.";
  const displayAnalystRemarks = activeBrief.analystRemarks || activeBrief.leadRecommendation || "Verified optimal counterfactual recourse parameters.";
  const displaySubmittedBy = activeBrief.submittedBy || (activeBrief.leadAnalystName ? `${activeBrief.leadAnalystName} (Lead Retention Strategist)` : "Rachana P (Lead Retention Strategist)");
  const displaySignedOffDate = activeBrief.signedOffAt || activeBrief.submittedAt || new Date().toISOString();
  const displayCohortSize = activeBrief.cohortSize || activeBrief.executiveSummary?.totalReviewed || 42;
  const displayCapitalAtRisk = activeBrief.capitalAtRisk || activeBrief.executiveSummary?.capitalPreserved || "₹8.4 Lakhs";
  const displayNetSavings = activeBrief.projectedNetSavings || "₹5.8 Lakhs";
  const displayOpSpend = activeBrief.operationalSpend || activeBrief.executiveSummary?.operationalSpend || "₹1.19 Lakhs";
  const displayRoi = activeBrief.roiMultiplier || `${activeBrief.simulationEnvelope?.efficiencyMultiplier || 5.9}x`;

  // TreeSHAP breakdown
  const displayShapFeatures = useMemo(() => {
    if (activeBrief.topShapFeatures && activeBrief.topShapFeatures.length > 0) {
      return activeBrief.topShapFeatures;
    }
    if (activeBrief.churnClusters && activeBrief.churnClusters.length > 0) {
      return activeBrief.churnClusters.map((c) => ({
        feature: c.name,
        weight: `+${c.percentage}%`,
        delta: `+${(c.percentage / 100).toFixed(2)}`,
      }));
    }
    return [
      { feature: "Optical Node Latency / SLA Attenuation", weight: "+34.2%", delta: "+0.342" },
      { feature: "Contract Grandfathered Promo Expiration Shock", weight: "+28.5%", delta: "+0.285" },
      { feature: "Payment Gateway / Late Fee Debit Friction", weight: "+18.4%", delta: "+0.184" },
    ];
  }, [activeBrief]);

  // ACTION 1: Authorize Production Dispatch (Sets status to EXECUTED_IN_PRODUCTION)
  const handleAuthorizeProductionDispatch = () => {
    if (!activeBrief) return;
    setIsProcessing(true);

    const updated = {
      ...activeBrief,
      status: "EXECUTED_IN_PRODUCTION",
      adminDecision: "AUTHORIZED_PRODUCTION_DISPATCH",
      dispatchedBy: adminName,
      adminRemarks: adminNote.trim() || "Proposal authorized for immediate production dispatch and cohort remedy execution.",
      authorizedAt: new Date().toISOString(),
      dispatchedAt: new Date().toISOString(),
      signedOffAt: new Date().toISOString(),
    };

    setBriefs((prev) =>
      prev.map((b) => ((b.proposalId || b.briefId || b.id) === targetId ? updated : b))
    );

    // Save locally
    try {
      const stored = localStorage.getItem("insight_proposals");
      if (stored) {
        const list = JSON.parse(stored);
        const idx = list.findIndex((b) => (b.proposalId || b.briefId || b.id) === targetId);
        if (idx !== -1) list[idx] = updated;
        else list.unshift(updated);
        localStorage.setItem("insight_proposals", JSON.stringify(list));
      }
      const storedStrategic = localStorage.getItem("insight_strategic_proposals");
      if (storedStrategic) {
        const list = JSON.parse(storedStrategic);
        const idx = list.findIndex((b) => (b.proposalId || b.briefId || b.id) === targetId);
        if (idx !== -1) list[idx] = updated;
        else list.unshift(updated);
        localStorage.setItem("insight_strategic_proposals", JSON.stringify(list));
      }
    } catch (e) {}

    setActionFeedback(
      `✓ PRODUCTION DISPATCH AUTHORIZED: Proposal ${targetId} marked EXECUTED_IN_PRODUCTION by ${adminName}!`
    );
    setIsProcessing(false);

    if (onDecisionMade) onDecisionMade(updated);

    window.dispatchEvent(new CustomEvent("insight_proposal_updated", { detail: updated }));

    // Non-blocking Firestore update
    try {
      const propRef = doc(db, "proposals", targetId);
      setDoc(propRef, updated, { merge: true }).catch(() => {});
    } catch (e) {}

    setTimeout(() => setActionFeedback(""), 4000);
  };

  // ACTION 2: Request Re-Simulation (Returns proposal with admin feedback notes)
  const handleRequestResimulation = () => {
    if (!activeBrief) return;
    setIsProcessing(true);

    const feedbackText = adminNote.trim() || "Re-simulation requested: Please re-evaluate counterfactual parameters with conservative incentive caps and refined cohort coverage.";
    const updated = {
      ...activeBrief,
      status: "RETURNED_FOR_RESIMULATION",
      adminDecision: "REQUEST_RESIMULATION",
      returnedBy: adminName,
      adminFeedbackNotes: feedbackText,
      returnedAt: new Date().toISOString(),
    };

    setBriefs((prev) =>
      prev.map((b) => ((b.proposalId || b.briefId || b.id) === targetId ? updated : b))
    );

    try {
      const stored = localStorage.getItem("insight_proposals");
      if (stored) {
        const list = JSON.parse(stored);
        const idx = list.findIndex((b) => (b.proposalId || b.briefId || b.id) === targetId);
        if (idx !== -1) list[idx] = updated;
        localStorage.setItem("insight_proposals", JSON.stringify(list));
      }
    } catch (e) {}

    setActionFeedback(
      `⚠️ RE-SIMULATION REQUESTED: Proposal ${targetId} returned to Rachana P with executive feedback.`
    );
    setIsProcessing(false);

    if (onDecisionMade) onDecisionMade(updated);

    window.dispatchEvent(new CustomEvent("insight_proposal_updated", { detail: updated }));

    try {
      const propRef = doc(db, "proposals", targetId);
      setDoc(propRef, updated, { merge: true }).catch(() => {});
    } catch (e) {}

    setTimeout(() => setActionFeedback(""), 4000);
  };

  // ACTION 3: Export Executive PDF / Audit Brief
  const handleExportPDF = () => {
    setActionFeedback(`📄 Generating Executive Audit PDF for ${targetId}...`);
    try {
      const res = exportExecutiveReportPdf({
        ...activeBrief,
        briefId: targetId,
        title: displayTitle,
        leadAnalystName: "Rachana P",
        sector: normSector,
        adminName,
      });
      setActionFeedback(`✓ Downloaded ${res.filename} (3-Page Executive Audit Brief with INSIGHT Iris Branding)!`);
      setTimeout(() => setActionFeedback(""), 3500);
    } catch (err) {
      console.error("PDF generation error:", err);
      setActionFeedback(`⚠️ PDF generation note: ${err.message}`);
      setTimeout(() => setActionFeedback(""), 3500);
    }
  };

  // ACTION 4: Flag Node for Infrastructure Audit
  const handleFlagNodeForAudit = () => {
    if (!activeBrief) return;
    const nodeName = activeBrief.systemicDefectAlert?.flaggedNode || activeBrief.sectorHub || "PEENYA-FIBER-OLT-04";

    const updated = {
      ...activeBrief,
      systemicDefectAlert: {
        ...(activeBrief.systemicDefectAlert || {}),
        flaggedNode: nodeName,
        auditStatus: "FLAGGED_FOR_INFRASTRUCTURE_AUDIT",
        flaggedByAdmin: adminName,
        flaggedAt: new Date().toISOString(),
      },
    };

    setBriefs((prev) =>
      prev.map((b) => ((b.proposalId || b.briefId || b.id) === targetId ? updated : b))
    );

    setActionFeedback(
      `🚨 Infrastructure Audit Dispatched: Sector Node ${nodeName} escalated to Engineering for physical inspection!`
    );

    try {
      const propRef = doc(db, "proposals", targetId);
      setDoc(propRef, updated, { merge: true }).catch(() => {});
    } catch (e) {}

    setTimeout(() => setActionFeedback(""), 4000);
  };

  const isExecutedInProduction = activeBrief.status === "EXECUTED_IN_PRODUCTION";
  const isReturnedForResimulation = activeBrief.status === "RETURNED_FOR_RESIMULATION";
  const isNodeAudited = activeBrief.systemicDefectAlert?.auditStatus === "FLAGGED_FOR_INFRASTRUCTURE_AUDIT";

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl backdrop-blur-md">
      {/* 1. Header & Proposal Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 font-bold uppercase tracking-wider">
              Industry Admin Review Gateway
            </span>
            <span className="text-xs font-mono text-cyan-400">
              Macro Intervention Proposals (Submitted by Rachana P)
            </span>
          </div>
          <h2 className="text-lg font-black text-white tracking-tight mt-1 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            Strategic Cohort Proposal Governance
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Executive authorization cockpit for systemic churn interventions and infrastructure directives.
          </p>
        </div>

        {/* Proposals Selector Strip */}
        <div className="flex flex-wrap items-center gap-2">
          {briefs.map((b) => {
            const bId = b.proposalId || b.briefId || b.id;
            const isSelected = targetId === bId;
            const bExecuted = b.status === "EXECUTED_IN_PRODUCTION";
            const bReturned = b.status === "RETURNED_FOR_RESIMULATION";

            return (
              <button
                key={bId}
                onClick={() => setSelectedBriefId(bId)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition-all border cursor-pointer ${
                  isSelected
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-sm ring-1 ring-emerald-500/30"
                    : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700"
                }`}
              >
                <span className="font-bold">{bId}</span>
                <span className="ml-1 text-[10px] opacity-75">
                  ({bExecuted ? "EXECUTED" : bReturned ? "RE-SIM" : "PENDING"})
                </span>
              </button>
            );
          })}

          {/* Export Executive PDF Button in Header */}
          <button
            type="button"
            onClick={handleExportPDF}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-600 font-mono text-xs transition-all shadow-lg active:scale-95 cursor-pointer ml-1"
          >
            <FileText className="w-4 h-4 text-cyan-400" />
            <span>Export Executive PDF</span>
          </button>
        </div>
      </div>

      {actionFeedback && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center justify-between gap-2 shadow-lg animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{typeof actionFeedback === "string" ? actionFeedback : actionFeedback?.message || String(actionFeedback)}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionFeedback("")}
            className="text-slate-400 hover:text-white text-xs ml-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* 2. Main 12-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (7 cols): Clustered Root Cause & Simulation Results */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Proposal Identity Card */}
          <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold uppercase">
                  {activeBrief.clusterId || "SYSTEMIC CLUSTER"}
                </span>
                <h3 className="text-sm font-bold text-white mt-1">
                  {displayTitle}
                </h3>
              </div>
              <span
                className={`text-[10px] font-mono px-2.5 py-1 rounded-full font-bold uppercase border ${
                  isExecutedInProduction
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                    : isReturnedForResimulation
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                    : "bg-cyan-500/20 text-cyan-300 border-cyan-500/40 animate-pulse"
                }`}
              >
                {isExecutedInProduction
                  ? "EXECUTED IN PRODUCTION"
                  : isReturnedForResimulation
                  ? "RETURNED FOR RE-SIMULATION"
                  : "PENDING ADMIN REVIEW"}
              </span>
            </div>

            {/* Root Cause Summary */}
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
              <span className="font-mono text-[10px] uppercase font-bold text-amber-400 block">
                Clustered Issue & Root Cause Summary:
              </span>
              <p className="text-xs font-sans text-slate-300 leading-relaxed">
                {displayRootCause}
              </p>
            </div>

            {/* Analyst Remarks & Digital Signature */}
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-cyan-500/30 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="font-bold text-cyan-400 uppercase flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Analyst Assessment & Signature:
                </span>
                <span className="text-slate-400">
                  Signed: <strong className="text-white">{new Date(displaySignedOffDate).toLocaleTimeString()}</strong>
                </span>
              </div>
              <p className="text-xs font-sans text-slate-300 leading-relaxed italic">
                "{displayAnalystRemarks}"
              </p>
              <div className="text-[10px] font-mono text-slate-400 pt-1 border-t border-slate-800/80 flex items-center justify-between">
                <span>Submitted by: <strong className="text-emerald-400">{displaySubmittedBy}</strong></span>
                <span className="text-emerald-400 font-semibold">Compliance Verified ✓</span>
              </div>
            </div>
          </div>

          {/* Core TreeSHAP Aggregated Attributions */}
          <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-3 font-mono">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-400" />
                Aggregated TreeSHAP Churn Drivers
              </span>
              <span className="text-slate-400 text-[11px]">Top Group Features</span>
            </div>

            <div className="space-y-2 pt-1">
              {displayShapFeatures.map((driver, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs gap-3">
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <span className="w-5 h-5 rounded bg-slate-800 text-cyan-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="text-slate-200 text-xs font-sans leading-relaxed break-words whitespace-normal">
                      {driver.feature}
                    </span>
                  </div>
                  <span className="text-rose-400 font-bold text-xs shrink-0 whitespace-nowrap px-2 py-1 rounded bg-rose-500/10 border border-rose-500/20">
                    {driver.weight}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column (5 cols): Simulation Readouts & Admin Directives */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* Rachana P's Simulation Results Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-950/30 via-slate-950 to-slate-950 border border-cyan-500/30 space-y-4 font-mono shadow-xl">
            <div className="flex items-center justify-between text-xs text-cyan-400">
              <span className="font-bold uppercase tracking-wider flex items-center gap-1.5">
                <IndianRupee className="w-4 h-4" />
                Rachana P's Simulation Results
              </span>
              <span className="text-xs font-black text-emerald-300 px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-800/40">
                {displayRoi} ROI
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Impacted Cohort</span>
                <span className="text-xl font-black text-white mt-0.5 block">{displayCohortSize} Accounts</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-rose-500/30">
                <span className="text-[10px] text-rose-300 uppercase block">Capital at Risk</span>
                <span className="text-xl font-black text-rose-400 mt-0.5 block">{displayCapitalAtRisk}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Operational Spend</span>
                <span className="text-lg font-bold text-white mt-0.5 block">{displayOpSpend}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-emerald-500/40">
                <span className="text-[10px] text-emerald-400 uppercase block font-bold">Net Preserved Rev</span>
                <span className="text-lg font-black text-emerald-300 mt-0.5 block">{displayNetSavings}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-300 space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Tested Incentive:</span>
                <span className="text-cyan-400 font-bold">₹{activeBrief.simulatedIncentive || 350} / user</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Cohort Coverage:</span>
                <span className="text-purple-400 font-bold">{activeBrief.simulatedCoverage || 80}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Dedicated Specialists:</span>
                <span className="text-emerald-400 font-bold">{activeBrief.simulatedStaff || 3} FTEs</span>
              </div>
            </div>
          </div>

          {/* Admin Directives & Action Controls */}
          <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-4 font-mono shadow-xl">
            <div className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center justify-between">
              <span>Industry Admin Directives</span>
              <span className="text-[11px] text-slate-400 font-bold">{adminName}</span>
            </div>

            <div>
              <label className="text-[11px] text-slate-400 block mb-1">
                Executive Authorization / Re-Simulation Feedback:
              </label>
              <textarea
                rows={2}
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder="Enter executive dispatch authorization notes or re-simulation feedback..."
                className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 font-mono focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            {/* 3 Main Required Actions */}
            <div className="space-y-2.5 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {/* Action 1: Authorize Production Dispatch */}
                <button
                  type="button"
                  onClick={handleAuthorizeProductionDispatch}
                  disabled={isProcessing}
                  className={`py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg ${
                    isExecutedInProduction
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                      : "text-black bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 shadow-emerald-500/20 active:scale-[0.99]"
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {isExecutedInProduction
                      ? `Dispatched by ${activeBrief.dispatchedBy || adminName}`
                      : "Authorize Production Dispatch"}
                  </span>
                </button>

                {/* Secondary Action: Remand for Re-Evaluation */}
                <button
                  type="button"
                  onClick={() => setIsRemandModalOpen(true)}
                  disabled={isProcessing}
                  className="py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer text-amber-400 bg-amber-950/30 hover:bg-amber-950/60 border border-amber-500/40 hover:border-amber-400 shadow-lg active:scale-95"
                >
                  <RotateCcw className="w-4 h-4 text-amber-400" />
                  <span>Remand for Re-Evaluation</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {/* Action 3: Export Executive PDF */}
                <button
                  type="button"
                  onClick={handleExportPDF}
                  className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-600 font-mono text-xs transition-all shadow-lg active:scale-95 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Export Executive PDF</span>
                </button>

                {/* Action 4: Flag Node for Infrastructure Audit */}
                <button
                  type="button"
                  onClick={handleFlagNodeForAudit}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    isNodeAudited
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                      : "text-rose-400 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-500/30 hover:border-rose-400"
                  }`}
                >
                  <Server className="w-3.5 h-3.5" />
                  <span>{isNodeAudited ? "Node Audit Dispatched" : "Flag Sector Node Audit"}</span>
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Remand for Re-Evaluation Modal */}
      {isRemandModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 font-mono animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <RotateCcw className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Remand Proposal for Re-Evaluation
                  </h3>
                  <p className="text-[11px] text-slate-400 font-sans">
                    Return to Rachana P (Lead Retention Strategist) with mandatory critique
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsRemandModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Target Proposal Summary Strip */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
              <div className="text-slate-400 flex justify-between">
                <span>Target Case ID:</span>
                <strong className="text-cyan-400">{targetId}</strong>
              </div>
              <div className="text-slate-400 flex justify-between">
                <span>Previous Incentive:</span>
                <strong className="text-white">₹{activeBrief.simulatedIncentive || 350} / user</strong>
              </div>
              <div className="text-slate-400 flex justify-between">
                <span>Target Primary Feature:</span>
                <strong className="text-rose-400 truncate max-w-[250px]">{displayShapFeatures[0]?.feature || "MonthlyCharges"}</strong>
              </div>
            </div>

            {/* Remand Reason Category Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">
                1. Remand Reason Category:
              </label>
              <div className="space-y-1.5">
                {REMAND_REASONS.map((reason) => (
                  <label
                    key={reason.id}
                    className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                      remandCategory === reason.label
                        ? "bg-amber-500/10 border-amber-500/50 text-white"
                        : "bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    <input
                      type="radio"
                      name="remandCategory"
                      checked={remandCategory === reason.label}
                      onChange={() => setRemandCategory(reason.label)}
                      className="mt-0.5 accent-amber-400"
                    />
                    <div>
                      <div className="font-bold text-slate-200">{reason.label}</div>
                      <div className="text-[10px] text-slate-400 font-sans">{reason.description}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Mandatory Feedback Notes */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                <span>2. Mandatory Feedback Instructions for Rachana P:</span>
                <span className="text-[10px] text-amber-400 font-normal">Required</span>
              </label>
              <textarea
                rows={3}
                value={remandCustomNotes}
                onChange={(e) => setRemandCustomNotes(e.target.value)}
                placeholder="State specific parameter constraints (e.g., 'Cap incentive at ₹350 and re-evaluate payback period...')"
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 font-mono focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
              />
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsRemandModalOpen(false)}
                className="py-2 px-4 rounded-xl text-xs font-mono text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRemand}
                disabled={!remandCustomNotes.trim() && !adminNote.trim()}
                className="py-2 px-5 rounded-xl text-xs font-mono font-bold text-black bg-amber-400 hover:bg-amber-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-amber-500/20"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Confirm & Remand Proposal</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
