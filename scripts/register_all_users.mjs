import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  updateProfile, 
  signOut 
} from "firebase/auth";
import { getFirestore, doc, setDoc } from "firebase/firestore";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read Firebase config from frontend/.env or use project churn-d46cb defaults
function getFirebaseConfig() {
  const envPath = path.resolve(__dirname, "../frontend/.env");
  const config = {
    apiKey: "AIzaSyB_bkUBF28hrqMp_YWi1xSQDHgVaqtN5Bk",
    authDomain: "churn-d46cb.firebaseapp.com",
    projectId: "churn-d46cb",
    storageBucket: "churn-d46cb.firebasestorage.app",
    messagingSenderId: "840712285613",
    appId: "1:840712285613:web:03b8c6c4e4eada81ffc524",
    measurementId: "G-Y3Q2TQFTDQ"
  };

  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, "utf-8").split("\n");
    for (const line of lines) {
      const match = line.match(/^([^=]+)=(.*)$/);
      if (match) {
        const key = match[1].trim();
        const value = match[2].trim().replace(/^["']|["']$/g, "");
        if (key === "VITE_FIREBASE_API_KEY") config.apiKey = value;
        if (key === "VITE_FIREBASE_AUTH_DOMAIN") config.authDomain = value;
        if (key === "VITE_FIREBASE_PROJECT_ID") config.projectId = value;
        if (key === "VITE_FIREBASE_STORAGE_BUCKET") config.storageBucket = value;
        if (key === "VITE_FIREBASE_MESSAGING_SENDER_ID") config.messagingSenderId = value;
        if (key === "VITE_FIREBASE_APP_ID") config.appId = value;
        if (key === "VITE_FIREBASE_MEASUREMENT_ID") config.measurementId = value;
      }
    }
  }

  return config;
}

const firebaseConfig = getFirebaseConfig();
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const COMMON_PASSWORD = process.env.INSIGHT_PASSWORD || "12345678";

// 34 Total Accounts Directory
export const ALL_USERS = [
  // --- Core Leadership & Domain Admins (4 Accounts) ---
  {
    email: "superadmin@insight.com",
    name: "Dr. Ragaventhiran J",
    role: "SUPER_ADMIN",
    assignedIndustry: "all",
    designation: "Principal Project Guide & Chief AI Officer"
  },
  {
    email: "telecomadmin@insight.com",
    name: "Dr. Chatrapathy K",
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "telecom",
    designation: "Center Lead & Telecom Retention Admin"
  },
  {
    email: "bankingadmin@insight.com",
    name: "Rashmi S",
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "banking",
    designation: "VP Banking & Wealth Retention Lead"
  },
  {
    email: "ecommerceadmin@insight.com",
    name: "Akshatha K Patil",
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "ecommerce",
    designation: "Head of E-Commerce Growth & Retention"
  },

  // --- Telecom Analysts (10 Accounts) ---
  {
    email: "rachana.telecom@insight.com",
    name: "Rachana",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    designation: "Lead Telecom Retention Strategist"
  },
  {
    email: "karthik.telecom@insight.com",
    name: "Karthik Sundaram",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    designation: "Senior Telecom Retention Strategist"
  },
  {
    email: "rohan.telecom@insight.com",
    name: "Rohan Kulkarni",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    designation: "Telecom Churn Analyst"
  },
  {
    email: "sneha.telecom@insight.com",
    name: "Sneha Deshmukh",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    designation: "Telecom Churn Analyst"
  },
  {
    email: "manoj.telecom@insight.com",
    name: "Manoj Hegde",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    designation: "Telecom Risk Analyst"
  },
  {
    email: "divya.telecom@insight.com",
    name: "Divya Bharathi",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    designation: "Telecom Risk Analyst"
  },
  {
    email: "pranav.telecom@insight.com",
    name: "Pranav Bhat",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    designation: "Telecom Retention Specialist"
  },
  {
    email: "shreya.telecom@insight.com",
    name: "Shreya Shetty",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    designation: "Telecom Retention Specialist"
  },
  {
    email: "chethan.telecom@insight.com",
    name: "Chethan Kumar",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    designation: "Network Churn Analyst"
  },
  {
    email: "aishwarya.telecom@insight.com",
    name: "Aishwarya Gowda",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    designation: "Network Churn Analyst"
  },

  // --- Banking Analysts (10 Accounts) ---
  {
    email: "rachana.banking@insight.com",
    name: "Rachana",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    designation: "Lead Wealth Retention Strategist"
  },
  {
    email: "ananya.banking@insight.com",
    name: "Ananya Roy",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    designation: "FinTech Portfolio & Churn Analyst"
  },
  {
    email: "nikhil.banking@insight.com",
    name: "Nikhil Kamath",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    designation: "Wealth Portfolio Analyst"
  },
  {
    email: "pooja.banking@insight.com",
    name: "Pooja Kulkarni",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    designation: "Wealth Portfolio Analyst"
  },
  {
    email: "aditya.banking@insight.com",
    name: "Aditya Joshi",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    designation: "Credit & Deposits Analyst"
  },
  {
    email: "keerthi.banking@insight.com",
    name: "Keerthi Narayanan",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    designation: "Credit & Deposits Analyst"
  },
  {
    email: "sandeep.banking@insight.com",
    name: "Sandeep Varma",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    designation: "FinTech Risk Analyst"
  },
  {
    email: "bhavana.banking@insight.com",
    name: "Bhavana M",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    designation: "FinTech Risk Analyst"
  },
  {
    email: "harish.banking@insight.com",
    name: "Harish Raghavan",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    designation: "Asset Retention Analyst"
  },
  {
    email: "meghna.banking@insight.com",
    name: "Meghna Pai",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    designation: "Asset Retention Analyst"
  },

  // --- E-Commerce Analysts (10 Accounts) ---
  {
    email: "rachana.ecommerce@insight.com",
    name: "Rachana",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "ecommerce",
    designation: "Lead E-Commerce Churn Strategist"
  },
  {
    email: "vikram.ecommerce@insight.com",
    name: "Vikramaditya Rao",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "ecommerce",
    designation: "E-Commerce Customer Lifecycle Analyst"
  },
  {
    email: "niharika.ecommerce@insight.com",
    name: "Niharika Sen",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "ecommerce",
    designation: "Customer Lifecycle Analyst"
  },
  {
    email: "varun.ecommerce@insight.com",
    name: "Varun Teja",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "ecommerce",
    designation: "Customer Lifecycle Analyst"
  },
  {
    email: "tanvi.ecommerce@insight.com",
    name: "Tanvi Murthy",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "ecommerce",
    designation: "Marketplace Retention Analyst"
  },
  {
    email: "kiran.ecommerce@insight.com",
    name: "Kiran Nayak",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "ecommerce",
    designation: "Marketplace Retention Analyst"
  },
  {
    email: "deepika.ecommerce@insight.com",
    name: "Deepika Bellary",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "ecommerce",
    designation: "Delivery & Logistics Analyst"
  },
  {
    email: "rakesh.ecommerce@insight.com",
    name: "Rakesh Poojary",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "ecommerce",
    designation: "Delivery & Logistics Analyst"
  },
  {
    email: "swathi.ecommerce@insight.com",
    name: "Swathi Prabhu",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "ecommerce",
    designation: "Customer Engagement Analyst"
  },
  {
    email: "arvind.ecommerce@insight.com",
    name: "Arvind Swamy",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "ecommerce",
    designation: "Customer Engagement Analyst"
  }
];

// Helper to prevent hanging on Firestore network connection in Node
function withTimeout(promise, timeoutMs = 2500) {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`Firestore request timed out after ${timeoutMs}ms (Firestore API may be disabled or uninitialized in GCP console)`));
    }, timeoutMs);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timer));
}

async function seedAllUsers() {
  console.log("================================================================================");
  console.log("  INSIGHT: Provision 34 Multi-Tenant Persona Accounts into Firebase");
  console.log(`  Project ID: ${firebaseConfig.projectId}`);
  console.log(`  Auth Domain: ${firebaseConfig.authDomain}`);
  console.log(`  Universal Password: "${COMMON_PASSWORD}"`);
  console.log("================================================================================\n");

  let authSuccess = 0;
  let firestoreSuccess = 0;
  const seededProfiles = {};

  for (let i = 0; i < ALL_USERS.length; i++) {
    const acc = ALL_USERS[i];
    const indexStr = `[${i + 1}/${ALL_USERS.length}]`;
    console.log(`${indexStr} Processing ${acc.email} (${acc.name} - ${acc.designation})...`);
    
    try {
      let uid = null;

      // 1. Check or Create in Firebase Auth
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, acc.email, COMMON_PASSWORD);
        uid = userCredential.user.uid;
        await updateProfile(userCredential.user, { displayName: acc.name });
        console.log(`   ✓ [Auth Created] User created with UID: ${uid}`);
        authSuccess++;
      } catch (createErr) {
        if (createErr.code === "auth/email-already-in-use") {
          try {
            const loginCredential = await signInWithEmailAndPassword(auth, acc.email, COMMON_PASSWORD);
            uid = loginCredential.user.uid;
            console.log(`   ✓ [Auth Verified] Successfully signed in with UID: ${uid}`);
            authSuccess++;
          } catch (loginErr) {
            if (loginErr.code === "auth/wrong-password" || loginErr.code === "auth/invalid-credential") {
              try {
                const altCred = await signInWithEmailAndPassword(auth, acc.email, "Password123");
                uid = altCred.user.uid;
                console.log(`   ✓ [Auth Verified (Alt)] Verified with UID: ${uid}`);
                authSuccess++;
              } catch (altErr) {
                console.error(`   ❌ [Auth Sign-In Error]:`, altErr.message);
              }
            } else {
              console.error(`   ❌ [Auth Sign-In Error]:`, loginErr.message);
            }
          }
        } else {
          console.error(`   ❌ [Auth Create Error]:`, createErr.message);
        }
      }

      // 2. Upsert document in Cloud Firestore: users/${uid}
      if (uid) {
        const userDocData = {
          uid,
          email: acc.email,
          name: acc.name,
          role: acc.role,
          assignedIndustry: acc.assignedIndustry,
          status: "ACTIVE",
          designation: acc.designation,
          createdAt: new Date().toISOString()
        };

        seededProfiles[acc.email.toLowerCase()] = userDocData;
        seededProfiles[uid] = userDocData;

        try {
          await withTimeout(setDoc(doc(db, "users", uid), userDocData, { merge: true }), 2500);
          console.log(`   ✓ [Firestore Upserted] Profile saved: users/${uid}`);
          firestoreSuccess++;
        } catch (fsErr) {
          console.warn(`   ⚠️  [Firestore Notice] (${fsErr.message})`);
          console.log(`   ℹ Cached profile locally for zero-interruption authentication.`);
        }
      }

      // 3. Sign out to avoid session locking
      try {
        await signOut(auth);
      } catch {
        // Ignore signout error
      }

    } catch (err) {
      console.error(`   ❌ [Unexpected Error] for ${acc.email}:`, err.message);
    }
  }

  // Save client snapshot cache so offline/local authentication has all 34 profiles
  const snapshotPath = path.resolve(__dirname, "../frontend/src/data/production_seed_snapshot.json");
  try {
    fs.mkdirSync(path.dirname(snapshotPath), { recursive: true });
    let existing = {};
    if (fs.existsSync(snapshotPath)) {
      try { existing = JSON.parse(fs.readFileSync(snapshotPath, "utf-8")); } catch {}
    }
    existing.users_by_email = { ...(existing.users_by_email || {}), ...seededProfiles };
    existing.all_roster = ALL_USERS;
    fs.writeFileSync(snapshotPath, JSON.stringify(existing, null, 2));
    console.log(`\n✓ Synchronized local fallback snapshot: ${snapshotPath}`);
  } catch (e) {
    console.warn("Snapshot write notice:", e.message);
  }

  console.log("\n================================================================================");
  console.log(`  Seeding Complete!`);
  console.log(`  • Auth Accounts Verified/Created: ${authSuccess}/${ALL_USERS.length}`);
  console.log(`  • Cloud Firestore Profiles: ${firestoreSuccess}/${ALL_USERS.length}`);
  console.log(`  • Universal Password: "${COMMON_PASSWORD}"`);
  console.log("================================================================================\n");

  process.exit(0);
}

seedAllUsers().catch((err) => {
  console.error("Fatal error during seeding:", err);
  process.exit(1);
});
