import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ShieldAlert, ArrowLeft, Lock, Building2 } from "lucide-react";

export const Unauthorized = () => {
  const { userProfile } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const attempted = location.state?.attemptedIndustry || "Restricted Area";
  const assigned = userProfile?.assignedIndustry || "telecom";
  const targetRoute = assigned === "all" ? "/admin/overview" : `/dashboard/${assigned}`;

  return (
    <div className="min-h-screen bg-[#0B0F19] flex items-center justify-center p-6 text-white">
      <div className="max-w-md w-full glass-panel p-8 border-rose-500/30 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-amber-500 to-rose-500"></div>

        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-6 mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <h1 className="text-2xl font-bold text-center text-white mb-2">403 Access Intercepted</h1>
        <p className="text-sm text-slate-400 text-center mb-6">
          Role-Based Access Control (RBAC) policy violation. Your security clearance is restricted to your assigned industry workspace.
        </p>

        <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800 space-y-3 mb-6">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400">Authenticated Role:</span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-sky-400 font-semibold border border-sky-500/20">
              {userProfile?.role}
            </span>
          </div>

          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400">Restricted Target:</span>
            <span className="text-rose-400 font-mono font-medium flex items-center gap-1">
              <Lock className="w-3 h-3" /> {attempted.toUpperCase()}
            </span>
          </div>

          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400">Authorized Domain:</span>
            <span className="text-emerald-400 font-medium flex items-center gap-1">
              <Building2 className="w-3 h-3" /> {assigned.toUpperCase()}
            </span>
          </div>
        </div>

        <button
          onClick={() => navigate(targetRoute)}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-semibold text-sm transition-all shadow-lg shadow-sky-600/25"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Authorized Workspace
        </button>
      </div>
    </div>
  );
};
