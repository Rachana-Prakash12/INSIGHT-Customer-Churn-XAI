import { auth, db } from "../firebase";
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  updateProfile, 
  signOut 
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

// Universal Password for demo and platform accounts
const COMMON_PASSWORD = "12345678";
const ALT_PASSWORD = "Password123";

export const INDIAN_ACCOUNTS = [
  {
    email: "superadmin@insight.com",
    name: "Dr. Ragaventhiran J",
    role: "SUPER_ADMIN",
    assignedIndustry: "all",
    designation: "Principal Project Guide & Chief AI Officer",
    reputation: { reviewed: 160, approved: 152, alignmentScore: 98.6, tier: "Chief Director" }
  },
  {
    email: "telecomadmin@insight.com",
    name: "Dr. Chatrapathy K",
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "telecom",
    designation: "Center Lead & Telecom Retention Admin",
    reputation: { reviewed: 110, approved: 102, alignmentScore: 96.2, tier: "Domain Executive" }
  },
  {
    email: "bankingadmin@insight.com",
    name: "Rashmi S",
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "banking",
    designation: "VP Banking & Wealth Retention Lead",
    reputation: { reviewed: 98, approved: 91, alignmentScore: 95.0, tier: "Domain Executive" }
  },
  {
    email: "ecommerceadmin@insight.com",
    name: "Akshatha K Patil",
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "ecommerce",
    designation: "Head of E-Commerce Growth & Retention",
    reputation: { reviewed: 85, approved: 79, alignmentScore: 93.4, tier: "Domain Executive" }
  },
  {
    email: "karthik.telecom@insight.com",
    name: "Karthik Sundaram",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    designation: "Senior Telecom Retention Strategist",
    reputation: { reviewed: 52, approved: 47, alignmentScore: 92.1, tier: "Senior Strategist" }
  },
  {
    email: "ananya.banking@insight.com",
    name: "Ananya Roy",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    designation: "FinTech Portfolio & Churn Analyst",
    reputation: { reviewed: 64, approved: 59, alignmentScore: 94.2, tier: "Senior Strategist" }
  },
  {
    email: "vikram.ecommerce@insight.com",
    name: "Vikramaditya Rao",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "ecommerce",
    designation: "E-Commerce Customer Lifecycle Analyst",
    reputation: { reviewed: 44, approved: 39, alignmentScore: 90.8, tier: "Lead Strategist" }
  }
];

export async function seedIndianAccounts(onProgress) {
  const logs = [];
  const log = (msg) => {
    logs.push(msg);
    if (onProgress) onProgress([...logs]);
  };

  log("Starting provisioning for INSIGHT users with Indian team profiles...");

  for (const acc of INDIAN_ACCOUNTS) {
    try {
      let uid;
      try {
        // Attempt login if user already exists
        const res = await signInWithEmailAndPassword(auth, acc.email, COMMON_PASSWORD).catch(async (e) => {
          if (e.code === "auth/wrong-password" || e.code === "auth/invalid-credential") {
            return await signInWithEmailAndPassword(auth, acc.email, ALT_PASSWORD);
          }
          throw e;
        });
        uid = res.user.uid;
        log(`[EXISTS] ${acc.email} is active in Auth.`);
      } catch (authErr) {
        if (
          authErr.code === "auth/user-not-found" || 
          authErr.code === "auth/invalid-credential" ||
          authErr.code === "auth/invalid-email"
        ) {
          try {
            // Create new user in Firebase Auth
            const res = await createUserWithEmailAndPassword(auth, acc.email, COMMON_PASSWORD);
            uid = res.user.uid;
            await updateProfile(res.user, { displayName: acc.name });
            log(`[CREATED] Created Auth user: ${acc.email} (${acc.name})`);
          } catch (createErr) {
            log(`[NOTICE] Firebase Auth registration note for ${acc.email}: ${createErr.message}`);
          }
        } else {
          log(`[NOTICE] Auth note for ${acc.email}: ${authErr.message}`);
        }
      }

      // Write complete role & metadata to Firestore
      if (uid) {
        try {
          await setDoc(doc(db, "users", uid), {
            uid,
            name: acc.name,
            email: acc.email,
            role: acc.role,
            assignedIndustry: acc.assignedIndustry,
            designation: acc.designation,
            status: "ACTIVE",
            reputation: acc.reputation,
            updatedAt: serverTimestamp()
          }, { merge: true });

          log(`[SYNCED] Firestore profile updated: users/${uid}`);
        } catch (fsErr) {
          log(`[FIRESTORE NOTE] Could not sync ${acc.email} to Firestore: ${fsErr.message}`);
        }
      }
    } catch (err) {
      log(`[ERROR] ${acc.email}: ${err.message}`);
    }
  }

  // Seed sample operational historical cases with Indian analyst assignments
  log("Seeding real-time operational retention cases...");
  const operationalCases = [
    {
      id: "CASE-TEL-1042",
      caseId: "CASE-TEL-1042",
      industry: "telecom",
      customerId: "7590-VHVEG",
      churnRisk: 0.86,
      topDriver: "Contract == Month-to-Month (+0.34 SHAP)",
      analystAction: "Approved 1-Year Tariff migration with ₹500 recurring cashback",
      status: "RETAINED",
      financialImpact: "+₹14,200 annual CLV saved",
      analystName: "Karthik Sundaram",
      timestamp: "1 hour ago"
    },
    {
      id: "CASE-BNK-4421",
      caseId: "CASE-BNK-4421",
      industry: "banking",
      customerId: "15634602",
      churnRisk: 0.79,
      topDriver: "IsActiveMember == 0 (+0.41 SHAP)",
      analystAction: "Dedicated Relationship Manager assigned + Zero-fee credit card upgrade",
      status: "RETAINED",
      financialImpact: "+₹1,85,000 balance preserved",
      analystName: "Ananya Roy",
      timestamp: "3 hours ago"
    },
    {
      id: "CASE-ECOM-7890",
      caseId: "CASE-ECOM-7890",
      industry: "ecommerce",
      customerId: "CUST-9921",
      churnRisk: 0.91,
      topDriver: "Complain == 1 & Delivery Delay > 4 days",
      analystAction: "Dispatched instant ₹300 wallet credit & expedited priority dispatch",
      status: "IN_PROGRESS",
      financialImpact: "Awaiting customer response",
      analystName: "Vikramaditya Rao",
      timestamp: "5 hours ago"
    }
  ];

  for (const c of operationalCases) {
    try {
      await setDoc(doc(db, "retention_logs", c.id), c, { merge: true });
    } catch (fsCaseErr) {
      log(`[RETENTION NOTE] ${c.id}: ${fsCaseErr.message}`);
    }
  }

  log("Seeding complete! Log out and sign in with any account.");
  try {
    await signOut(auth);
  } catch {
    // Ignore signout error if not signed in
  }
}
