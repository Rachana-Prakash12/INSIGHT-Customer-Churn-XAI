import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { auth, db } from "../firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import seedSnapshot from "../data/production_seed_snapshot.json";

const AuthContext = createContext();

export const PRECACHED_PROFILES = {
  "superadmin@insight.com": { role: "SUPER_ADMIN", assignedIndustry: "all", name: "Dr. Ragaventhiran J", status: "ACTIVE" },
  "telecomadmin@insight.com": { role: "INDUSTRY_ADMIN", assignedIndustry: "telecom", name: "Dr. Chatrapathy K", status: "ACTIVE" },
  "bankingadmin@insight.com": { role: "INDUSTRY_ADMIN", assignedIndustry: "banking", name: "Rashmi S", status: "ACTIVE" },
  "ecommerceadmin@insight.com": { role: "INDUSTRY_ADMIN", assignedIndustry: "ecommerce", name: "Akshatha K Patil", status: "ACTIVE" },
  "rachana.telecom@insight.com": { role: "INDUSTRY_ANALYST", assignedIndustry: "telecom", name: "Rachana P", status: "ACTIVE" },
  "rachana.banking@insight.com": { role: "INDUSTRY_ANALYST", assignedIndustry: "banking", name: "Rachana P", status: "ACTIVE" },
  "rachana.ecommerce@insight.com": { role: "INDUSTRY_ANALYST", assignedIndustry: "ecommerce", name: "Rachana P", status: "ACTIVE" },
};

// Instant in-memory profile resolution (eliminates 2-3s Firestore cold-start delay)
export const STATIC_ROSTER = {
  "superadmin@insight.com": {
    name: "Dr. Ragaventhiran J",
    role: "SUPER_ADMIN",
    assignedIndustry: "all",
    designation: "Principal Project Guide & Chief AI Officer",
    reputation: { reviewed: 160, approved: 152, alignmentScore: 98.6, tier: "Chief Director" },
  },
  "telecomadmin@insight.com": {
    name: "Dr. Chatrapathy K",
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "telecom",
    designation: "Center Lead & Telecom Retention Admin",
    reputation: { reviewed: 110, approved: 102, alignmentScore: 96.2, tier: "Domain Executive" },
  },
  "bankingadmin@insight.com": {
    name: "Rashmi S",
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "banking",
    designation: "VP Banking & Wealth Retention Lead",
    reputation: { reviewed: 98, approved: 91, alignmentScore: 95.0, tier: "Domain Executive" },
  },
  "ecommerceadmin@insight.com": {
    name: "Akshatha K Patil",
    role: "INDUSTRY_ADMIN",
    assignedIndustry: "ecommerce",
    designation: "Head of E-Commerce Growth & Retention",
    reputation: { reviewed: 85, approved: 79, alignmentScore: 93.4, tier: "Domain Executive" },
  },
  "rachana.telecom@insight.com": {
    name: "Rachana P",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    designation: "Lead Retention Strategist",
    reputation: { reviewed: 78, approved: 72, alignmentScore: 95.4, tier: "Lead Strategist" },
  },
  "rachana.banking@insight.com": {
    name: "Rachana P",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    designation: "Lead Retention Strategist",
    reputation: { reviewed: 82, approved: 77, alignmentScore: 96.1, tier: "Lead Strategist" },
  },
  "rachana.ecommerce@insight.com": {
    name: "Rachana P",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "ecommerce",
    designation: "Lead Retention Strategist",
    reputation: { reviewed: 69, approved: 65, alignmentScore: 94.8, tier: "Lead Strategist" },
  },
};

// Helper: resolve profile synchronously from local caches and snapshot
function resolveLocalProfile(email, uid) {
  const normEmail = (email || "").toLowerCase().trim();

  // 0. Check uid-specific profile cached in localStorage
  if (uid) {
    try {
      const uidRaw = localStorage.getItem(`insight_profile_${uid}`);
      if (uidRaw) return JSON.parse(uidRaw);
    } catch {}
  }

  // 1. Check primary static / precached rosters
  if (PRECACHED_PROFILES[normEmail]) {
    return { ...PRECACHED_PROFILES[normEmail], email: normEmail, uid: uid || `local_${normEmail}` };
  }
  if (STATIC_ROSTER[normEmail]) {
    return { ...STATIC_ROSTER[normEmail], email: normEmail, uid: uid || `local_${normEmail}`, status: "ACTIVE" };
  }

  // 2. Check snapshot cache (both users_by_email map and arrays)
  if (seedSnapshot?.users_by_email && seedSnapshot.users_by_email[normEmail]) {
    return { ...seedSnapshot.users_by_email[normEmail], email: normEmail, uid: uid || seedSnapshot.users_by_email[normEmail].uid, status: "ACTIVE" };
  }
  if (seedSnapshot?.all_roster && Array.isArray(seedSnapshot.all_roster)) {
    const found = seedSnapshot.all_roster.find((u) => u.email?.toLowerCase() === normEmail);
    if (found) {
      return { ...found, email: normEmail, uid: uid || `roster_${normEmail}`, status: "ACTIVE" };
    }
  }
  if (seedSnapshot?.users && Array.isArray(seedSnapshot.users)) {
    const found = seedSnapshot.users.find((u) => u.email?.toLowerCase() === normEmail);
    if (found) {
      return { ...found, email: normEmail, uid: uid || `roster_${normEmail}`, status: "ACTIVE" };
    }
  }

  // 3. Check registered users map in localStorage
  try {
    const raw = localStorage.getItem("insight_registered_users");
    if (raw) {
      const users = JSON.parse(raw);
      if (users[normEmail]) return users[normEmail];
      if (uid && users[uid]) return users[uid];
    }
  } catch {}

  // 4. Check active cached profile in localStorage if matches
  try {
    const activeRaw = localStorage.getItem("insight_profile");
    if (activeRaw) {
      const activeProf = JSON.parse(activeRaw);
      if (activeProf && (activeProf.email === normEmail || (uid && activeProf.uid === uid))) {
        return activeProf;
      }
    }
  } catch {}

  // 5. Unrecognized user: Default to PENDING_APPROVAL unless Super Admin or Industry Admin
  const isSuper = normEmail.includes("superadmin");
  const isAdmin = normEmail.includes("admin");
  const ind = normEmail.includes("bank") ? "banking" : normEmail.includes("ecommerce") ? "ecommerce" : "telecom";

  return {
    uid: uid || `user_${Date.now()}`,
    email: normEmail,
    name: normEmail.split("@")[0].replace(".", " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    role: isSuper ? "SUPER_ADMIN" : isAdmin ? "INDUSTRY_ADMIN" : "INDUSTRY_ANALYST",
    assignedIndustry: isSuper ? "all" : ind,
    status: isSuper || isAdmin ? "ACTIVE" : "PENDING_APPROVAL",
    designation: isSuper ? "Super Administrator" : isAdmin ? "Domain Administrator" : "Retention Analyst",
  };
}

export function AuthProvider({ children }) {
  // Check localStorage cache to avoid flash of loading
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const cached = localStorage.getItem("insight_user");
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });

  const [userProfile, setUserProfile] = useState(() => {
    try {
      const cachedProfile = localStorage.getItem("insight_profile");
      return cachedProfile ? JSON.parse(cachedProfile) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(() => !currentUser && !userProfile);
  const syncingRef = useRef(false);

  // Set auth persistence to local storage immediately
  useEffect(() => {
    setPersistence(auth, browserLocalPersistence).catch((err) => {
      console.warn("Auth persistence warning:", err.message);
    });
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const userObj = {
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName,
        };
        setCurrentUser(userObj);
        localStorage.setItem("insight_user", JSON.stringify(userObj));

        // 1. INSTANT UNBLOCK: Populate optimistic profile immediately (<50ms)
        const resolved = resolveLocalProfile(fbUser.email, fbUser.uid);
        const optimisticProfile = {
          status: resolved.status || "PENDING_APPROVAL",
          ...resolved,
          uid: fbUser.uid,
          email: fbUser.email,
        };

        setUserProfile(optimisticProfile);
        localStorage.setItem("insight_profile", JSON.stringify(optimisticProfile));
        setLoading(false); // UI renders IMMEDIATELY - no waiting for Firestore!

        // 2. BACKGROUND SYNC: Update from Firestore asynchronously without blocking
        if (!syncingRef.current) {
          syncingRef.current = true;
          const userDocRef = doc(db, "users", fbUser.uid);

          getDoc(userDocRef)
            .then((docSnap) => {
              if (docSnap.exists()) {
                const liveData = docSnap.data();
                setUserProfile((prev) => ({ ...prev, ...liveData }));
                localStorage.setItem("insight_profile", JSON.stringify({ ...optimisticProfile, ...liveData }));
              } else {
                setDoc(userDocRef, optimisticProfile, { merge: true }).catch(() => {});
              }
            })
            .catch((err) => {
              console.warn("Background Firestore sync notice (using cached profile):", err.message);
            })
            .finally(() => {
              syncingRef.current = false;
            });
        }
      } else {
        setCurrentUser(null);
        setUserProfile(null);
        localStorage.removeItem("insight_user");
        localStorage.removeItem("insight_profile");
        localStorage.removeItem("insight_active_session");
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Production Credentials Authentication via Firebase Auth & Firestore with Instant Local Resolution
  const login = async (email, password) => {
    const emailLower = email.trim().toLowerCase();

    // 1. Authenticate with Firebase Auth
    const cred = await signInWithEmailAndPassword(auth, emailLower, password);
    const user = cred.user;

    // 2. Synchronous in-memory / local resolution (<1ms)
    const localProfile = resolveLocalProfile(emailLower, user.uid);
    if (!localProfile) {
      throw new Error("No clearance profile associated with this account.");
    }

    const finalProfile = {
      ...localProfile,
      uid: user.uid,
      email: user.email,
      status: localProfile.status || "ACTIVE",
    };
    const sessionUser = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName || finalProfile.name,
    };

    setCurrentUser(sessionUser);
    setUserProfile(finalProfile);
    localStorage.setItem("insight_user", JSON.stringify(sessionUser));
    localStorage.setItem("insight_profile", JSON.stringify(finalProfile));
    localStorage.setItem(`insight_profile_${user.uid}`, JSON.stringify(finalProfile));
    setLoading(false);

    // 3. Asynchronously sync from / to Firestore without blocking the transition
    getDoc(doc(db, "users", user.uid))
      .then((userDoc) => {
        if (userDoc.exists()) {
          const liveData = userDoc.data();
          const merged = { ...finalProfile, ...liveData };
          setUserProfile(merged);
          localStorage.setItem("insight_profile", JSON.stringify(merged));
          localStorage.setItem(`insight_profile_${user.uid}`, JSON.stringify(merged));
        } else {
          setDoc(doc(db, "users", user.uid), finalProfile, { merge: true }).catch(() => {});
        }
      })
      .catch((fsErr) => {
        console.warn("Background Firestore sync notice:", fsErr.message);
      });

    return { user, profile: finalProfile };
  };

  const logout = async () => {
    localStorage.removeItem("insight_user");
    localStorage.removeItem("insight_profile");
    localStorage.removeItem("insight_active_session");
    setUserProfile(null);
    setCurrentUser(null);
    try {
      await signOut(auth);
    } catch (e) {
      console.warn("Sign out notice:", e);
    }
  };

  // Helper for registering new analysts
  const registerAnalyst = async ({ name, email, password, assignedIndustry }) => {
    const emailLower = email.trim().toLowerCase();
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const newProfile = {
      uid: cred.user.uid,
      name,
      email: emailLower,
      role: "INDUSTRY_ANALYST",
      assignedIndustry,
      status: "PENDING_APPROVAL",
      createdAt: new Date().toISOString(),
    };

    // Save locally and in firestore
    saveStoredUser(newProfile);
    setDoc(doc(db, "users", cred.user.uid), newProfile, { merge: true }).catch(() => {});

    setCurrentUser(cred.user);
    setUserProfile(newProfile);
    localStorage.setItem("insight_user", JSON.stringify({ uid: cred.user.uid, email: emailLower }));
    localStorage.setItem("insight_profile", JSON.stringify(newProfile));
    return { user: cred.user, profile: newProfile };
  };

  const saveStoredUser = (profile) => {
    try {
      const raw = localStorage.getItem("insight_registered_users");
      const users = raw ? JSON.parse(raw) : {};
      users[profile.uid] = profile;
      if (profile.email) users[profile.email.toLowerCase()] = profile;
      localStorage.setItem("insight_registered_users", JSON.stringify(users));
      window.dispatchEvent(new Event("insight_users_updated"));
    } catch (e) {
      console.warn("Storage notice:", e);
    }
  };

  const approveUser = async (targetUid) => {
    const updates = {
      status: "ACTIVE",
      approvedBy: currentUser?.uid || "admin",
      approvedAt: new Date().toISOString(),
    };
    updateDoc(doc(db, "users", targetUid), updates).catch(() => {});
    const raw = localStorage.getItem("insight_registered_users");
    if (raw) {
      const users = JSON.parse(raw);
      if (users[targetUid]) {
        users[targetUid] = { ...users[targetUid], ...updates };
        if (users[targetUid].email) users[users[targetUid].email.toLowerCase()] = users[targetUid];
        localStorage.setItem("insight_registered_users", JSON.stringify(users));
        window.dispatchEvent(new Event("insight_users_updated"));
      }
    }
  };

  const rejectUser = async (targetUid) => {
    const updates = { status: "REJECTED" };
    updateDoc(doc(db, "users", targetUid), updates).catch(() => {});
  };

  return (
    <AuthContext.Provider
      value={{
        user: currentUser,
        currentUser,
        userProfile,
        loading,
        login,
        logout,
        register: registerAnalyst,
        registerAnalyst,
        saveStoredUser,
        approveUser,
        rejectUser,
        STATIC_ROSTER,
        SEEDED_ADMINS: STATIC_ROSTER,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
