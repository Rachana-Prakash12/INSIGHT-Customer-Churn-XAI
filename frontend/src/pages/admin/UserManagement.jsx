import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../../components/Navbar";
import { useAuth } from "../../context/AuthContext";
import { collection, onSnapshot, query } from "firebase/firestore";
import { db } from "../../firebase";
import {
  ShieldCheck,
  UserCheck,
  UserX,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Users,
  Filter,
} from "lucide-react";

export const UserManagement = () => {
  const { userProfile, approveUser, rejectUser } = useAuth();
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sectorFilter, setSectorFilter] = useState("all");
  const [actionInProgress, setActionInProgress] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const navigate = useNavigate();
  const isSuperAdmin = userProfile?.role === "SUPER_ADMIN";
  const adminIndustry = userProfile?.assignedIndustry || "telecom";

  // Load and merge users from Firestore and local storage
  const syncUsers = (firestoreUsers = []) => {
    let localUsers = [];
    try {
      const raw = localStorage.getItem("insight_registered_users");
      if (raw) {
        const parsed = JSON.parse(raw);
        // Only take entries with uid to avoid duplicate email key lookups
        localUsers = Object.values(parsed).filter((u) => u && u.uid && u.email);
      }
    } catch (e) {
      console.warn("Could not read local users:", e);
    }

    // Merge: Firestore users take precedence if present
    const map = new Map();
    localUsers.forEach((u) => map.set(u.uid, u));
    firestoreUsers.forEach((u) => map.set(u.id || u.uid, { id: u.id || u.uid, ...u }));

    setUsersList(Array.from(map.values()));
    setLoading(false);
  };

  // Real-time Firestore listener + local storage event listener
  useEffect(() => {
    const q = query(collection(db, "users"));
    let latestFsUsers = [];

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const users = [];
        snapshot.forEach((doc) => {
          users.push({ id: doc.id, ...doc.data() });
        });
        latestFsUsers = users;
        syncUsers(latestFsUsers);
      },
      (error) => {
        console.warn("Firestore user sync notice (using local store):", error);
        syncUsers(latestFsUsers);
      }
    );

    const handleLocalUpdate = () => {
      syncUsers(latestFsUsers);
    };

    window.addEventListener("insight_users_updated", handleLocalUpdate);
    syncUsers();

    return () => {
      unsubscribe();
      window.removeEventListener("insight_users_updated", handleLocalUpdate);
    };
  }, []);

  const handleApprove = async (targetUid, userName) => {
    setActionInProgress(targetUid);
    setFeedback(null);
    try {
      await approveUser(targetUid);
      setFeedback({ type: "success", text: `Approved access for ${userName}. Account is now ACTIVE.` });
    } catch (err) {
      console.error("Approval error:", err);
      setFeedback({ type: "error", text: "Failed to approve user. Check permissions." });
    } finally {
      setActionInProgress(null);
    }
  };

  const handleReject = async (targetUid, userName) => {
    setActionInProgress(targetUid);
    setFeedback(null);
    try {
      await rejectUser(targetUid);
      setFeedback({ type: "warning", text: `Access request for ${userName} has been REJECTED.` });
    } catch (err) {
      console.error("Rejection error:", err);
      setFeedback({ type: "error", text: "Failed to reject user. Check permissions." });
    } finally {
      setActionInProgress(null);
    }
  };

  // Filter based on admin role
  // Industry Admin only sees users within their sector
  // Super Admin sees all sectors and can filter
  const visibleUsers = usersList.filter((u) => {
    if (!isSuperAdmin) {
      const assigned = (u.assignedIndustry || "").toLowerCase();
      const adminInd = adminIndustry.toLowerCase();
      return (
        (assigned === adminInd || (assigned === "bank" && adminInd === "banking") || (assigned === "banking" && adminInd === "bank")) &&
        u.role !== "SUPER_ADMIN"
      );
    }
    if (sectorFilter !== "all") {
      return u.assignedIndustry?.toLowerCase() === sectorFilter.toLowerCase();
    }
    return true;
  });

  const pendingRequests = visibleUsers.filter((u) => u.status === "PENDING_APPROVAL");
  const activeAnalysts = visibleUsers.filter((u) => u.status === "ACTIVE" && u.role === "INDUSTRY_ANALYST");

  return (
    <div className="min-h-screen bg-[#07090E] text-slate-100 flex flex-col font-sans">
      <Navbar currentIndustry={isSuperAdmin ? "all" : adminIndustry} />

      <main className="max-w-7xl w-full mx-auto px-6 py-8 flex-1 space-y-8">
        {/* Header Ribbon */}
        <div className="glass-panel p-6 border-slate-800 bg-gradient-to-r from-slate-900 via-slate-900 to-[#121826]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                  User Clearance & Registration Approval Queue
                </h1>
                <p className="text-xs text-slate-400">
                  {isSuperAdmin
                    ? "Super Admin Master Governance • Cross-Industry Verification Portal"
                    : `${adminIndustry.toUpperCase()} Sector Administration • Verification Queue`}
                </p>
              </div>
            </div>

            {/* Sector Filter for Super Admin */}
            {isSuperAdmin && (
              <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-1.5 text-xs">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-400 font-semibold">Filter Sector:</span>
                <select
                  value={sectorFilter}
                  onChange={(e) => setSectorFilter(e.target.value)}
                  className="bg-transparent text-white font-bold focus:outline-none cursor-pointer"
                >
                  <option value="all" className="bg-slate-900 text-white">All Sectors</option>
                  <option value="telecom" className="bg-slate-900 text-white">Telecommunications</option>
                  <option value="banking" className="bg-slate-900 text-white">Banking & FinTech</option>
                  <option value="ecommerce" className="bg-slate-900 text-white">E-Commerce</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {feedback && (
          <div
            className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
              feedback.type === "success"
                ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-300"
                : feedback.type === "warning"
                ? "bg-amber-950/40 border-amber-500/30 text-amber-300"
                : "bg-rose-950/40 border-rose-500/30 text-rose-300"
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Pending Requests Section */}
        <div className="glass-panel p-6 border-amber-500/30">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400" />
                Pending Verification Requests
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-amber-950 text-amber-400 border border-amber-500/30">
                  {pendingRequests.length} Waiting
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Review analyst identities before provisioning access to sensitive cohort telemetry.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="py-8 text-center text-xs text-slate-500">
              Synchronizing with Firestore security records...
            </div>
          ) : pendingRequests.length === 0 ? (
            <div className="p-8 rounded-xl bg-slate-900/40 border border-dashed border-slate-800 text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-500/60 mx-auto mb-2" />
              <p className="text-xs font-medium text-slate-300">Approval Queue Cleared</p>
              <p className="text-[11px] text-slate-500 mt-1">
                No pending analyst registration requests awaiting review.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-950/80 text-slate-300 font-mono uppercase text-[11px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Applicant Name</th>
                    <th className="py-3 px-4">Work Email</th>
                    <th className="py-3 px-4">Requested Sector</th>
                    <th className="py-3 px-4">Registered On</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Verification Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-200">
                  {pendingRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-900/40">
                      <td className="py-3 px-4 font-semibold text-white">{req.name}</td>
                      <td className="py-3 px-4 font-mono text-slate-400">{req.email}</td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-sky-300 border border-slate-700 uppercase">
                          {req.assignedIndustry}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-500">
                        {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : "Recent"}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-400 border border-amber-500/30">
                          PENDING_APPROVAL
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => handleApprove(req.id, req.name)}
                          disabled={actionInProgress === req.id}
                          className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-all cursor-pointer disabled:opacity-50 inline-flex items-center gap-1 shadow-sm"
                        >
                          <UserCheck className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => handleReject(req.id, req.name)}
                          disabled={actionInProgress === req.id}
                          className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-rose-900/60 text-slate-400 hover:text-rose-300 border border-slate-700 font-semibold text-xs transition-all cursor-pointer disabled:opacity-50 inline-flex items-center gap-1"
                        >
                          <UserX className="w-3.5 h-3.5" /> Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Active Analysts Roster */}
        <div className="glass-panel p-6 border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-400" />
                Active Sector Analysts
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                  {activeAnalysts.length} Authorized
                </span>
              </h2>
              <p className="text-xs text-slate-400">Personnel authorized to conduct operational customer retention</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-950/80 text-slate-300 font-mono uppercase text-[11px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Sector Workspace</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Approved By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {activeAnalysts.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-900/30">
                    <td className="py-3 px-4 font-semibold text-white">{u.name}</td>
                    <td className="py-3 px-4 font-mono text-slate-400">{u.email}</td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-emerald-300 border border-slate-700 uppercase">
                        {u.assignedIndustry}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-emerald-400 font-medium flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> ACTIVE
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500 text-[11px]">
                      {u.approvedBy || "SYSTEM_ROOT"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};
