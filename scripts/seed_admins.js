/**
 * INSIGHT Administrative Root Account Seeding Script
 *
 * Seeds initial governance accounts:
 * 1. Super Admin: superadmin@insight.ai (role: "SUPER_ADMIN", assignedIndustry: "all", status: "ACTIVE")
 * 2. Telecom Admin: telecom.admin@insight.ai (role: "INDUSTRY_ADMIN", assignedIndustry: "telecom", status: "ACTIVE")
 * 3. Banking Admin: banking.admin@insight.ai (role: "INDUSTRY_ADMIN", assignedIndustry: "banking", status: "ACTIVE")
 * 4. E-Commerce Admin: ecommerce.admin@insight.ai (role: "INDUSTRY_ADMIN", assignedIndustry: "ecommerce", status: "ACTIVE")
 *
 * Usage:
 *   node scripts/seed_admins.js
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read Firebase config from frontend/.env if available
function loadEnv() {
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

const config = loadEnv();
const DEFAULT_PASSWORD = process.env.ADMIN_SEED_PASSWORD || "InsightAdmin2026!";

const ADMIN_ACCOUNTS = [
  {
    name: "Chief Data Officer (Super Admin)",
    email: "superadmin@insight.ai",
    password: DEFAULT_PASSWORD,
    role: "SUPER_ADMIN",
    assignedIndustry: "all",
    status: "ACTIVE",
    approvedBy: "SYSTEM_ROOT",
  },
  {
    name: "Telecom Retention Lead (Admin)",
    email: "telecom.admin@insight.ai",
    password: DEFAULT_PASSWORD,
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "telecom",
    status: "ACTIVE",
    approvedBy: "SYSTEM_ROOT",
  },
  {
    name: "Banking & FinTech Lead (Admin)",
    email: "banking.admin@insight.ai",
    password: DEFAULT_PASSWORD,
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "banking",
    status: "ACTIVE",
    approvedBy: "SYSTEM_ROOT",
  },
  {
    name: "E-Commerce Lifecycle Lead (Admin)",
    email: "ecommerce.admin@insight.ai",
    password: DEFAULT_PASSWORD,
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "ecommerce",
    status: "ACTIVE",
    approvedBy: "SYSTEM_ROOT",
  },
];

async function seedViaRestApi() {
  console.log("============================================================");
  console.log("  INSIGHT: Initializing Root Administrative Seed");
  console.log(`  Project ID: ${config.projectId}`);
  console.log(`  Default Password: ${DEFAULT_PASSWORD}`);
  console.log("============================================================\n");

  for (const account of ADMIN_ACCOUNTS) {
    try {
      console.log(`Processing [${account.role}] -> ${account.email}...`);

      // 1. Create or verify user in Firebase Auth via REST
      let idToken = null;
      let uid = null;

      const signUpRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${config.apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: account.email,
            password: account.password,
            returnSecureToken: true,
          }),
        }
      );

      const signUpData = await signUpRes.json();

      if (signUpData.error && signUpData.error.message.includes("EMAIL_EXISTS")) {
        console.log(`  -> User exists in Auth. Authenticating to obtain access token...`);
        const signInRes = await fetch(
          `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${config.apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: account.email,
              password: account.password,
              returnSecureToken: true,
            }),
          }
        );
        const signInData = await signInRes.json();
        if (signInData.idToken) {
          idToken = signInData.idToken;
          uid = signInData.localId;
        } else {
          console.warn(`  ! Could not sign in (check password): ${signInData.error?.message}`);
        }
      } else if (signUpData.idToken) {
        idToken = signUpData.idToken;
        uid = signUpData.localId;
        console.log(`  -> Auth user created with UID: ${uid}`);
      } else {
        console.error(`  ! Auth creation error:`, signUpData.error);
      }

      if (!uid) {
        console.warn(`  ! Skipping Firestore sync for ${account.email} due to missing UID.`);
        continue;
      }

      // 2. Write / Overwrite Firestore user document via Firestore REST API
      const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/(default)/documents/users/${uid}`;
      const now = new Date().toISOString();

      const documentFields = {
        fields: {
          uid: { stringValue: uid },
          name: { stringValue: account.name },
          email: { stringValue: account.email },
          role: { stringValue: account.role },
          assignedIndustry: { stringValue: account.assignedIndustry },
          status: { stringValue: account.status },
          approvedBy: { stringValue: account.approvedBy },
          approvedAt: { timestampValue: now },
          createdAt: { timestampValue: now },
        },
      };

      const patchRes = await fetch(firestoreUrl, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(documentFields),
      });

      if (patchRes.ok) {
        console.log(`  ✓ Successfully configured clearance profile in Firestore (status: ACTIVE, role: ${account.role})\n`);
      } else {
        const patchErr = await patchRes.text();
        console.error(`  ! Failed to update Firestore profile: ${patchErr}\n`);
      }
    } catch (err) {
      console.error(`  ! Error processing ${account.email}:`, err.message);
    }
  }

  console.log("============================================================");
  console.log("  Administrative Seeding Completed");
  console.log("  Accounts are ready for sign-in on http://localhost:5173/login");
  console.log("============================================================");
}

seedViaRestApi().catch((err) => {
  console.error("Fatal seeding error:", err);
  process.exit(1);
});
