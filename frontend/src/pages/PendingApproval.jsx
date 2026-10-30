import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { InsightLogo } from "../components/InsightLogo";
import { Clock, RefreshCw, LogOut, ShieldAlert, CheckCircle2 } from "lucide-react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

export const PendingApproval = () => {
  const { user, userProfile, logout } = useAuth();
  const [checking, setChecking] = useState(false);
  const [checkMessage, setCheckMessage] = useState(null);
  const navigate = useNavigate();

  const sectorLabels = {
    telecom: "Telecommunications (IBM Telco Cohort)",
    banking: "Banking & FinTech (Deposit Retention)",
    ecommerce: "E-Commerce & Retail (Shopper Lifecycle)",
  };

  const sectorAdmins = {
    telecom: "Telecom Industry Admin",
    banking: "Banking Industry Admin",
    ecommerce: "E-Commerce Industry Admin",
  };

  const assignedIndustry = userProfile?.assignedIndustry || "telecom";

  const handleRefreshStatus = async () => {
    if (!user) return;
    setChecking(true);
    setCheckMessage(null);
    try {
      let status = null;
      let targetInd = assignedIndustry;

      // 1. Try Firestore
      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        if (snap.exists()) {
          const data = snap.data();
          status = data.status;
          targetInd = data.assignedIndustry;
        }
      } catch (fsErr) {
        console.warn("Firestore status check notice:", fsErr);
      }

      // 2. Check local store if not found or offline
      if (!status) {
        try {
          const raw = localStorage.getItem("insight_registered_users");
          if (raw) {
            const users = JSON.parse(raw);
            const localU = users[user.uid] || users[user.email?.toLowerCase()];
            if (localU) {
              status = localU.status;
              targetInd = localU.assignedIndustry;
            }
          }
        } catch {
          // ignore
        }
      }

      if (status === "ACTIVE") {
        setCheckMessage("Approval confirmed! Redirecting to your assigned workspace...");
        setTimeout(() => {
          const indParam = targetInd === "banking" ? "bank" : targetInd || "telecom";
          navigate(`/dashboard/${indParam}`, { replace: true });
        }, 1200);
        return;
      } else if (status === "REJECTED") {
        setCheckMessage("Registration request was rejected. Please contact your sector administrator.");
      } else {
        setCheckMessage("Status is still pending verification by your sector administrator.");
      }
    } catch (e) {
      console.error("Error refreshing status:", e);
      setCheckMessage("Unable to connect to verification services. Please retry shortly.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07090E] flex flex-col justify-center py-12 px-6 text-white relative overflow-hidden">
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        <div className="flex justify-center mb-6">
          <InsightLogo accentColor="#F59E0B" size="lg" />
        </div>

        <div className="glass-panel p-8 border-amber-500/30 relative shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto mb-4">
            <Clock className="w-7 h-7 animate-pulse" />
          </div>

          <h1 className="text-xl font-bold text-white mb-2">Registration Pending Approval</h1>
          <p className="text-xs text-slate-400 mb-6 leading-relaxed">
            Your application has been received and queued for security review by the{" "}
            <strong className="text-amber-400">{sectorAdmins[assignedIndustry] || "Sector Administrator"}</strong>.
          </p>

          <div className="bg-slate-900/80 rounded-xl p-4 border border-slate-800 text-left text-xs space-y-2.5 mb-6">
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Applicant:</span>
              <span className="font-semibold text-white">{userProfile?.name || "Analyst Applicant"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Registered Email:</span>
              <span className="font-mono text-slate-300">{user?.email}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Requested Sector:</span>
              <span className="font-bold text-sky-400">{sectorLabels[assignedIndustry] || assignedIndustry}</span>
            </div>
            <div className="flex justify-between items-center pt-1 border-t border-slate-800">
              <span className="text-slate-500">Clearance Status:</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-950 text-amber-400 border border-amber-500/30 font-mono text-[10px] font-bold">
                PENDING_APPROVAL
              </span>
            </div>
          </div>

          {checkMessage && (
            <div className="mb-4 p-3 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200">
              {checkMessage}
            </div>
          )}

          <div className="space-y-2.5">
            <button
              onClick={handleRefreshStatus}
              disabled={checking}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition-all cursor-pointer border border-slate-700 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checking ? "animate-spin" : ""}`} />
              {checking ? "Checking Approval..." : "Check Status Now"}
            </button>

            <button
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        <p className="mt-6 text-xs text-slate-500">
          INSIGHT Access Gatekeeper • Once approved by your Sector Admin, access will unlock automatically.
        </p>
      </div>
    </div>
  );
};
