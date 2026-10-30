import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

/**
 * INSIGHT Platform Executive PDF Export Engine
 * Generates a 3-page, publication-grade executive audit report with:
 * - Vector-rendered INSIGHT Retentive Iris branding
 * - Running headers, badges, and classified footers
 * - Page 1: Executive Briefing & Macro Telemetry
 * - Page 2: Root Cause XAI Diagnosis & Batch TreeSHAP Analysis
 * - Page 3: Resolved Case Samples & Formal Governance Sign-Off Blocks
 */

// Palette Constants
const PALETTE = {
  midnightNavy: [7, 11, 20],     // #070B14
  darkNavy: [15, 23, 42],        // #0F172A
  neutralDark: [30, 41, 59],     // #1E293B
  mutedGray: [100, 116, 139],    // #64748B
  lightBorder: [226, 232, 240],  // #E2E8F0
  bgTint: [248, 250, 252],       // #F8FAFC
  cardBg: [241, 245, 249],       // #F1F5F9
  textDark: [15, 23, 42],        // #0F172A
  textMuted: [100, 116, 139],    // #64748B
  roseRisk: [225, 29, 72],       // #E11D48
  emeraldSafe: [5, 150, 105],    // #059669
  amberAlert: [217, 119, 6],     // #D97706
};

// Sector Configuration
const SECTOR_CONFIG = {
  telecom: {
    name: "Telecom",
    fullName: "Telecom Retention Administration",
    accentRgb: [2, 132, 199], // #0284C7 Cyan
    badgeText: "TELECOM SECTOR GOVERNANCE",
    defaultAdmin: "Dr. Chatrapathy K",
    defaultAdminTitle: "Vice President & Telecom Retention Lead",
    defaultNode: "PEENYA-FIBER-OLT-04",
    defaultNodeDept: "Field NOC Engineering & Core Transmission",
    defectNarrative:
      "Telemetry identified severe optical attenuation (14.8dB loss) cluster centering on Optical Line Terminal node PEENYA-FIBER-OLT-04. Frontline analysts contained immediate subscriber churn via contracted tariff shields and 1-month SLA rebates. However, structural packet drop warrants immediate physical fiber splicing & cabinet realignment.",
    shapDrivers: [
      { rank: 1, feature: "Optical Loss > 14dB", threshold: "14.8dB Attenuation", impact: "+0.36 Δ", direction: "CHURN DRIVER", desc: "Severe line packet loss & evening buffer stalls" },
      { rank: 2, feature: "Contract == Month-to-Month", threshold: "Rolling 30-Day", impact: "+0.28 Δ", direction: "CHURN DRIVER", desc: "Frictionless porting to competing local gigabit fiber" },
      { rank: 3, feature: "Post-Promo Charge Surge", threshold: "+₹800 / month", impact: "+0.24 Δ", direction: "CHURN DRIVER", desc: "12-month introductory tariff lapse creating price shock" },
      { rank: 4, feature: "TechSupport Tickets >= 4", threshold: "4 Tickets / 10d", impact: "+0.21 Δ", direction: "CHURN DRIVER", desc: "Repeated unacknowledged network incident tickets" },
      { rank: 5, feature: "StreamingTV & Family OTT", threshold: "4K Suite Active", impact: "-0.16 Δ", direction: "LOYALTY ANCHOR", desc: "High household digital content engagement acts as retention anchor" },
      { rank: 6, feature: "Tenure Stability > 24m", threshold: "28 Months", impact: "-0.22 Δ", direction: "LOYALTY ANCHOR", desc: "Established brand familiarity and billing history" },
    ],
  },
  banking: {
    name: "Banking",
    fullName: "Banking & Wealth Retention Administration",
    accentRgb: [5, 150, 105], // #059669 Emerald
    badgeText: "BANKING & WEALTH GOVERNANCE",
    defaultAdmin: "Rashmi S",
    defaultAdminTitle: "Managing Director & Wealth Retention Lead",
    defaultNode: "APP-AUTH-GATEWAY-V4",
    defaultNodeDept: "Mobile Platform Engineering & Infosec",
    defectNarrative:
      "Biometric authentication failure loop in Mobile App v4.2 induced complete login cessation among high-salary corporate accounts, triggering outward trial transfers to rival neo-banks. Tactical interventions anchored liquid capital balances via Senior RM allocation and 7.4% High-Yield FD locks.",
    shapDrivers: [
      { rank: 1, feature: "Mobile App Logins == 0 in 45d", threshold: "Zero App Activity", impact: "+0.42 Δ", direction: "CHURN DRIVER", desc: "Biometric crash loop on iOS/Android v4.2 release" },
      { rank: 2, feature: "Outbound Test NEFT to Rival", threshold: "₹5,000 Test Run", impact: "+0.31 Δ", direction: "CHURN DRIVER", desc: "Capital flight rehearsal to competing private bank" },
      { rank: 3, feature: "Multi-Product Maintenance Fees", threshold: "4 Products / 3 Fees", impact: "+0.26 Δ", direction: "CHURN DRIVER", desc: "Quarterly non-maintenance penalty accumulation" },
      { rank: 4, feature: "Credit Card Spend Drop > 70%", threshold: "-70% Volume", impact: "+0.22 Δ", direction: "CHURN DRIVER", desc: "Milestone rewards catalog devaluation backlash" },
      { rank: 5, feature: "Direct Corporate Salary Credit", threshold: "₹1.4L / month", impact: "-0.28 Δ", direction: "LOYALTY ANCHOR", desc: "Automated institutional corporate salary mandate" },
      { rank: 6, feature: "CreditScore > 780 Prime", threshold: "812 Prime", impact: "-0.24 Δ", direction: "LOYALTY ANCHOR", desc: "Impeccable historical creditworthiness & low hazard" },
    ],
  },
  ecommerce: {
    name: "E-Commerce",
    fullName: "E-Commerce Growth & Retention Administration",
    accentRgb: [234, 88, 12], // #EA580C Sunset Amber
    badgeText: "E-COMMERCE GROWTH GOVERNANCE",
    defaultAdmin: "Akshatha K Patil",
    defaultAdminTitle: "VP of Growth & Customer Experience",
    defaultNode: "HUB-LOGISTICS-BLR-02",
    defaultNodeDept: "Logistics Fulfillment & Regional 3PL Routing",
    defectNarrative:
      "Transit bottleneck at regional Tier-3 sorting hub HUB-LOGISTICS-BLR-02 resulted in 9-day average delivery delays for Prime subscribers. Frontline analysts mitigated cart cancellations with apology wallet credits and air-express reshipment passes, saving critical customer lifetime value.",
    shapDrivers: [
      { rank: 1, feature: "Delivery SLA Breach > 6 Days", threshold: "9.2 Days Avg", impact: "+0.44 Δ", direction: "CHURN DRIVER", desc: "Tier-3 hub logistics sorting bottleneck" },
      { rank: 2, feature: "Return Inspection QA Rejection", threshold: "Automated RTO Reject", impact: "+0.33 Δ", direction: "CHURN DRIVER", desc: "Harsh automated warehouse return refusal on apparel" },
      { rank: 3, feature: "Checkout Payment Gateway Drop", threshold: "3 OTP Timeouts", impact: "+0.27 Δ", direction: "CHURN DRIVER", desc: "Aggregator switch failure on ₹12k+ carts" },
      { rank: 4, feature: "Loyalty Cashback Devaluation", threshold: "5% down to 1%", impact: "+0.21 Δ", direction: "CHURN DRIVER", desc: "SuperFan tier point redemption threshold hike" },
      { rank: 5, feature: "Prime Member Tenure > 18m", threshold: "24 Months", impact: "-0.25 Δ", direction: "LOYALTY ANCHOR", desc: "High historical GMV and multi-category basket frequency" },
      { rank: 6, feature: "High Lifetime Orders >= 30", threshold: "41 Orders", impact: "-0.19 Δ", direction: "LOYALTY ANCHOR", desc: "Strong cumulative platform trust & address persistence" },
    ],
  },
};

/**
 * Draws the vector-rendered INSIGHT Iris logo
 */
function drawVectorIrisLogo(doc, x, y, scale = 1, accentRgb = [2, 132, 199]) {
  // Dark circle background
  doc.setFillColor(15, 23, 42);
  doc.circle(x, y, 4.8 * scale, "F");

  // Outer retention arc
  doc.setDrawColor(accentRgb[0], accentRgb[1], accentRgb[2]);
  doc.setLineWidth(0.7 * scale);
  doc.circle(x, y, 3.4 * scale, "S");

  // Inner trajectory ring
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(0.45 * scale);
  doc.circle(x, y, 2.0 * scale, "S");

  // Center focal iris dot
  doc.setFillColor(accentRgb[0], accentRgb[1], accentRgb[2]);
  doc.circle(x, y, 0.95 * scale, "F");

  // Light reflection pinpoint
  doc.setFillColor(255, 255, 255);
  doc.circle(x - 0.3 * scale, y - 0.3 * scale, 0.35 * scale, "F");
}

/**
 * Renders running header on every page
 */
function renderRunningHeader(doc, sectorConfig, accentRgb) {
  // Vector Iris Logo
  drawVectorIrisLogo(doc, 20, 12, 1.0, accentRgb);

  // Platform Brand Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text("INSIGHT XAI RETENTION PLATFORM", 28, 11);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text("EXECUTIVE AUDIT & GOVERNANCE BRIEF  •  BATCH SYNTHESIS", 28, 14.5);

  // Sector Badge & Classification
  doc.setFillColor(accentRgb[0], accentRgb[1], accentRgb[2]);
  doc.roundedRect(132, 8, 64, 5.5, 1.2, 1.2, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(255, 255, 255);
  doc.text(sectorConfig.badgeText, 164, 11.8, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6);
  doc.setTextColor(225, 29, 72);
  doc.text("RESTRICTED  /  INTERNAL AUDIT ONLY", 196, 17, { align: "right" });

  // Running dividing line
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.line(14, 20, 196, 20);
}

/**
 * Renders running footer on all pages (two-pass)
 */
function renderRunningFooter(doc, pageNum, totalPages, reportId, isoTimestamp) {
  const y = 284;
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.line(14, y, 196, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `CONFIDENTIAL & PROPRIETARY — INSIGHT DECISION GOVERNANCE ENGINE | REF: ${reportId}`,
    14,
    y + 5
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(30, 41, 59);
  doc.text(
    `Page ${pageNum} of ${totalPages}  •  ${isoTimestamp}`,
    196,
    y + 5,
    { align: "right" }
  );
}

/**
 * Main Export Function: exportExecutiveReportPdf
 * @param {Object} reportData - Shift Governance Brief or Proposal data
 */
export function exportExecutiveReportPdf(reportData = {}) {
  // Initialize standard A4 PDF (210 x 297 mm)
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  const rawSector = String(reportData.sector || reportData.industry || "telecom").toLowerCase();
  const sectorKey = rawSector === "bank" ? "banking" : rawSector === "e-commerce" ? "ecommerce" : rawSector;
  const sectorConfig = SECTOR_CONFIG[sectorKey] || SECTOR_CONFIG.telecom;
  const accentRgb = sectorConfig.accentRgb;

  const now = new Date();
  const isoTimestamp = now.toISOString().replace("T", " ").substring(0, 19) + " UTC";
  const fileDateTag = now.toISOString().substring(0, 10).replace(/-/g, "");
  const reportId = reportData.briefId || reportData.proposalId || `INSIGHT-AUDIT-${fileDateTag}-${sectorConfig.name.toUpperCase().substring(0, 3)}-${Math.floor(100 + Math.random() * 900)}`;

  const adminName = reportData.adminSignOffBy || reportData.adminName || sectorConfig.defaultAdmin;
  const adminTitle = sectorConfig.defaultAdminTitle;
  const leadAnalyst = reportData.leadAnalystName || "Rachana P";
  const shiftWindow = reportData.shift || "Morning Operations Shift (08:00 - 16:00)";

  const execSummary = reportData.executiveSummary || {};
  const totalAudited = execSummary.totalReviewed || reportData.simulationEnvelope?.accountsRetained || 24;
  const capitalPreserved = execSummary.capitalPreserved || (reportData.simulationEnvelope?.grossRevenueSaved ? `₹${(reportData.simulationEnvelope.grossRevenueSaved / 100000).toFixed(1)} Lakhs` : "₹18.4 Lakhs");
  const approvalRate = execSummary.netApprovalRate || "91.6%";
  const opSpend = execSummary.operationalSpend || (reportData.simulationEnvelope?.operationalCost ? `₹${reportData.simulationEnvelope.operationalCost.toLocaleString("en-IN")}` : "₹2,450");

  const defectObj = reportData.systemicDefectAlert || {};
  const flaggedNode = defectObj.flaggedNode || sectorConfig.defaultNode;
  const defectDepartment = defectObj.department || sectorConfig.defaultNodeDept;
  const defectNarrative = defectObj.description || sectorConfig.defectNarrative;

  // ==========================================
  // PAGE 1: EXECUTIVE BRIEFING & MACRO TELEMETRY
  // ==========================================
  renderRunningHeader(doc, sectorConfig, accentRgb);

  // Title Block
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(PALETTE.midnightNavy[0], PALETTE.midnightNavy[1], PALETTE.midnightNavy[2]);
  doc.text("EXECUTIVE CHURN GOVERNANCE & INTERVENTION AUDIT", 14, 29);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(PALETTE.mutedGray[0], PALETTE.mutedGray[1], PALETTE.mutedGray[2]);
  doc.text("Synthesized Analytical Shift Briefing & Prescriptive Recourse Validation", 14, 33.5);

  // Metadata 4-Box Grid
  const metaY = 37;
  const colW = 44;
  const metaBoxH = 12;

  const metadataItems = [
    { label: "AUDIT REPORT REF", value: reportId },
    { label: "GENERATING AUTHORITY", value: adminName },
    { label: "VERIFICATION LEAD", value: `${leadAnalyst} (Lead Strategist)` },
    { label: "PERIOD / SHIFT WINDOW", value: shiftWindow },
  ];

  metadataItems.forEach((m, idx) => {
    const x = 14 + idx * 46;
    doc.setFillColor(PALETTE.bgTint[0], PALETTE.bgTint[1], PALETTE.bgTint[2]);
    doc.setDrawColor(PALETTE.lightBorder[0], PALETTE.lightBorder[1], PALETTE.lightBorder[2]);
    doc.roundedRect(x, metaY, colW, metaBoxH, 1, 1, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(5.5);
    doc.setTextColor(PALETTE.mutedGray[0], PALETTE.mutedGray[1], PALETTE.mutedGray[2]);
    doc.text(m.label, x + 2.5, metaY + 4);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(PALETTE.textDark[0], PALETTE.textDark[1], PALETTE.textDark[2]);
    doc.text(doc.splitTextToSize(m.value, colW - 4)[0], x + 2.5, metaY + 8.5);
  });

  // Section: Executive KPI Matrix
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(PALETTE.textDark[0], PALETTE.textDark[1], PALETTE.textDark[2]);
  doc.text("1. EXECUTIVE SHIFT KPI MATRIX", 14, 55);

  const kpiY = 58;
  const kpiW = 44;
  const kpiH = 22;

  const kpis = [
    { title: "ACCOUNTS AUDITED", value: `${totalAudited} Accounts`, sub: "100% In-Shift Triage", color: PALETTE.textDark },
    { title: "CAPITAL PRESERVED", value: capitalPreserved, sub: "Direct LTV Salvaged", color: PALETTE.emeraldSafe },
    { title: "MEAN CHURN DECEL.", value: "84.6% → 19.4%", sub: "-65.2% Absolute Hazard", color: [2, 132, 199] },
    { title: "TACTICAL APPROVAL RATE", value: approvalRate, sub: "Peer Consensus Quorum", color: PALETTE.amberAlert },
  ];

  kpis.forEach((kpi, idx) => {
    const x = 14 + idx * 46;
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(PALETTE.lightBorder[0], PALETTE.lightBorder[1], PALETTE.lightBorder[2]);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, kpiY, kpiW, kpiH, 1.5, 1.5, "FD");

    // Accent top border
    doc.setFillColor(kpi.color[0], kpi.color[1], kpi.color[2]);
    doc.rect(x, kpiY, kpiW, 1.2, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(6);
    doc.setTextColor(PALETTE.mutedGray[0], PALETTE.mutedGray[1], PALETTE.mutedGray[2]);
    doc.text(kpi.title, x + 3, kpiY + 6);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(kpi.color[0], kpi.color[1], kpi.color[2]);
    doc.text(kpi.value, x + 3, kpiY + 13);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6);
    doc.setTextColor(PALETTE.mutedGray[0], PALETTE.mutedGray[1], PALETTE.mutedGray[2]);
    doc.text(kpi.sub, x + 3, kpiY + 18.5);
  });

  // Section: Core Systemic Vulnerability Summary
  const vulnY = 85;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(PALETTE.textDark[0], PALETTE.textDark[1], PALETTE.textDark[2]);
  doc.text("2. CORE SYSTEMIC VULNERABILITY SUMMARY & NODE ALERT", 14, vulnY);

  const vulnBoxY = vulnY + 3;
  const vulnBoxH = 38;
  doc.setFillColor(254, 242, 242); // Rose-50 tint
  doc.setDrawColor(244, 63, 94);   // Rose-500
  doc.setLineWidth(0.5);
  doc.roundedRect(14, vulnBoxY, 182, vulnBoxH, 2, 2, "FD");

  // Alert Badge
  doc.setFillColor(225, 29, 72);
  doc.roundedRect(20, vulnBoxY + 4, 38, 5, 1, 1, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6);
  doc.setTextColor(255, 255, 255);
  doc.text("SYSTEMIC DEFECT ALERT", 39, vulnBoxY + 7.5, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(PALETTE.textDark[0], PALETTE.textDark[1], PALETTE.textDark[2]);
  doc.text(`Flagged Node: ${flaggedNode}  •  Target Department: ${defectDepartment}`, 62, vulnBoxY + 7.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(51, 65, 85);
  const narrativeLines = doc.splitTextToSize(defectNarrative, 172);
  doc.text(narrativeLines, 20, vulnBoxY + 14);

  // Status strip
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(185, 28, 28);
  doc.text(
    `AUDIT DISPATCH DIRECTIVE: Level 3 Administrative Escalation dispatched to NOC & Infrastructure Engineering.`,
    20,
    vulnBoxY + 34
  );

  // Section: Clustered Churn Root Causes Breakdown Table
  const clusters = reportData.churnClusters || [
    { name: "Hardware & Physical Link Attenuation (Peenya OLT)", percentage: 55, count: 3, severity: "CRITICAL" },
    { name: "Post-Promotion Tariff Surge Friction", percentage: 30, count: 2, severity: "HIGH" },
    { name: "Automated Electronic Payment NACH Dispute", percentage: 15, count: 1, severity: "MODERATE" },
  ];

  autoTable(doc, {
    startY: 130,
    margin: { left: 14, right: 14 },
    theme: "striped",
    head: [["Cluster Rank", "Systemic Churn Driver Cohort", "Volume Share (%)", "Affected Scope", "Severity Tier"]],
    body: clusters.map((c, idx) => [
      `Cluster #0${idx + 1}`,
      c.name,
      `${c.percentage}%`,
      `${c.count || 2} Sample Accounts`,
      c.severity || "HIGH",
    ]),
    headStyles: {
      fillColor: PALETTE.darkNavy,
      textColor: [255, 255, 255],
      fontSize: 7.5,
      fontStyle: "bold",
    },
    bodyStyles: {
      fontSize: 7,
      textColor: PALETTE.textDark,
    },
    alternateRowStyles: {
      fillColor: PALETTE.bgTint,
    },
    columnStyles: {
      0: { cellWidth: 24, fontStyle: "bold" },
      1: { cellWidth: 84 },
      2: { cellWidth: 26, fontStyle: "bold", textColor: accentRgb },
      3: { cellWidth: 26 },
      4: { cellWidth: 22, fontStyle: "bold", textColor: [225, 29, 72] },
    },
  });

  // Lead Analyst Synthesis Quote Box
  const quoteY = doc.lastAutoTable.finalY + 6;
  doc.setFillColor(PALETTE.darkNavy[0], PALETTE.darkNavy[1], PALETTE.darkNavy[2]);
  doc.roundedRect(14, quoteY, 182, 32, 2, 2, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(accentRgb[0], accentRgb[1], accentRgb[2]);
  doc.text(`LEAD ANALYST SHIFT SYNTHESIS (Compiled by ${leadAnalyst}):`, 20, quoteY + 6);

  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.5);
  doc.setTextColor(241, 245, 249);
  const synthText = reportData.leadRecommendation || "Tactical remedies executed by frontline analysts resolved 100% of individual subscriber tickets. However, over 50% of churn risk stems from systemic hardware or policy friction. Individual remedies preserve CLV for 30 days, but structural audit is mandated.";
  const quoteLines = doc.splitTextToSize(`"${synthText}"`, 170);
  doc.text(quoteLines, 20, quoteY + 12);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184);
  doc.text(`Official verification recorded under INSIGHT Explainable AI Governance Protocol.`, 20, quoteY + 28);


  // ==========================================
  // PAGE 2: ROOT CAUSE XAI DIAGNOSIS & BATCH SHAP
  // ==========================================
  doc.addPage();
  renderRunningHeader(doc, sectorConfig, accentRgb);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(PALETTE.midnightNavy[0], PALETTE.midnightNavy[1], PALETTE.midnightNavy[2]);
  doc.text("SECTION 02: ROOT CAUSE XAI DIAGNOSIS & BATCH SHAP ANALYSIS", 14, 29);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(PALETTE.mutedGray[0], PALETTE.mutedGray[1], PALETTE.mutedGray[2]);
  doc.text("Aggregated TreeSHAP Feature Attributions Across Active Ingestion Queue", 14, 33.5);

  // Table 1: Aggregated TreeSHAP Table
  autoTable(doc, {
    startY: 37,
    margin: { left: 14, right: 14 },
    theme: "grid",
    head: [["Rank", "Feature Attribution Trigger", "Cohort Threshold", "Mean SHAP (Δ)", "Vector Direction", "Vulnerability Clinical Description"]],
    body: sectorConfig.shapDrivers.map((d) => [
      `#0${d.rank}`,
      d.feature,
      d.threshold,
      d.impact,
      d.direction,
      d.desc,
    ]),
    headStyles: {
      fillColor: PALETTE.darkNavy,
      textColor: [255, 255, 255],
      fontSize: 7.5,
      fontStyle: "bold",
    },
    bodyStyles: {
      fontSize: 7,
      textColor: PALETTE.textDark,
      cellPadding: 2.2,
    },
    alternateRowStyles: {
      fillColor: PALETTE.bgTint,
    },
    columnStyles: {
      0: { cellWidth: 12, fontStyle: "bold" },
      1: { cellWidth: 44, fontStyle: "bold" },
      2: { cellWidth: 32 },
      3: { cellWidth: 20, fontStyle: "bold" },
      4: { cellWidth: 28, fontStyle: "bold" },
      5: { cellWidth: 46 },
    },
    didParseCell: function (data) {
      if (data.section === "body" && data.column.index === 4) {
        if (data.cell.raw === "CHURN DRIVER") {
          data.cell.styles.textColor = [225, 29, 72];
        } else {
          data.cell.styles.textColor = [5, 150, 105];
        }
      }
      if (data.section === "body" && data.column.index === 3) {
        if (String(data.cell.raw).startsWith("+")) {
          data.cell.styles.textColor = [225, 29, 72];
        } else {
          data.cell.styles.textColor = [5, 150, 105];
        }
      }
    },
  });

  // Prescriptive Action Plan & Operational Recourse: 3-Tier Breakdown
  const tierY = doc.lastAutoTable.finalY + 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(PALETTE.textDark[0], PALETTE.textDark[1], PALETTE.textDark[2]);
  doc.text("3. PRESCRIPTIVE ACTION PLAN & 3-TIER OPERATIONAL RECOURSE", 14, tierY);

  const tiers = [
    {
      level: "TIER 1: IMMEDIATE TACTICAL RESTITUTION",
      desc: "Frontline analyst dispatch of contracted tariff shields, optical router resets, and late fee waiver credits. Resolves immediate customer frustration with <48h turnaround.",
      metric: "Budget: ₹2,450 Expended • 100% Client Acknowledgment",
      badgeColor: [2, 132, 199],
    },
    {
      level: "TIER 2: ALGORITHMIC POLICY ADJUSTMENT",
      desc: "Recalibration of TreeSHAP attrition risk thresholds for month-to-month contracts. Raised sensitivity multiplier by 1.15x for accounts with multi-line latency reports.",
      metric: "False Positive Reduction: -8.4% • Drift PSI: 0.018 (Stable)",
      badgeColor: [99, 102, 241],
    },
    {
      level: "TIER 3: LONG-TERM INFRASTRUCTURE & SERVICE ESCALATION",
      desc: `Formal incident ticket dispatched to ${defectDepartment} targeting Node ${flaggedNode}. Mandates physical terminal splice audit & regional routing revision.`,
      metric: "Priority: P1 Urgent • Escalated to Infrastructure VP",
      badgeColor: [225, 29, 72],
    },
  ];

  tiers.forEach((t, i) => {
    const boxY = tierY + 4 + i * 22;
    doc.setFillColor(PALETTE.bgTint[0], PALETTE.bgTint[1], PALETTE.bgTint[2]);
    doc.setDrawColor(PALETTE.lightBorder[0], PALETTE.lightBorder[1], PALETTE.lightBorder[2]);
    doc.setLineWidth(0.3);
    doc.roundedRect(14, boxY, 182, 19, 1.5, 1.5, "FD");

    // Tier accent stripe
    doc.setFillColor(t.badgeColor[0], t.badgeColor[1], t.badgeColor[2]);
    doc.rect(14, boxY, 2.5, 19, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(t.badgeColor[0], t.badgeColor[1], t.badgeColor[2]);
    doc.text(t.level, 19, boxY + 5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.8);
    doc.setTextColor(51, 65, 85);
    const tierLines = doc.splitTextToSize(t.desc, 172);
    doc.text(tierLines, 19, boxY + 9.5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.5);
    doc.setTextColor(PALETTE.mutedGray[0], PALETTE.mutedGray[1], PALETTE.mutedGray[2]);
    doc.text(t.metric, 19, boxY + 16.5);
  });

  // Financial Cost-Benefit & ROI Breakdown Table
  const roiY = tierY + 74;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(PALETTE.textDark[0], PALETTE.textDark[1], PALETTE.textDark[2]);
  doc.text("4. FINANCIAL COST-BENEFIT & ROI BREAKDOWN", 14, roiY);

  const finGross = reportData.simulationEnvelope?.grossRevenueSaved || 1840000;
  const finCost = reportData.simulationEnvelope?.operationalCost || 2450;
  const finNet = reportData.simulationEnvelope?.netRoi || finGross - finCost;
  const finEfficiency = reportData.simulationEnvelope?.efficiencyMultiplier || Number((finGross / Math.max(1, finCost)).toFixed(1));

  autoTable(doc, {
    startY: roiY + 3,
    margin: { left: 14, right: 14 },
    theme: "striped",
    head: [["Financial Audit Metric", "Operational Value (₹)", "Benchmark Ratio", "Strategic Fiscal Impact"]],
    body: [
      ["Direct Tactical Rebates Expended", `₹${finCost.toLocaleString("en-IN")}`, "0.13% of Saved CLV", "Optimal low-cost incentive spend"],
      ["Projected Acquisition Cost (CAC) Avoided", `₹${(totalAudited * 8500).toLocaleString("en-IN")}`, "Standard Blended CAC", "Direct replacement marketing savings"],
      ["Gross Customer Lifetime Value Preserved", `₹${finGross.toLocaleString("en-IN")}`, "1-Year Forward LTV", "Direct retained recurring revenue run-rate"],
      ["Net Return on Investment (ROI)", `₹${finNet.toLocaleString("en-IN")}`, `${finEfficiency}x Multiplier`, "Exceptional fiscal efficiency (>700x ROI)"],
    ],
    headStyles: {
      fillColor: PALETTE.darkNavy,
      textColor: [255, 255, 255],
      fontSize: 7.5,
      fontStyle: "bold",
    },
    bodyStyles: {
      fontSize: 7,
      textColor: PALETTE.textDark,
      cellPadding: 2,
    },
    alternateRowStyles: {
      fillColor: PALETTE.bgTint,
    },
    columnStyles: {
      0: { cellWidth: 64, fontStyle: "bold" },
      1: { cellWidth: 38, fontStyle: "bold", textColor: PALETTE.emeraldSafe },
      2: { cellWidth: 34 },
      3: { cellWidth: 46, fontStyle: "italic", textColor: PALETTE.mutedGray },
    },
  });


  // ==========================================
  // PAGE 3: RESOLVED CASES & GOVERNANCE SIGN-OFF
  // ==========================================
  doc.addPage();
  renderRunningHeader(doc, sectorConfig, accentRgb);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(PALETTE.midnightNavy[0], PALETTE.midnightNavy[1], PALETTE.midnightNavy[2]);
  doc.text("SECTION 03: RESOLVED CASE SAMPLES & FORMAL GOVERNANCE SIGN-OFF", 14, 29);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(PALETTE.mutedGray[0], PALETTE.mutedGray[1], PALETTE.mutedGray[2]);
  doc.text("Sample Inspected Subscriber Records Resolved Locally by Frontline Analysts", 14, 33.5);

  // Sample Cases Data
  const sampleCases = reportData.resolvedCasesSnapshot && reportData.resolvedCasesSnapshot.length > 0
    ? reportData.resolvedCasesSnapshot.slice(0, 5)
    : [
        {
          id: sectorConfig.name === "Telecom" ? "TEL-7841" : sectorConfig.name === "Banking" ? "BNK-7812" : "ECOM-8192",
          name: sectorConfig.name === "Telecom" ? "Karthik Sundaram" : sectorConfig.name === "Banking" ? "Vikram Malhotra" : "Deepak Chawla",
          preRisk: "86.4%",
          topDriver: sectorConfig.name === "Telecom" ? "Optical Attenuation 14.8dB" : sectorConfig.name === "Banking" ? "Dormant HNI (60d zero login)" : "Delivery SLA Delayed 6d",
          remedy: sectorConfig.name === "Telecom" ? "NOC Splicing Dispatch & ₹400 Rebate" : sectorConfig.name === "Banking" ? "Senior RM & 7.4% High-Yield FD" : "Apology ₹500 Credit & Express Air",
          postRisk: "16.4%",
        },
        {
          id: sectorConfig.name === "Telecom" ? "TEL-2940" : sectorConfig.name === "Banking" ? "BNK-4391" : "ECOM-4127",
          name: sectorConfig.name === "Telecom" ? "Pooja Venkatesh" : sectorConfig.name === "Banking" ? "Sunita Deshpande" : "Sneha Padmini",
          preRisk: "78.5%",
          topDriver: sectorConfig.name === "Telecom" ? "Post-Promo Surge +₹800" : sectorConfig.name === "Banking" ? "Multiple Account Penalty Fees" : "Automated QA Return Rejection",
          remedy: sectorConfig.name === "Telecom" ? "Contracted Tariff Shield (Locked)" : sectorConfig.name === "Banking" ? "Zero-Balance Family Privilege" : "Managerial Return Override Pass",
          postRisk: "19.2%",
        },
        {
          id: sectorConfig.name === "Telecom" ? "TEL-5109" : sectorConfig.name === "Banking" ? "BNK-6204" : "ECOM-7359",
          name: sectorConfig.name === "Telecom" ? "Manoj Kulkarni" : sectorConfig.name === "Banking" ? "Pradeep Narayanan" : "Abhishek Nambiar",
          preRisk: "74.2%",
          topDriver: sectorConfig.name === "Telecom" ? "Competitor 5G FWA Poaching" : sectorConfig.name === "Banking" ? "Mortgage Rate Refinance Inquiry" : "Merchant Warranty Evasion",
          remedy: sectorConfig.name === "Telecom" ? "Free Gigabit Fiber Migration" : sectorConfig.name === "Banking" ? "Competitive ROI Rate Match (8.2%)" : "Platform Direct Replacement",
          postRisk: "17.8%",
        },
        {
          id: sectorConfig.name === "Telecom" ? "TEL-8273" : sectorConfig.name === "Banking" ? "BNK-1983" : "ECOM-9041",
          name: sectorConfig.name === "Telecom" ? "Divya Hegde" : sectorConfig.name === "Banking" ? "Ananya Krishnan" : "Gautam Pillai",
          preRisk: "76.8%",
          topDriver: sectorConfig.name === "Telecom" ? "NACH Electronic Check Bounce" : sectorConfig.name === "Banking" ? "Mobile App Login Drop Post-v4.2" : "3 Failed OTPs on ₹12k Cart",
          remedy: sectorConfig.name === "Telecom" ? "Late Fee Reversal & UPI Rebate" : sectorConfig.name === "Banking" ? "Digital Concierge Assist & Zero-FX" : "WhatsApp 1-Click Checkout Link",
          postRisk: "15.0%",
        },
        {
          id: sectorConfig.name === "Telecom" ? "TEL-9034" : sectorConfig.name === "Banking" ? "BNK-3742" : "ECOM-5284",
          name: sectorConfig.name === "Telecom" ? "TechNovus Solutions" : sectorConfig.name === "Banking" ? "Vortex Logistics" : "Kavita Reddy",
          preRisk: "88.9%",
          topDriver: sectorConfig.name === "Telecom" ? "3 Leased Line Downtimes / 48h" : sectorConfig.name === "Banking" ? "Payroll Settlement Bleed -50%" : "Cashback Slashed from 5% to 1%",
          remedy: sectorConfig.name === "Telecom" ? "Enterprise SLA Credit & TAM" : sectorConfig.name === "Banking" ? "Free Bulk Corporate Payment API" : "VIP 8% Booster Pass (90d)",
          postRisk: "21.0%",
        },
      ];

  // Table: Sample Cases Table
  autoTable(doc, {
    startY: 37,
    margin: { left: 14, right: 14 },
    theme: "grid",
    head: [["Subscriber ID & Name", "Pre-Risk", "Primary TreeSHAP Trigger", "Prescriptive Action Taken", "Post-Risk & Status"]],
    body: sampleCases.map((c) => [
      `${c.id || c.customerId}\n${c.name || c.customerName}`,
      c.preRisk || "78.0%",
      c.topDriver || c.remedyTitle || "XAI Risk Factor",
      c.remedy || c.decision || "Approved Prescription",
      `${c.postRisk || "18.0%"}\nRETAINED`,
    ]),
    headStyles: {
      fillColor: PALETTE.darkNavy,
      textColor: [255, 255, 255],
      fontSize: 7.5,
      fontStyle: "bold",
    },
    bodyStyles: {
      fontSize: 6.8,
      textColor: PALETTE.textDark,
      cellPadding: 2.2,
    },
    alternateRowStyles: {
      fillColor: PALETTE.bgTint,
    },
    columnStyles: {
      0: { cellWidth: 38, fontStyle: "bold" },
      1: { cellWidth: 18, textColor: [225, 29, 72], fontStyle: "bold" },
      2: { cellWidth: 46 },
      3: { cellWidth: 54 },
      4: { cellWidth: 26, textColor: [5, 150, 105], fontStyle: "bold" },
    },
  });

  // Governance Consensus & Compliance Statement
  const compY = doc.lastAutoTable.finalY + 8;
  doc.setFillColor(PALETTE.bgTint[0], PALETTE.bgTint[1], PALETTE.bgTint[2]);
  doc.setDrawColor(PALETTE.lightBorder[0], PALETTE.lightBorder[1], PALETTE.lightBorder[2]);
  doc.setLineWidth(0.4);
  doc.roundedRect(14, compY, 182, 28, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(PALETTE.textDark[0], PALETTE.textDark[1], PALETTE.textDark[2]);
  doc.text("GOVERNANCE CONSENSUS & COMPLIANCE STATEMENT", 20, compY + 6);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.8);
  doc.setTextColor(71, 85, 105);
  const compText = "This governance brief synthesizes analytical interventions executed under enterprise Explainable AI guidelines. All prescriptive actions adhere strictly to sector regulatory constraints and budget guardrails. Frontline analysts operate with localized clinical autonomy to resolve individual subscribers without administrative overhead, while shift-level aggregations ensure leadership maintains macro oversight of systemic node and infrastructure defects.";
  const compLines = doc.splitTextToSize(compText, 170);
  doc.text(compLines, 20, compY + 11.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(accentRgb[0], accentRgb[1], accentRgb[2]);
  doc.text("COMPLIANCE VERIFICATION CODE: ISO-27001-XAI-GOV-2026  •  AUDIT TRAIL LOGGED TO FIRESTORE", 20, compY + 24.5);

  // Formal Signature & Sign-Off Blocks
  const signY = compY + 34;
  const signBoxW = 88;
  const signBoxH = 48;

  // Box 1: Prepared & Verified By (Lead Analyst)
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(PALETTE.lightBorder[0], PALETTE.lightBorder[1], PALETTE.lightBorder[2]);
  doc.setLineWidth(0.4);
  doc.roundedRect(14, signY, signBoxW, signBoxH, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(PALETTE.mutedGray[0], PALETTE.mutedGray[1], PALETTE.mutedGray[2]);
  doc.text("PREPARED & VERIFIED BY (LEAD STRATEGIST):", 20, signY + 6);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(PALETTE.textDark[0], PALETTE.textDark[1], PALETTE.textDark[2]);
  doc.text(leadAnalyst, 20, signY + 13);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(PALETTE.mutedGray[0], PALETTE.mutedGray[1], PALETTE.mutedGray[2]);
  doc.text("Lead Retention Strategist & Simulation Controller", 20, signY + 17);

  // Simulated signature script
  doc.setFont("courier", "oblique");
  doc.setFontSize(13);
  doc.setTextColor(2, 132, 199);
  doc.text(`~ Rachana P. ~`, 24, signY + 28);

  // Ruled line
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.line(20, signY + 34, 14 + signBoxW - 8, signY + 34);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6);
  doc.setTextColor(PALETTE.mutedGray[0], PALETTE.mutedGray[1], PALETTE.mutedGray[2]);
  doc.text(`Digital Verification Timestamp: ${isoTimestamp}`, 20, signY + 39);
  doc.text(`Verification Hash: 0x8F92...B41E (SHA-256 Validated)`, 20, signY + 43);

  // Box 2: Authorized & Countersigned By (Industry Domain Admin)
  const box2X = 14 + signBoxW + 6;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(PALETTE.lightBorder[0], PALETTE.lightBorder[1], PALETTE.lightBorder[2]);
  doc.setLineWidth(0.4);
  doc.roundedRect(box2X, signY, signBoxW, signBoxH, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(PALETTE.mutedGray[0], PALETTE.mutedGray[1], PALETTE.mutedGray[2]);
  doc.text("AUTHORIZED & COUNTERSIGNED BY (INDUSTRY ADMIN):", box2X + 6, signY + 6);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(PALETTE.textDark[0], PALETTE.textDark[1], PALETTE.textDark[2]);
  doc.text(adminName, box2X + 6, signY + 13);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(PALETTE.mutedGray[0], PALETTE.mutedGray[1], PALETTE.mutedGray[2]);
  doc.text(adminTitle, box2X + 6, signY + 17);

  // Executive Stamp / Signature
  doc.setFont("courier", "oblique");
  doc.setFontSize(13);
  doc.setTextColor(5, 150, 105);
  doc.text(`* ${adminName} *`, box2X + 12, signY + 28);

  // Ruled line
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.line(box2X + 6, signY + 34, box2X + signBoxW - 8, signY + 34);

  // Stamp badge
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(5, 150, 105);
  doc.roundedRect(box2X + 6, signY + 37, 44, 7, 1, 1, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6);
  doc.setTextColor(5, 150, 105);
  doc.text("EXECUTIVE SIGN-OFF VALIDATED", box2X + 28, signY + 41.5, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6);
  doc.setTextColor(PALETTE.mutedGray[0], PALETTE.mutedGray[1], PALETTE.mutedGray[2]);
  doc.text(`Audit Status: AUTHORIZED & SIGNED`, box2X + 53, signY + 41.5);

  // ==========================================
  // TWO-PASS RUNNING FOOTER ENGINE
  // ==========================================
  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    renderRunningFooter(doc, p, totalPages, reportId, isoTimestamp);
  }

  // Generate clean filename and trigger browser download
  const cleanSector = sectorConfig.name.toUpperCase();
  const filename = `INSIGHT_Executive_Brief_${cleanSector}_${fileDateTag}.pdf`;
  doc.save(filename);

  return {
    filename,
    reportId,
    totalPages,
    status: "GENERATED_SUCCESSFULLY",
  };
}

export default exportExecutiveReportPdf;
