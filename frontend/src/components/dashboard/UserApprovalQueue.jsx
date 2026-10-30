import React, { useState, useEffect, useMemo } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  Search,
  ExternalLink,
  UserCheck,
  Sparkles,
} from "lucide-react";
import { collection, onSnapshot, doc, updateDoc, setDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { SECTOR_THEMES } from "./dashboardThemes";
import UserAvatar from "../common/UserAvatar";

const DEFAULT_PENDING = [
  {
    uid: "pend_tel_01",
    name: "Suresh Menon",
    email: "suresh.menon@insight.com",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "telecom",
    status: "PENDING_APPROVAL",
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    registeredAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    uid: "pend_bnk_01",
    name: "Deepak Verma",
    email: "deepak.verma@insight.com",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "banking",
    status: "PENDING_APPROVAL",
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    registeredAt: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    uid: "pend_ecom_01",
    name: "Kavita Rao",
    email: "kavita.rao@insight.com",
    role: "INDUSTRY_ANALYST",
    assignedIndustry: "ecommerce",
    status: "PENDING_APPROVAL",
    createdAt: new Date(Date.now() - 3600000 * 14).toISOString(),
    registeredAt: new Date(Date.now() - 3600000 * 14).toISOString(),
  },
];

export default function UserApprovalQueue({ onCountChange }) {
  const [pendingUsers, setPendingUsers] = useState(DEFAULT_PENDING);
  const [sectorFilter, setSectorFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [actionNotice, setActionNotice] = useState(null);

  // Synchronize from localStorage fallback
  const syncFromLocalStorage = (currentPendingList = []) => {
    try {
      const raw = localStorage.getItem("insight_registered_users");
      if (raw) {
        const users = JSON.parse(raw);
        const localPending = Object.values(users).filter(
          (u) => u && typeof u === "object" && u.status === "PENDING_APPROVAL"
        );

        const map = new Map();
        // Base seed pending
        DEFAULT_PENDING.forEach((p) => map.set(p.uid || p.email, p));
        // Live firestore items
        currentPendingList.forEach((p) => map.set(p.uid || p.email, p));
        // Local registered items
        localPending.forEach((p) => map.set(p.uid || p.email, p));

        const merged = Array.from(map.values())
          .filter((u) => u.status === "PENDING_APPROVAL")
          .sort((a, b) => {
            const timeA = new Date(a.createdAt || a.registeredAt || 0).getTime();
            const timeB = new Date(b.createdAt || b.registeredAt || 0).getTime();
            return timeB - timeA;
          });

        setPendingUsers(merged);
        if (onCountChange) onCountChange(merged.length);
        return merged;
      }
    } catch (err) {
      console.warn("Local storage sync notice:", err);
    }
    return currentPendingList;
  };

  useEffect(() => {
    // 1. Initial fallback sync
    syncFromLocalStorage([]);

    // 2. Window event listener for zero-delay local updates
    const handleStorageUpdate = () => syncFromLocalStorage();
    window.addEventListener("insight_users_updated", handleStorageUpdate);

    // 3. Real-Time Firestore Listener on collection(db, "users") without compound query
    let unsubscribe = () => {};
    try {
      const usersColRef = collection(db, "users");
      unsubscribe = onSnapshot(
        usersColRef,
        (snapshot) => {
          const firestorePending = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            // In-memory status filter: Avoids missing compound index errors
            if (data && data.status === "PENDING_APPROVAL") {
              firestorePending.push({ uid: docSnap.id, ...data });
            }
          });

          // In-memory chronological sort (newest first by createdAt)
          firestorePending.sort((a, b) => {
            const timeA = new Date(a.createdAt || a.registeredAt || 0).getTime();
            const timeB = new Date(b.createdAt || b.registeredAt || 0).getTime();
            return timeB - timeA;
          });

          // Merge with local fallback
          syncFromLocalStorage(firestorePending);
        },
        (err) => {
          console.warn("Firestore collection onSnapshot notice (offline mode active):", err.message);
          syncFromLocalStorage([]);
        }
      );
    } catch (err) {
      console.warn("Firestore listener initialization:", err.message);
      syncFromLocalStorage([]);
    }

    return () => {
      window.removeEventListener("insight_users_updated", handleStorageUpdate);
      unsubscribe();
    };
  }, []);

  const handleApprove = async (applicant) => {
    const userId = applicant.uid;
    const approvalPayload = {
      status: "ACTIVE",
      approvedBy: "Dr. Ragaventhiran J (Super Admin)",
      approvedAt: new Date().toISOString(),
      reviewedAt: new Date().toISOString(),
    };

    // 1. Instant Optimistic UI removal
    setPendingUsers((prev) => {
      const updated = prev.filter((u) => (u.uid || u.email) !== (userId || applicant.email));
      if (onCountChange) onCountChange(updated.length);
      return updated;
    });

    setActionNotice({
      type: "success",
      message: `✓ Approved analyst access for ${applicant.name} (${(applicant.assignedIndustry || "telecom").toUpperCase()}). Credentials activated.`,
    });
    setTimeout(() => setActionNotice(null), 4000);

    // 2. Synchronous/Asynchronous Firestore update
    try {
      if (userId) {
        await updateDoc(doc(db, "users", userId), approvalPayload);
      }
    } catch (fsErr) {
      if (userId) {
        setDoc(doc(db, "users", userId), { ...applicant, ...approvalPayload }, { merge: true }).catch(() => {});
      }
    }

    // 3. Update localStorage cache so local status is instantaneously ACTIVE
    try {
      const raw = localStorage.getItem("insight_registered_users");
      const users = raw ? JSON.parse(raw) : {};
      if (userId && users[userId]) users[userId] = { ...users[userId], ...approvalPayload };
      if (applicant.email && users[applicant.email.toLowerCase()]) {
        users[applicant.email.toLowerCase()] = { ...users[applicant.email.toLowerCase()], ...approvalPayload };
      }
      localStorage.setItem("insight_registered_users", JSON.stringify(users));

      // Also update currently authenticated profile if it belongs to this applicant
      const activeRaw = localStorage.getItem("insight_profile");
      if (activeRaw) {
        const activeProf = JSON.parse(activeRaw);
        if (activeProf?.uid === userId || activeProf?.email === applicant.email) {
          localStorage.setItem("insight_profile", JSON.stringify({ ...activeProf, ...approvalPayload }));
        }
      }

      window.dispatchEvent(new Event("insight_users_updated"));
    } catch (e) {
      console.warn("Local storage cache update notice:", e);
    }
  };

  const handleReject = async (applicant) => {
    const userId = applicant.uid;
    const reason = window.prompt(
      `Specify rejection rationale for ${applicant.name}:`,
      "Credentials could not be verified by Super Admin."
    );

    if (reason === null) return; // User cancelled prompt

    const rejectionPayload = {
      status: "REJECTED",
      rejectedBy: "Dr. Ragaventhiran J (Super Admin)",
      rejectedAt: new Date().toISOString(),
      rejectionReason: reason || "Credentials could not be verified by Super Admin.",
      reviewedAt: new Date().toISOString(),
    };

    // 1. Instant Optimistic UI removal
    setPendingUsers((prev) => {
      const updated = prev.filter((u) => (u.uid || u.email) !== (userId || applicant.email));
      if (onCountChange) onCountChange(updated.length);
      return updated;
    });

    setActionNotice({
      type: "error",
      message: `Account clearance rejected for ${applicant.name}.`,
    });
    setTimeout(() => setActionNotice(null), 4000);

    // 2. Firestore update
    try {
      if (userId) {
        await updateDoc(doc(db, "users", userId), rejectionPayload);
      }
    } catch {
      if (userId) {
        setDoc(doc(db, "users", userId), { ...applicant, ...rejectionPayload }, { merge: true }).catch(() => {});
      }
    }

    // 3. Update localStorage cache
    try {
      const raw = localStorage.getItem("insight_registered_users");
      const users = raw ? JSON.parse(raw) : {};
      if (userId && users[userId]) users[userId] = { ...users[userId], ...rejectionPayload };
      if (applicant.email && users[applicant.email.toLowerCase()]) {
        users[applicant.email.toLowerCase()] = { ...users[applicant.email.toLowerCase()], ...rejectionPayload };
      }
      localStorage.setItem("insight_registered_users", JSON.stringify(users));

      const activeRaw = localStorage.getItem("insight_profile");
      if (activeRaw) {
        const activeProf = JSON.parse(activeRaw);
        if (activeProf?.uid === userId || activeProf?.email === applicant.email) {
          localStorage.setItem("insight_profile", JSON.stringify({ ...activeProf, ...rejectionPayload }));
        }
      }

      window.dispatchEvent(new Event("insight_users_updated"));
    } catch (e) {
      console.warn("Local storage cache update notice:", e);
    }
  };

  const filteredPending = useMemo(() => {
    return pendingUsers.filter((p) => {
      const matchesSector = sectorFilter === "all" || p.assignedIndustry === sectorFilter;
      const matchesSearch =
        p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.email?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSector && matchesSearch;
    });
  }, [pendingUsers, sectorFilter, searchQuery]);

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-4">
      {/* Header showing total pending count */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              Analyst Access Approvals
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
              {pendingUsers.length} Pending
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Exclusive Tier-0 clearance control: Only the Global Super Admin (Dr. Ragaventhiran J) can activate analyst credentials.
          </p>
        </div>

        {/* Filter Controls: Sector Tabs & Search */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search applicant..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 font-mono w-44 sm:w-48"
            />
          </div>

          <div className="flex items-center rounded-xl bg-slate-950 p-1 border border-slate-800 text-xs font-mono">
            {["all", "telecom", "banking", "ecommerce"].map((s) => (
              <button
                key={s}
                onClick={() => setSectorFilter(s)}
                className={`px-2.5 py-1 rounded-lg capitalize transition-all cursor-pointer ${
                  sectorFilter === s
                    ? "bg-amber-500 text-black font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {actionNotice && (
        <div
          className={`p-3 rounded-xl text-xs font-mono flex items-center gap-2 border ${
            actionNotice.type === "success"
              ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
              : "bg-rose-500/15 border-rose-500/30 text-rose-300"
          }`}
        >
          {actionNotice.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{actionNotice.message}</span>
        </div>
      )}

      {/* Approvals Table or Empty State */}
      {filteredPending.length === 0 ? (
        <div className="p-10 text-center text-slate-400 font-mono text-xs border border-dashed border-slate-800 rounded-2xl bg-slate-950/40">
          <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2.5" />
          <div className="text-white font-bold text-sm mb-1">Queue Cleared</div>
          <span className="text-slate-400">All analyst registration requests have been cleared.</span>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/80 text-slate-300 font-mono uppercase text-[11px] tracking-wider">
                <th className="py-3 px-3">Applicant Name</th>
                <th className="py-3 px-3">Email Address</th>
                <th className="py-3 px-3">Requested Industry</th>
                <th className="py-3 px-3">Registered Time</th>
                <th className="py-3 px-3 text-right">Decision Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {filteredPending.map((applicant) => {
                const sectorTheme = SECTOR_THEMES[applicant.assignedIndustry] || SECTOR_THEMES.global;
                const formattedDate = applicant.createdAt || applicant.registeredAt
                  ? new Date(applicant.createdAt || applicant.registeredAt).toLocaleString([], {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "Just now";

                return (
                  <tr key={applicant.uid || applicant.email} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <UserAvatar
                          name={applicant.name}
                          role={applicant.role}
                          sector={applicant.assignedIndustry}
                          size="sm"
                        />
                        <div>
                          <div className="text-white font-bold">{applicant.name}</div>
                          <div className="text-[10px] text-slate-400">UID: {applicant.uid?.slice(0, 10)}...</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-slate-300 font-sans">
                      {applicant.email}
                    </td>

                    <td className="py-3.5 px-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold border ${sectorTheme.badge}`}>
                        {applicant.assignedIndustry || "telecom"}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{formattedDate}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleApprove(applicant)}
                          className="py-1.5 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-mono transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
                          title="Grant Super Admin Clearance"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-black" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReject(applicant)}
                          className="py-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-300 border border-slate-700 hover:border-rose-500/40 text-xs font-semibold transition-all cursor-pointer"
                          title="Reject Access"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export { UserApprovalQueue };
