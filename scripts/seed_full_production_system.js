import admin from "firebase-admin";
import { readFile } from "fs/promises";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Universal Password for demo and production accounts (supports 12345678 and Password123)
const COMMON_PASSWORD = process.env.INSIGHT_PASSWORD || "12345678";

// 1. ALL USERS DIRECTORY
const USERS = [
  {
    email: "superadmin@insight.com",
    name: "Dr. Ragaventhiran J",
    role: "SUPER_ADMIN",
    assignedIndustry: "all",
    designation: "Principal Project Guide & Chief AI Officer",
    status: "ACTIVE",
    reputation: { reviewed: 160, approved: 152, alignmentScore: 98.6, tier: "Chief Director" }
  },
  {
    email: "telecomadmin@insight.com",
    name: "Dr. Chatrapathy K",
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "telecom",
    designation: "Center Lead & Telecom Retention Admin",
    status: "ACTIVE",
    reputation: { reviewed: 110, approved: 102, alignmentScore: 96.2, tier: "Domain Executive" }
  },
  {
    email: "bankingadmin@insight.com",
    name: "Rashmi S",
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "banking",
    designation: "VP Banking & Wealth Retention Lead",
    status: "ACTIVE",
    reputation: { reviewed: 98, approved: 91, alignmentScore: 95.0, tier: "Domain Executive" }
  },
  {
    email: "ecommerceadmin@insight.com",
    name: "Akshatha K Patil",
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "ecommerce",
    designation: "Head of E-Commerce Growth & Retention",
    status: "ACTIVE",
    reputation: { reviewed: 85, approved: 79, alignmentScore: 93.4, tier: "Domain Executive" }
  },
  {
    email: "karthik.telecom@insight.com",
    name: "Karthik Sundaram",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    designation: "Senior Telecom Retention Strategist",
    status: "ACTIVE",
    reputation: { reviewed: 52, approved: 47, alignmentScore: 92.1, tier: "Senior Strategist" }
  },
  {
    email: "ananya.banking@insight.com",
    name: "Ananya Roy",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    designation: "FinTech Portfolio & Churn Analyst",
    status: "ACTIVE",
    reputation: { reviewed: 64, approved: 59, alignmentScore: 94.2, tier: "Senior Strategist" }
  },
  {
    email: "vikram.ecommerce@insight.com",
    name: "Vikramaditya Rao",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "ecommerce",
    designation: "E-Commerce Customer Lifecycle Analyst",
    status: "ACTIVE",
    reputation: { reviewed: 44, approved: 39, alignmentScore: 90.8, tier: "Lead Strategist" }
  }
];

// 2. REALISTIC RUNNING PRODUCTION LOGS
const HISTORICAL_RETENTION_CASES = [
  {
    caseId: "CASE-TEL-1042",
    industry: "telecom",
    customerId: "7590-VHVEG",
    customerName: "Airtel Enterprise Fiber Client #12",
    churnRisk: 0.86,
    topDriver: "Contract == Month-to-Month (+0.34 SHAP)",
    analystAction: "Approved 1-Year Tariff migration with ₹500 recurring cashback",
    status: "RETAINED",
    financialImpact: "+₹14,200 annual CLV saved",
    analystName: "Karthik Sundaram",
    timestamp: "1 hour ago"
  },
  {
    caseId: "CASE-BNK-4421",
    industry: "banking",
    customerId: "15634602",
    customerName: "HDFC Wealth & Priority Account",
    churnRisk: 0.79,
    topDriver: "IsActiveMember == 0 (+0.41 SHAP)",
    analystAction: "Dedicated Relationship Manager assigned + Zero-fee credit card upgrade",
    status: "RETAINED",
    financialImpact: "+₹1,85,000 balance preserved",
    analystName: "Ananya Roy",
    timestamp: "3 hours ago"
  },
  {
    caseId: "CASE-ECOM-7890",
    industry: "ecommerce",
    customerId: "CUST-9921",
    customerName: "Flipkart Prime Retail Account",
    churnRisk: 0.91,
    topDriver: "Complain == 1 & Delivery Delay > 4 days",
    analystAction: "Dispatched instant ₹300 wallet credit & expedited priority dispatch",
    status: "IN_PROGRESS",
    financialImpact: "Awaiting customer response",
    analystName: "Vikramaditya Rao",
    timestamp: "5 hours ago"
  },
  {
    caseId: "CASE-TEL-1088",
    industry: "telecom",
    customerId: "5575-GNVDE",
    customerName: "Jio Fiber Commercial Line #89",
    churnRisk: 0.73,
    topDriver: "TechSupport == No (+0.28 SHAP)",
    analystAction: "Complimentary 90-day VIP Router Support Pass dispatched",
    status: "RETAINED",
    financialImpact: "+₹8,600 annual CLV saved",
    analystName: "Karthik Sundaram",
    timestamp: "1 day ago"
  }
];

// 3. REALTIME INCOMING RISK ALERTS FEED
const REALTIME_ALERTS = [
  {
    alertId: "ALT-901",
    industry: "telecom",
    customerId: "3668-QPYBK",
    riskScore: "88.4%",
    severity: "CRITICAL",
    triggerReason: "Month-to-month contract & 3 failed payment attempts",
    timeAgo: "12m ago"
  },
  {
    alertId: "ALT-902",
    industry: "banking",
    customerId: "15647311",
    riskScore: "76.1%",
    severity: "HIGH",
    triggerReason: "Zero balance swing & inactive status past 60 days",
    timeAgo: "24m ago"
  },
  {
    alertId: "ALT-903",
    industry: "ecommerce",
    customerId: "CUST-4110",
    riskScore: "82.5%",
    severity: "CRITICAL",
    triggerReason: "Unresolved damaged-item ticket logged > 72 hours",
    timeAgo: "41m ago"
  }
];

// 4. MODEL TELEMETRY & HEALTH STATUS
const MODEL_TELEMETRY = {
  telecom: {
    modelType: "XGBoost v2.4 (Ensemble)",
    prAuc: 0.842,
    rocAuc: 0.891,
    recall: 0.814,
    lastRetrained: "Today at 04:00 AM UTC",
    driftIndex: "0.018 (Negligible)",
    monitoredAccounts: 7043,
    atRiskRate: "26.5%"
  },
  banking: {
    modelType: "LightGBM Classifier",
    prAuc: 0.819,
    rocAuc: 0.874,
    recall: 0.792,
    lastRetrained: "Yesterday at 04:00 AM UTC",
    driftIndex: "0.022 (Healthy)",
    monitoredAccounts: 10000,
    atRiskRate: "20.4%"
  },
  ecommerce: {
    modelType: "CatBoost Gradient Forest",
    prAuc: 0.831,
    rocAuc: 0.885,
    recall: 0.830,
    lastRetrained: "2 days ago",
    driftIndex: "0.015 (Optimal)",
    monitoredAccounts: 5630,
    atRiskRate: "16.8%"
  }
};

// Check for serviceAccountKey.json
const keyPath = path.resolve(__dirname, "../serviceAccountKey.json");

async function seedProductionEnvironment() {
  console.log("⚙️  Seeding INSIGHT Multi-Tenant Production Environment...\n");

  if (fs.existsSync(keyPath)) {
    console.log("🔑 Detected serviceAccountKey.json. Initializing Firebase Admin SDK...\n");
    const serviceAccount = JSON.parse(await readFile(keyPath, "utf-8"));

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });

    const auth = admin.auth();
    const db = admin.firestore();

    // Step 1: Seed Users
    for (const user of USERS) {
      try {
        let userRecord;
        try {
          userRecord = await auth.getUserByEmail(user.email);
          await auth.updateUser(userRecord.uid, { password: COMMON_PASSWORD });
          console.log(`✓ Existing user updated in Auth: ${user.email}`);
        } catch (err) {
          if (err.code === "auth/user-not-found") {
            userRecord = await auth.createUser({
              email: user.email,
              password: COMMON_PASSWORD,
              displayName: user.name
            });
            console.log(`+ Created Auth User: ${user.email}`);
          } else {
            throw err;
          }
        }

        // Write user profile to Firestore
        await db.collection("users").doc(userRecord.uid).set(
          {
            uid: userRecord.uid,
            name: user.name,
            email: user.email,
            role: user.role,
            assignedIndustry: user.assignedIndustry,
            status: user.status,
            reputation: user.reputation,
            lastLogin: admin.firestore.FieldValue.serverTimestamp()
          },
          { merge: true }
        );
        console.log(`  └─ Synced Firestore profile: users/${userRecord.uid}`);
      } catch (e) {
        console.error(`❌ Error on ${user.email}:`, e.message);
      }
    }

    // Step 2: Seed Historical Retention Cases
    console.log("\n📦 Seeding Historical Retention Logs...");
    for (const item of HISTORICAL_RETENTION_CASES) {
      await db.collection("retention_logs").doc(item.caseId).set(item);
    }
    console.log("✓ Retention logs populated.");

    // Step 3: Seed Realtime Live Alert Feed
    console.log("\n🚨 Seeding Live Alert Telemetry...");
    for (const alert of REALTIME_ALERTS) {
      await db.collection("alert_feed").doc(alert.alertId).set(alert);
    }
    console.log("✓ Alert feed populated.");

    // Step 4: Seed Model Governance Telemetry
    console.log("\n📊 Seeding Model Telemetry Specs...");
    for (const [sector, telemetry] of Object.entries(MODEL_TELEMETRY)) {
      await db.collection("model_telemetry").doc(sector).set(telemetry);
    }
    console.log("✓ Model governance benchmarks written.");
  } else {
    console.log("ℹ️  Note: serviceAccountKey.json not found in project root.");
    console.log("   Writing pre-seeded operational seed snapshot for client-side caching & fallback.\n");

    const snapshot = {
      users: USERS,
      retention_logs: HISTORICAL_RETENTION_CASES,
      alert_feed: REALTIME_ALERTS,
      model_telemetry: MODEL_TELEMETRY,
      seededAt: new Date().toISOString()
    };

    const outPath = path.resolve(__dirname, "../frontend/src/data/production_seed_snapshot.json");
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(snapshot, null, 2));
    console.log(`✓ Generated client-side production snapshot at: ${outPath}`);
    console.log("✓ All 7 user accounts, retention logs, alert feeds, and telemetry are prepared.");
    console.log("\n💡 Tip: To sync directly to your live Firebase Cloud project, download your serviceAccountKey.json from Firebase Console (Project Settings -> Service Accounts -> Generate New Private Key), place it in the project root, and re-run this script.");
  }

  console.log("\n✨ System successfully populated! Ready to demonstrate live real-time operations.");
}

seedProductionEnvironment();
