import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import InsightLogo from "../components/InsightLogo";
import { Clock, RefreshCw, LogOut, ShieldAlert, CheckCircle2, XCircle, ArrowRight } from "lucide-react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

export default function PendingVerification() {
  const { user, userProfile, logout } = useAuth();
  const [checking, setChecking] = useState(false);
  const [statusNotice, setStatusNotice] = useState(null);
  const navigate = useNavigate();

  const sectorLabels = {
    telecom: "Telecommunications (IBM Telco Cohort)",
    banking: "Banking & FinTech (Deposit Retention)",
    ecommerce: "E-Commerce & Retail (Shopper Lifecycle)",
  };

  const assignedIndustry = userProfile?.assignedIndustry || "telecom";
  const industryTitle = sectorLabels[assignedIndustry] || "Multi-Tenant Enterprise";

  const handleCheckStatus = async () => {
    if (!user) {
      navigate("/login", { replace: true });
      return;
    }

    setChecking(true);
    setStatusNotice(null);

    try {
      let currentStatus = null;
      let targetInd = assignedIndustry;
      let updatedData = null;

      // 1. Check Cloud Firestore
      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        if (snap.exists()) {
          updatedData = snap.data();
          currentStatus = updatedData.status;
          if (updatedData.assignedIndustry) targetInd = updatedData.assignedIndustry;
        }
      } catch (fsErr) {
        console.warn("Firestore check notice:", fsErr.message);
      }

      // 2. Fallback to localStorage registered users cache
      if (!currentStatus) {
        try {
          const raw = localStorage.getItem("insight_registered_users");
          if (raw) {
            const users = JSON.parse(raw);
            const localU = users[user.uid] || users[user.email?.toLowerCase()];
            if (localU) {
              currentStatus = localU.status;
              if (localU.assignedIndustry) targetInd = localU.assignedIndustry;
              updatedData = localU;
            }
          }
        } catch {}
      }

      // Also check active profile in memory / storage
      if (!currentStatus && userProfile?.status) {
        currentStatus = userProfile.status;
      }

      if (currentStatus === "ACTIVE") {
        setStatusNotice({
          type: "success",
          message: "Clearance Granted! Your analyst account has been approved by Dr. Ragaventhiran J.",
        });

        // Update local session
        const freshProfile = { ...(userProfile || {}), ...(updatedData || {}), status: "ACTIVE" };
        localStorage.setItem("insight_profile", JSON.stringify(freshProfile));

        // Immediately route to dashboard
        navigate("/dashboard", { replace: true });
      } else if (currentStatus === "REJECTED") {
        setStatusNotice({
          type: "error",
          message: "Account registration was rejected by the Super Admin. Contact security administration.",
        });
      } else {
        setStatusNotice({
          type: "info",
          message: "Clearance Pending: Application is in queue. Awaiting Super Admin review.",
        });
      }
    } catch (err) {
      console.error("Status check error:", err);
      setStatusNotice({
        type: "info",
        message: "Status: PENDING_APPROVAL. Awaiting review by Dr. Ragaventhiran J.",
      });
    } finally {
      setChecking(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] flex flex-col justify-center items-center p-6 text-slate-100 font-sans selection:bg-cyan-500 selection:text-black">
      <div className="w-full max-w-lg bg-slate-900/80 border border-slate-800 p-8 rounded-3xl backdrop-blur-xl shadow-2xl relative overflow-hidden text-center">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Retentive Iris Logo */}
        <div className="flex justify-center mb-4">
          <InsightLogo className="w-12 h-12" showText={false} />
        </div>

        {/* Pulsing Status Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 mb-4 shadow-sm">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
          </span>
          <span>Access Pending Super Admin Clearance</span>
        </div>

        <h1 className="text-2xl font-black tracking-tight text-white mb-2">
          Analyst Verification Gateway
        </h1>

        <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed mb-6 font-sans">
          Your analyst credentials for the <strong className="text-white font-semibold">{industryTitle}</strong> sector have been submitted. For enterprise data security, access requires direct verification by the Global Super Admin (<strong className="text-indigo-400 font-semibold">Dr. Ragaventhiran J</strong>).
        </p>

        {/* Applicant Details Panel */}
        <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 text-left text-xs font-mono space-y-2 mb-6">
          <div className="flex justify-between items-center text-slate-400 border-b border-slate-800/60 pb-2">
            <span>Applicant Name</span>
            <span className="text-white font-bold">{userProfile?.name || user?.displayName || "Analyst Applicant"}</span>
          </div>
          <div className="flex justify-between items-center text-slate-400 border-b border-slate-800/60 pb-2">
            <span>Corporate Email</span>
            <span className="text-slate-200">{userProfile?.email || user?.email || "—"}</span>
          </div>
          <div className="flex justify-between items-center text-slate-400 border-b border-slate-800/60 pb-2">
            <span>Assigned Sector</span>
            <span className="text-cyan-400 font-bold uppercase">{assignedIndustry}</span>
          </div>
          <div className="flex justify-between items-center text-slate-400">
            <span>Submission Timestamp</span>
            <span className="text-slate-400">{userProfile?.registeredAt ? new Date(userProfile.registeredAt).toLocaleString() : "Just now"}</span>
          </div>
        </div>

        {statusNotice && (
          <div
            className={`mb-5 p-3.5 rounded-xl text-xs font-mono flex items-center gap-2 border ${
              statusNotice.type === "success"
                ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                : statusNotice.type === "error"
                ? "bg-rose-500/15 border-rose-500/30 text-rose-300"
                : "bg-amber-500/15 border-amber-500/30 text-amber-300"
            }`}
          >
            {statusNotice.type === "success" && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            {statusNotice.type === "error" && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
            {statusNotice.type === "info" && <Clock className="w-4 h-4 text-amber-400 shrink-0" />}
            <span>{statusNotice.message}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            type="button"
            onClick={handleCheckStatus}
            disabled={checking}
            className="w-full sm:flex-1 py-3 px-4 rounded-xl text-xs font-mono font-bold text-black bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${checking ? "animate-spin" : ""}`} />
            <span>{checking ? "Verifying Status..." : "Check Approval Status"}</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full sm:w-auto py-3 px-5 rounded-xl text-xs font-mono font-semibold text-slate-300 bg-slate-950 hover:bg-slate-800 border border-slate-800 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-slate-400" />
            <span>Sign Out</span>
          </button>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800/80 text-[10px] font-mono text-slate-500 flex items-center justify-between">
          <span>Enterprise Security Protocol</span>
          <span>Access Clearance: Tier-0 Super Admin</span>
        </div>
      </div>
    </div>
  );
}

export { PendingVerification };
