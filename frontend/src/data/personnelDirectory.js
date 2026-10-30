/**
 * Comprehensive Personnel & Explainable AI (XAI) Intervention Governance Directory for INSIGHT.
 * Every logged case study is structured around the 4 core pillars of Explainable AI:
 * 1. Behavioral Anomaly / Issue Description (Context & trigger)
 * 2. Root Cause XAI Diagnosis (TreeSHAP feature attributions and risk delta)
 * 3. Prescriptive Recourse Taken (Specific operational intervention by analyst/admin)
 * 4. Quantified Outcome & Financial Impact (Retained capital and post-risk score)
 */

export const PERSONNEL_DIRECTORY = [
  // SUPER ADMIN
  {
    uid: "usr_super_01",
    name: "Dr. Ragaventhiran J",
    email: "superadmin@insight.com",
    role: "SUPER_ADMIN",
    assignedIndustry: "all",
    designation: "Principal Project Guide & Chief AI Officer",
    status: "ACTIVE",
    careerProfile: {
      yearsOfExperience: "16+ Years",
      education: "Ph.D. in Computational Intelligence & Systems Engineering",
      location: "Bengaluru HQ",
      joinedDate: "January 2022",
      criticalCasesResolved: 160,
      totalCapitalSaved: "₹4.82 Crores",
      alignmentScore: 98.6,
      rankingTier: "Chief Director",
      skills: [
        "Cross-Sector XAI Governance",
        "Ensemble Calibration",
        "TreeSHAP Pipeline Optimization",
        "Executive Decision Systems",
        "Multi-Tenant Access Governance"
      ],
      recentInterventions: [
        {
          caseId: "CASE-GOV-9011",
          customer: "Cross-Industry Telemetry Drift Audit",
          preRisk: "Elevated Drift",
          postRisk: "Calibrated (PSI 0.018)",
          issue: "Model covariate drift detected across Banking & Telecom pipelines after regional macroeconomic interest rate shifts.",
          topDriver: "Drift Index > 0.045 in Balance & MonthlyCharges distributions",
          action: "Authorized automated re-calibration of XGBoost and LightGBM hyperparameters on live batch ingestion; reset PR-AUC baseline to 0.842.",
          impact: "Protected ₹1.2 Cr in misclassified churn exposure across 12,000+ accounts",
          outcome: "CALIBRATED",
          date: "Yesterday"
        },
        {
          caseId: "CASE-GOV-8842",
          customer: "Enterprise Risk Mitigation & Tier-0 Clearance Protocol",
          preRisk: "Critical",
          postRisk: "Zero-Vulnerability",
          issue: "Audit identified potential unauthorized privilege escalation attempt in sector-level analyst access requests.",
          topDriver: "Role Elevation Anomaly Vector (+0.48 SHAP) on unverified API tokens",
          action: "Enforced centralized Super Admin Tier-0 exclusive sign-off across all 3 industrial sectors; revoked unauthenticated tokens.",
          impact: "Preserved enterprise data integrity across 34 personnel dossiers",
          outcome: "HARDENED",
          date: "3 days ago"
        }
      ]
    }
  },

  // TELECOM ADMIN
  {
    uid: "usr_tel_admin",
    name: "Dr. Chatrapathy K",
    email: "telecomadmin@insight.com",
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "telecom",
    designation: "Center Lead & Telecom Retention Admin",
    status: "ACTIVE",
    careerProfile: {
      yearsOfExperience: "12+ Years",
      education: "Ph.D. in Network Systems & Retention Heuristics",
      location: "Bengaluru Innovation Hub",
      joinedDate: "March 2023",
      criticalCasesResolved: 110,
      totalCapitalSaved: "₹92.4 Lakhs",
      alignmentScore: 96.2,
      rankingTier: "Domain Executive",
      skills: [
        "Telecom Tariff Architecture",
        "ONT Hardware Optimization",
        "Churn Velocity Modeling",
        "Queue Governance",
        "Fiber SLA Drift Analysis"
      ],
      recentInterventions: [
        {
          caseId: "CASE-TEL-0881",
          customer: "Enterprise Multi-Site Fiber Cluster",
          preRisk: "82.3%",
          postRisk: "15.0%",
          issue: "Corporate client with 14 leased lines initiated RFP review with competitor following SLA latency breaches in Peenya hub.",
          topDriver: "Contract == Two year (approaching expiry) (+0.38 SHAP) & TechSupport tickets > 8 (+0.22 SHAP)",
          action: "Direct executive sign-off: provisioned redundant dark fiber backup ring and waived 2 months of managed SD-WAN fees on a 3-year extension.",
          impact: "₹14,50,000 multi-year contract secured",
          outcome: "RETAINED",
          date: "3 days ago"
        },
        {
          caseId: "CASE-TEL-0845",
          customer: "Karnataka Tech Corridor Commercial Broadband",
          preRisk: "76.4%",
          postRisk: "18.8%",
          issue: "High bandwidth saturation during cloud backup windows causing recurrent packet loss and contract re-negotiation threat.",
          topDriver: "InternetService == Fiber optic (+0.29 SHAP) & OnlineSecurity == No (+0.21 SHAP)",
          action: "Upgraded optical line terminal (OLT) port speeds and provisioned automated burstable bandwidth policy.",
          impact: "₹8,40,000 annual recurring revenue protected",
          outcome: "RETAINED",
          date: "1 week ago"
        }
      ]
    }
  },

  // BANKING ADMIN
  {
    uid: "usr_bnk_admin",
    name: "Rashmi S",
    email: "bankingadmin@insight.com",
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "banking",
    designation: "VP Banking & Wealth Retention Lead",
    status: "ACTIVE",
    careerProfile: {
      yearsOfExperience: "10+ Years",
      education: "MBA in FinTech & Risk Analytics",
      location: "Bengaluru Innovation Hub",
      joinedDate: "June 2023",
      criticalCasesResolved: 98,
      totalCapitalSaved: "₹1.45 Crores",
      alignmentScore: 95.0,
      rankingTier: "Domain Executive",
      skills: [
        "HNI Portfolio Preservation",
        "Credit Card Churn Defense",
        "RM Assignment Optimization",
        "Regulatory SLA Compliance",
        "Counterfactual Wealth Recourse"
      ],
      recentInterventions: [
        {
          caseId: "CASE-BNK-3390",
          customer: "Commercial High-Yield Corporate Account",
          preRisk: "88.9%",
          postRisk: "11.2%",
          issue: "Corporate account initiated withdrawal of ₹45 Lakhs after treasury deposit rates matured without automated reinvestment options.",
          topDriver: "IsActiveMember == 0 (+0.44 SHAP) & Balance > ₹40L (+0.33 SHAP)",
          action: "Signed off custom corporate treasury tier: 7.6% annualized rate on 18-month flexi-deposit and automated zero-fee payroll processing.",
          impact: "₹45,00,000 core deposit balance preserved",
          outcome: "RETAINED",
          date: "4 days ago"
        },
        {
          caseId: "CASE-BNK-3312",
          customer: "Prestige Wealth Family Trust Portfolio",
          preRisk: "81.5%",
          postRisk: "16.4%",
          issue: "Relationship Manager turnover prompted trustee concerns regarding bespoke sovereign bond allocations.",
          topDriver: "Tenure_Years < 2 (+0.31 SHAP) & NumOfProducts == 1 (+0.26 SHAP)",
          action: "Assigned Executive Managing Director as primary liaison; locked in tiered family trust advisory fee discount.",
          impact: "₹82,00,000 Asset Under Management (AUM) retained",
          outcome: "RETAINED",
          date: "6 days ago"
        }
      ]
    }
  },

  // E-COMMERCE ADMIN
  {
    uid: "usr_ecom_admin",
    name: "Akshatha K Patil",
    email: "ecommerceadmin@insight.com",
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "ecommerce",
    designation: "Head of E-Commerce Growth & Retention",
    status: "ACTIVE",
    careerProfile: {
      yearsOfExperience: "9+ Years",
      education: "M.S. in Consumer Data Science",
      location: "Bengaluru Innovation Hub",
      joinedDate: "July 2023",
      criticalCasesResolved: 85,
      totalCapitalSaved: "₹68.5 Lakhs",
      alignmentScore: 93.4,
      rankingTier: "Domain Executive",
      skills: [
        "Fulfillment SLA Calibration",
        "Customer Lifetime Value Modeling",
        "Loyalty Tier Restructuring",
        "Returns Minimization",
        "Dynamic Coupon Interception"
      ],
      recentInterventions: [
        {
          caseId: "CASE-ECOM-6701",
          customer: "Retail Merchant Premium Cohort (50 Accounts)",
          preRisk: "79.5%",
          postRisk: "20.1%",
          issue: "Regional hub delivery delays during monsoon led to 34% drop in weekly reorders across high-volume marketplace sellers.",
          topDriver: "WarehouseToHome > 6 days (+0.41 SHAP) & Complain == 1 (+0.29 SHAP)",
          action: "Approved emergency hub rerouting to Whitefield automated fulfillment center and dispatched ₹1,500 shipping credits to each impacted seller.",
          impact: "₹18,20,000 quarterly GMV protected",
          outcome: "RETAINED",
          date: "5 days ago"
        },
        {
          caseId: "CASE-ECOM-6628",
          customer: "Fast-Moving Electronics Wholesaler Cluster",
          preRisk: "84.2%",
          postRisk: "19.5%",
          issue: "Higher return rates caused by packaging carrier damage in transit triggered account de-listing warning.",
          topDriver: "OrderAmountHikeFromlastYear < 5% (+0.32 SHAP) & DaySinceLastOrder > 24 (+0.27 SHAP)",
          action: "Instituted reinforced packaging protocols with insured courier partners and subsidized 50% reverse logistics fees.",
          impact: "₹12,40,000 monthly order run-rate preserved",
          outcome: "RETAINED",
          date: "1 week ago"
        }
      ]
    }
  },

  // TELECOM ANALYST (LEAD DEMO)
  {
    uid: "usr_tel_01",
    name: "Rachana P",
    email: "rachana.telecom@insight.com",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    designation: "Lead Retention Strategist",
    status: "ACTIVE",
    careerProfile: {
      yearsOfExperience: "5.5 Years",
      education: "M.Tech in Data Science & Machine Learning",
      location: "Bengaluru Innovation Hub",
      joinedDate: "August 2023",
      criticalCasesResolved: 48,
      totalCapitalSaved: "₹18.4 Lakhs",
      alignmentScore: 94.8,
      rankingTier: "Lead Strategist (Rank #1 Telecom)",
      skills: ["TreeSHAP Interpretability", "XGBoost Ensembles", "Tariff Optimization", "Prescriptive CRM Recourse"],
      recentInterventions: [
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
          date: "2 hours ago"
        },
        {
          caseId: "CASE-TEL-0994",
          customer: "4211-QWEXZ (Business Broadband)",
          preRisk: "78.0%",
          postRisk: "12.5%",
          issue: "Billing anomaly dispute after transition from legacy DSL to Gigabit Fiber.",
          topDriver: "MonthlyCharges > ₹3,000 (+0.31 SHAP) & PaperlessBilling == Yes (+0.18 SHAP)",
          action: "Restructured corporate bill with consolidated 5-device static IP package and waived router rental fee.",
          impact: "₹36,000 annual recurring revenue preserved",
          outcome: "RETAINED",
          date: "Yesterday"
        },
        {
          caseId: "CASE-TEL-0941",
          customer: "3668-QWREA (Family Streaming Tier)",
          preRisk: "72.4%",
          postRisk: "14.1%",
          issue: "OTT add-on subscription expiration causing perceived value drop during competitive discount campaigns.",
          topDriver: "StreamingTV == No (+0.27 SHAP) & Contract == Month-to-month (+0.22 SHAP)",
          action: "Bundled complimentary 12-month OTT entertainment tier with 18-month agreement lock-in.",
          impact: "₹18,800 saved over contract lifecycle",
          outcome: "RETAINED",
          date: "4 days ago"
        }
      ]
    }
  },

  // BANKING ANALYST (LEAD DEMO)
  {
    uid: "usr_bnk_01",
    name: "Rachana P",
    email: "rachana.banking@insight.com",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    designation: "Lead Retention Strategist",
    status: "ACTIVE",
    careerProfile: {
      yearsOfExperience: "5.5 Years",
      education: "M.Tech in Computational Finance",
      location: "Bengaluru Innovation Hub",
      joinedDate: "August 2023",
      criticalCasesResolved: 56,
      totalCapitalSaved: "₹38.2 Lakhs",
      alignmentScore: 95.1,
      rankingTier: "Lead Strategist (Rank #1 Banking)",
      skills: ["LightGBM Classifier", "Balance Bleed Detection", "Wealth RM Workflow", "Credit Risk Integration"],
      recentInterventions: [
        {
          caseId: "CASE-BNK-4421",
          customer: "15634602 (HNI Premier Wealth)",
          preRisk: "79.1%",
          postRisk: "14.5%",
          issue: "82% drop in transaction volume and 60-day mobile app dormancy accompanied by test fund transfer to competitor.",
          topDriver: "IsActiveMember == 0 (+0.41 SHAP) & NumOfProducts == 1 (+0.24 SHAP)",
          action: "Assigned dedicated Relationship Manager; restructured ₹12L idle capital into 7.4% multi-asset fixed deposit with complimentary Metal card.",
          impact: "₹18,50,000 liquid balance preserved",
          outcome: "RETAINED",
          date: "3 hours ago"
        },
        {
          caseId: "CASE-BNK-4389",
          customer: "15709210 (Commercial Merchant Current Account)",
          preRisk: "84.5%",
          postRisk: "16.8%",
          issue: "Merchant POS swipe volume shifted to fintech rival offering instant midnight settlements.",
          topDriver: "Balance < ₹50,000 (+0.38 SHAP) & CreditScore < 600 (+0.23 SHAP)",
          action: "Activated instantaneous T+0 real-time POS settlement API and lowered MDR charges by 25 bps.",
          impact: "₹9,20,000 annual merchant float preserved",
          outcome: "RETAINED",
          date: "2 days ago"
        }
      ]
    }
  },

  // E-COMMERCE ANALYST (LEAD DEMO)
  {
    uid: "usr_ecom_01",
    name: "Rachana P",
    email: "rachana.ecommerce@insight.com",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "ecommerce",
    designation: "Lead Retention Strategist",
    status: "ACTIVE",
    careerProfile: {
      yearsOfExperience: "5.5 Years",
      education: "M.Tech in Data Science",
      location: "Bengaluru Innovation Hub",
      joinedDate: "August 2023",
      criticalCasesResolved: 44,
      totalCapitalSaved: "₹21.6 Lakhs",
      alignmentScore: 94.4,
      rankingTier: "Lead Strategist (Rank #1 E-Commerce)",
      skills: ["CatBoost Gradient Trees", "Fulfillment SLA Recovery", "Cart Abandonment Intervention", "Voucher Optimization"],
      recentInterventions: [
        {
          caseId: "CASE-ECOM-7890",
          customer: "CUST-9921 (Prime Loyalty Tier)",
          preRisk: "91.3%",
          postRisk: "22.0%",
          issue: "6-day logistics delay due to warehouse stockout led to formal complaint ticket, return request, and cart abandonment.",
          topDriver: "Complain == 1 (+0.45 SHAP) & WarehouseToHome > 5 days (+0.29 SHAP)",
          action: "Issued instant ₹500 unrestricted wallet credit; rerouted order via express air courier; tagged account for priority dispatch on all future orders.",
          impact: "₹38,000 annual customer lifetime value saved",
          outcome: "RETAINED",
          date: "5 hours ago"
        },
        {
          caseId: "CASE-ECOM-7815",
          customer: "CUST-8402 (High-Frequency Lifestyle Buyer)",
          preRisk: "74.8%",
          postRisk: "15.3%",
          issue: "Cart abandonment on high-ticket ₹18,000 electronics item following checkout payment gateway glitch.",
          topDriver: "CouponUsed == 0 (+0.33 SHAP) & DaySinceLastOrder > 18 (+0.26 SHAP)",
          action: "Triggered automated WhatsApp counterfactual nudge with a one-time 8% payment failure concession code.",
          impact: "₹18,000 immediate GMV saved + retained shopper tenure",
          outcome: "RETAINED",
          date: "1 day ago"
        }
      ]
    }
  },

  // ADDITIONAL NOTABLE ANALYSTS
  {
    uid: "usr_tel_02",
    name: "Karthik Sundaram",
    email: "karthik.telecom@insight.com",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    designation: "Senior Telecom Retention Strategist",
    status: "ACTIVE",
    careerProfile: {
      yearsOfExperience: "4.5 Years",
      education: "B.Tech in Computer Science & Information Security",
      location: "Bengaluru Tech Park",
      joinedDate: "October 2023",
      criticalCasesResolved: 38,
      totalCapitalSaved: "₹14.2 Lakhs",
      alignmentScore: 92.5,
      rankingTier: "Senior Strategist",
      skills: ["XGBoost Ensembles", "TreeSHAP Attribution", "Customer Churn Forecasting", "Broadband Support Intervention"],
      recentInterventions: [
        {
          caseId: "CASE-TEL-1033",
          customer: "9237-HQITU (Fiber Residential)",
          preRisk: "81.2%",
          postRisk: "19.5%",
          issue: "High frequency of intermittent connection drops during remote work hours.",
          topDriver: "TechSupport == No (+0.36 SHAP) & MonthlyCharges > ₹1,800 (+0.25 SHAP)",
          action: "Swapped customer premises ONT modem with high-gain WiFi-6 unit and applied ₹300 monthly loyalty rebate.",
          impact: "₹16,400 annual customer value preserved",
          outcome: "RETAINED",
          date: "Yesterday"
        }
      ]
    }
  },

  {
    uid: "usr_bnk_02",
    name: "Ananya Roy",
    email: "ananya.banking@insight.com",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    designation: "FinTech Portfolio & Churn Analyst",
    status: "ACTIVE",
    careerProfile: {
      yearsOfExperience: "4.0 Years",
      education: "M.Sc. in Quantitative Economics (ISI Kolkata)",
      location: "Bengaluru Innovation Hub",
      joinedDate: "December 2023",
      criticalCasesResolved: 36,
      totalCapitalSaved: "₹19.5 Lakhs",
      alignmentScore: 93.8,
      rankingTier: "Senior Strategist",
      skills: ["Econometric Time-Series", "Survival Analysis", "Deposit Churn Heuristics", "Regulatory Compliance Risk"],
      recentInterventions: [
        {
          caseId: "CASE-BNK-2005",
          customer: "ICICI-PREMIER-110",
          preRisk: "77.6%",
          postRisk: "13.2%",
          issue: "High annual account fee levy provoked account closure request on dormant deposit balance.",
          topDriver: "NumOfProducts == 1 (+0.35 SHAP) & HasCrCard == 1 (+0.20 SHAP)",
          action: "Waived annual fee permanently; activated auto-sweep facility into liquid mutual funds yielding 6.9%.",
          impact: "₹8,50,000 core deposits retained",
          outcome: "RETAINED",
          date: "Yesterday"
        }
      ]
    }
  },

  {
    uid: "usr_ecom_02",
    name: "Vikramaditya Rao",
    email: "vikram.ecommerce@insight.com",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "ecommerce",
    designation: "E-Commerce Customer Lifecycle Analyst",
    status: "ACTIVE",
    careerProfile: {
      yearsOfExperience: "4.2 Years",
      education: "B.Tech in Information Technology & Analytics",
      location: "Bengaluru Tech Park",
      joinedDate: "January 2024",
      criticalCasesResolved: 32,
      totalCapitalSaved: "₹12.6 Lakhs",
      alignmentScore: 91.4,
      rankingTier: "Senior Strategist",
      skills: ["User Cohort Clustering", "Cart Recourse Interception", "SHAP Feature Importance", "Marketplace Return Heuristics"],
      recentInterventions: [
        {
          caseId: "CASE-ECM-3890",
          customer: "FLIP-PLUS-5510",
          preRisk: "83.1%",
          postRisk: "17.9%",
          issue: "Two consecutive transit damages resulted in angry support escalation and threats to migrate to competitor.",
          topDriver: "Complain == 1 (+0.42 SHAP) & OrderCount < 3 (+0.28 SHAP)",
          action: "Issued instant replacement without requiring pickup of damaged goods; credited ₹400 apology balance.",
          impact: "₹22,000 projected annual shopper spend preserved",
          outcome: "RETAINED",
          date: "Yesterday"
        }
      ]
    }
  }
];

// Key-value map for instant O(1) email lookups
export const KEY_PERSONNEL_CAREER_PROFILES = {};
PERSONNEL_DIRECTORY.forEach((p) => {
  if (p.email && p.careerProfile) {
    KEY_PERSONNEL_CAREER_PROFILES[p.email.toLowerCase().trim()] = p.careerProfile;
  }
});

/**
 * Enriches any person object with comprehensive career profile data.
 * If configured in PERSONNEL_DIRECTORY or KEY_PERSONNEL_CAREER_PROFILES, returns the rich record.
 * Otherwise, procedurally derives realistic executive metrics and 4-pillar XAI case studies.
 */
export function enrichPersonnelWithCareer(person) {
  if (!person) return null;

  const emailLower = (person.email || "").toLowerCase().trim();
  const name = person.name || "Analyst";
  const role = person.role || "INDUSTRY_ANALYST";
  const industry = (person.assignedIndustry || "telecom").toLowerCase();

  // 1. Check exact match in curated directory
  const directoryMatch = PERSONNEL_DIRECTORY.find((p) => p.email?.toLowerCase().trim() === emailLower);
  if (directoryMatch) {
    return {
      ...directoryMatch,
      ...person,
      careerProfile: directoryMatch.careerProfile,
    };
  }

  // 2. Direct hit on career profile map
  if (KEY_PERSONNEL_CAREER_PROFILES[emailLower]) {
    return {
      ...person,
      careerProfile: KEY_PERSONNEL_CAREER_PROFILES[emailLower],
    };
  }

  // 3. If already has populated 4-pillar case studies
  if (
    person.careerProfile &&
    person.careerProfile.recentInterventions &&
    person.careerProfile.recentInterventions.length > 0 &&
    person.careerProfile.recentInterventions[0].issue
  ) {
    return person;
  }

  // 4. Procedural derivation with full 4 XAI pillars
  const isSuper = role === "SUPER_ADMIN" || emailLower.includes("superadmin");
  const isAdmin = role === "INDUSTRY_ADMIN" || emailLower.includes("admin");

  const sectorLabels = {
    telecom: {
      name: "Telecommunications",
      degree: "M.Tech in Telecom Network Intelligence",
      baseCases: 28,
      skills: ["TreeSHAP Interpretability", "XGBoost Ensembles", "Fiber Tariff Optimization", "Churn Risk Recourse"],
      issue: "Subscriber threatened cancellation due to continuous weekend throttling complaints and lack of online support assistance.",
      topDriver: "TechSupport == No (+0.35 SHAP) & Contract == Month-to-month (+0.29 SHAP)",
      action: "Dispatched priority onsite fiber inspection and upgraded plan with ₹250/mo recurring loyalty discount.",
      impact: "₹18,200 annual recurring revenue preserved",
      preRisk: "83.5%",
      postRisk: "16.8%",
    },
    banking: {
      name: "Banking & FinTech",
      degree: "MBA in Financial Risk & Predictive Analytics",
      baseCases: 32,
      skills: ["Deposit Retention Modeling", "Credit Risk Recourse", "TreeSHAP Attribution", "Counterfactual Wealth Hedging"],
      issue: "High net-worth customer initiated partial liquidity sweep following dissatisfaction with fixed deposit rates.",
      topDriver: "IsActiveMember == 0 (+0.42 SHAP) & Balance > ₹25L (+0.31 SHAP)",
      action: "Assigned personal Relationship Manager and structured customized high-yield auto-sweep treasury account.",
      impact: "₹25,00,000 liquid deposit balance retained",
      preRisk: "87.4%",
      postRisk: "14.2%",
    },
    ecommerce: {
      name: "E-Commerce & Retail",
      degree: "M.S. in Consumer Behaviour Data Science",
      baseCases: 26,
      skills: ["Cart Abandonment Interception", "Customer Lifetime Value (CLV)", "Dynamic Loyalty Recourse", "SHAP Waterfall Analysis"],
      issue: "Frequent prime shopper abandoned high-value basket after delivery date pushed by 4 business days.",
      topDriver: "WarehouseToHome > 5 days (+0.39 SHAP) & Complain == 1 (+0.28 SHAP)",
      action: "Issued instant ₹600 compensation voucher and upgraded courier dispatch to premium same-day air logistics.",
      impact: "₹28,500 annual customer lifetime value secured",
      preRisk: "89.0%",
      postRisk: "19.5%",
    },
    all: {
      name: "Cross-Sector Multi-Tenant",
      degree: "Ph.D. in Applied Machine Learning & Optimization",
      baseCases: 150,
      skills: ["Enterprise Access Governance", "Prescriptive AI Recourse", "Cross-Sector XAI Alignment", "Multi-Tenant Scalability"],
      issue: "Cross-tenant latency drift during peak festival campaign caused predictive inference bottlenecks.",
      topDriver: "Inference Latency Spike > 120ms (+0.44 SHAP)",
      action: "Scaled GPU node cluster and tuned XGBoost batch inference cache to preserve 99.98% retention SLA.",
      impact: "Protected ₹1.2 Cr in macro cross-tenant customer risk",
      preRisk: "High Bottleneck",
      postRisk: "Normal (32ms)",
    },
  };

  const meta = sectorLabels[industry] || sectorLabels.telecom;
  const hash = (name.charCodeAt(0) || 65) + (name.charCodeAt(name.length - 1) || 75);
  const yearsExp = isAdmin ? "9.5 Years" : isSuper ? "16+ Years" : `${(3.0 + (hash % 4) * 0.8).toFixed(1)} Years`;
  const cases = isAdmin ? 85 + (hash % 20) : isSuper ? 160 : meta.baseCases + (hash % 18);
  const capital = isAdmin ? `₹${(1.1 + (hash % 5) * 0.2).toFixed(2)} Cr` : isSuper ? "₹4.82 Cr" : `₹${(8.5 + (hash % 10) * 1.2).toFixed(1)} Lakhs`;
  const align = isAdmin ? 94.6 : isSuper ? 98.6 : +(89.5 + (hash % 6) * 1.0).toFixed(1);
  const tier = isSuper
    ? "Global Executive Tier (Tier-0 Authority)"
    : isAdmin
    ? "Domain Executive Tier"
    : `Tactical Retention Strategist (Rank #${(hash % 9) + 2} ${meta.name})`;

  const proceduralInterventions = [
    {
      caseId: `CASE-${industry.slice(0, 3).toUpperCase()}-${1000 + (hash * 3) % 900}`,
      customer: `ACC-${industry.slice(0, 3).toUpperCase()}-${4000 + (hash * 7) % 5000} (Managed Account)`,
      preRisk: meta.preRisk,
      postRisk: meta.postRisk,
      issue: meta.issue,
      topDriver: meta.topDriver,
      action: meta.action,
      impact: meta.impact,
      outcome: "RETAINED",
      date: "1 day ago",
    },
    {
      caseId: `CASE-${industry.slice(0, 3).toUpperCase()}-${900 + (hash * 2) % 800}`,
      customer: `ACC-${industry.slice(0, 3).toUpperCase()}-${2000 + (hash * 5) % 4000} (Direct Cohort)`,
      preRisk: "76.8%",
      postRisk: "18.4%",
      issue: "Customer flagged by model with sharp risk acceleration following 3 consecutive service disruptions.",
      topDriver: "Tenure_Months < 12 (+0.32 SHAP) & SupportTickets > 3 (+0.25 SHAP)",
      action: "Executed proactive retention call; calibrated customized tariff plan with bundled security features.",
      impact: `+₹${(14000 + (hash * 300) % 18000).toLocaleString()} Annual CLV Preserved`,
      outcome: "RETAINED",
      date: "3 days ago",
    },
  ];

  return {
    ...person,
    careerProfile: {
      yearsOfExperience: yearsExp,
      education: meta.degree,
      location: "Bengaluru Innovation Hub",
      joinedDate: "January 2024",
      criticalCasesResolved: cases,
      totalCapitalSaved: capital,
      alignmentScore: align,
      rankingTier: tier,
      skills: meta.skills,
      recentInterventions: proceduralInterventions,
    },
  };
}
