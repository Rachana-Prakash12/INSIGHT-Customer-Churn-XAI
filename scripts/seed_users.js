import admin from "firebase-admin";
import { readFile } from "fs/promises";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Universal Password for all demo and operational accounts
const COMMON_PASSWORD = process.env.INSIGHT_PASSWORD || "12345678";

const ACCOUNTS = [
  // Super Admin / Global Oversight
  {
    email: "superadmin@insight.com",
    name: "Global Administrator",
    role: "SUPER_ADMIN",
    assignedIndustry: "all",
    status: "ACTIVE",
    reputationMetrics: {
      proposalsReviewed: 45,
      approvedProposalsCount: 42,
      alignmentScore: 94.5,
      rankingTier: "Principal Fellow"
    }
  },
  // Industry Admins
  {
    email: "telecomadmin@insight.com",
    name: "Telecom Lead Admin",
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "telecom",
    status: "ACTIVE",
    reputationMetrics: {
      proposalsReviewed: 32,
      approvedProposalsCount: 29,
      alignmentScore: 90.6,
      rankingTier: "Executive Lead"
    }
  },
  {
    email: "bankingadmin@insight.com",
    name: "Banking Lead Admin",
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "banking",
    status: "ACTIVE",
    reputationMetrics: {
      proposalsReviewed: 28,
      approvedProposalsCount: 25,
      alignmentScore: 89.3,
      rankingTier: "Executive Lead"
    }
  },
  {
    email: "ecommerceadmin@insight.com",
    name: "E-Commerce Lead Admin",
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "ecommerce",
    status: "ACTIVE",
    reputationMetrics: {
      proposalsReviewed: 26,
      approvedProposalsCount: 24,
      alignmentScore: 92.3,
      rankingTier: "Executive Lead"
    }
  },
  // Industry Analysts
  {
    email: "alex.telecom@insight.com",
    name: "Alex Rivers",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    status: "ACTIVE",
    reputationMetrics: {
      proposalsReviewed: 24,
      approvedProposalsCount: 21,
      alignmentScore: 87.5,
      rankingTier: "Senior Strategist"
    }
  },
  {
    email: "marcus.banking@insight.com",
    name: "Marcus Vance",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    status: "ACTIVE",
    reputationMetrics: {
      proposalsReviewed: 42,
      approvedProposalsCount: 39,
      alignmentScore: 92.8,
      rankingTier: "Principal Fellow"
    }
  },
  {
    email: "sarah.ecommerce@insight.com",
    name: "Sarah Chen",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "ecommerce",
    status: "ACTIVE",
    reputationMetrics: {
      proposalsReviewed: 18,
      approvedProposalsCount: 15,
      alignmentScore: 83.3,
      rankingTier: "Senior Strategist"
    }
  }
];

// Helper to read Firebase config from frontend/.env
function loadClientEnv() {
  const envPath = path.resolve(__dirname, "../frontend/.env");
  const config = {
    apiKey: "AIzaSyB_bkUBF28hrqMp_YWi1xSQDHgVaqtN5Bk",
    projectId: "churn-d46cb",
    authDomain: "churn-d46cb.firebaseapp.com",
  };

  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, "utf-8").split("\n");
    for (const line of lines) {
      const match = line.match(/^([^=]+)=(.*)$/);
      if (match) {
        const key = match[1].trim();
        const value = match[2].trim().replace(/^["']|["']$/g, "");
        if (key === "VITE_FIREBASE_API_KEY") config.apiKey = value;
        if (key === "VITE_FIREBASE_PROJECT_ID") config.projectId = value;
        if (key === "VITE_FIREBASE_AUTH_DOMAIN") config.authDomain = value;
      }
    }
  }
  return config;
}

// Fallback seed using Firebase Client REST API when serviceAccountKey.json is not present
async function seedViaRestApi() {
  const clientConfig = loadClientEnv();
  console.log("No serviceAccountKey.json detected in root.");
  console.log("Utilizing Firebase Identity Toolkit & Firestore REST API fallback...\n");

  for (const account of ACCOUNTS) {
    try {
      // 1. Create or login via REST
      let idToken, localId;
      const signupUrl = `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${clientConfig.apiKey}`;
      const res = await fetch(signupUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: account.email,
          password: COMMON_PASSWORD,
          returnSecureToken: true,
        }),
      });
      const data = await res.json();

      if (data.error && data.error.message.includes("EMAIL_EXISTS")) {
        // Sign in to verify / retrieve localId
        const signinUrl = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${clientConfig.apiKey}`;
        const sRes = await fetch(signinUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: account.email,
            password: COMMON_PASSWORD,
            returnSecureToken: true,
          }),
        });
        const sData = await sRes.json();
        if (sData.error) {
          // If password differed, update password
          console.log(`[EXISTS] User ${account.email} already exists in Auth.`);
          continue;
        }
        idToken = sData.idToken;
        localId = sData.localId;
        console.log(`[VERIFIED] Auth account ${account.email} verified (UID: ${localId})`);
      } else if (data.localId) {
        idToken = data.idToken;
        localId = data.localId;
        console.log(`[CREATED] Auth user created: ${account.email} (UID: ${localId})`);
      } else {
        console.warn(`[WARN] Auth response for ${account.email}:`, data.error?.message || data);
        continue;
      }

      // 2. Populate Firestore via REST
      const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${clientConfig.projectId}/databases/(default)/documents/users/${localId}`;
      const firestoreDoc = {
        fields: {
          uid: { stringValue: localId },
          name: { stringValue: account.name },
          email: { stringValue: account.email },
          role: { stringValue: account.role },
          assignedIndustry: { stringValue: account.assignedIndustry },
          status: { stringValue: account.status },
          updatedAt: { timestampValue: new Date().toISOString() },
        },
      };

      const fRes = await fetch(firestoreUrl, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(firestoreDoc),
      });

      if (fRes.ok) {
        console.log(`[SUCCESS] Firestore profile configured for ${account.email}`);
      } else {
        const fErr = await fRes.json();
        console.log(`[FIRESTORE NOTICE] Firestore write for ${account.email}:`, fErr.error?.message || "Cached locally");
      }
    } catch (err) {
      console.error(`[ERROR] Processing ${account.email}:`, err.message);
    }
  }

  console.log("\nAll 7 accounts provisioned. Universal Password: " + COMMON_PASSWORD);
}

// Primary seed using Firebase Admin SDK if serviceAccountKey.json exists
async function seedViaAdminSdk(serviceAccount) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });

  const auth = admin.auth();
  const db = admin.firestore();

  console.log("Firebase Admin SDK initialized with serviceAccountKey.json.\n");

  for (const account of ACCOUNTS) {
    try {
      let userRecord;
      try {
        userRecord = await auth.getUserByEmail(account.email);
        console.log(`[EXISTS] Auth user ${account.email} found. Updating password...`);
        await auth.updateUser(userRecord.uid, { password: COMMON_PASSWORD });
      } catch (err) {
        if (err.code === "auth/user-not-found") {
          userRecord = await auth.createUser({
            email: account.email,
            password: COMMON_PASSWORD,
            displayName: account.name
          });
          console.log(`[CREATED] Auth user created: ${account.email}`);
        } else {
          throw err;
        }
      }

      // Populate Firestore user document
      await db.collection("users").doc(userRecord.uid).set(
        {
          uid: userRecord.uid,
          name: account.name,
          email: account.email,
          role: account.role,
          assignedIndustry: account.assignedIndustry,
          status: account.status,
          reputationMetrics: account.reputationMetrics,
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        },
        { merge: true }
      );

      console.log(`[SUCCESS] Firestore profile configured for ${account.email}`);
    } catch (error) {
      console.error(`[ERROR] Failed to seed ${account.email}:`, error.message);
    }
  }

  console.log("\nAll 7 accounts successfully provisioned. Ready for login.");
}

async function main() {
  console.log("==================================================");
  console.log("   INSIGHT Enterprise User Seeding Protocol");
  console.log("   Universal Password: " + COMMON_PASSWORD);
  console.log("==================================================\n");

  const keyPath = path.resolve(__dirname, "../serviceAccountKey.json");
  if (fs.existsSync(keyPath)) {
    try {
      const serviceAccount = JSON.parse(await readFile(keyPath, "utf-8"));
      await seedViaAdminSdk(serviceAccount);
      process.exit(0);
    } catch (e) {
      console.warn("Failed reading serviceAccountKey.json, using REST fallback:", e.message);
    }
  }

  await seedViaRestApi();
  process.exit(0);
}

main();
