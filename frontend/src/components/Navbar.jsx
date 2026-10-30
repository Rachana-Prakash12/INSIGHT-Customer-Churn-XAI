import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { InsightLogo } from "./InsightLogo";
import { Lock, LogOut, Globe, UserCheck, LayoutDashboard, FileCheck, Award, Users } from "lucide-react";
import UserAvatar from "./common/UserAvatar";


export const Navbar = ({ currentIndustry, onIndustryChange }) => {
  const { userProfile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isSuperAdmin = userProfile?.role === "SUPER_ADMIN";
  const isIndustryAdmin = userProfile?.role === "INDUSTRY_ADMIN";
  const isApprovalsPage = location.pathname.includes("/admin/approvals");
  const isOverviewPage = location.pathname.includes("/admin/overview");

  const industryThemes = {
    telecom: "#0284C7",
    bank: "#059669",
    banking: "#059669",
    ecommerce: "#EA580C",
    all: "#6366F1",
  };

  const activeAccent = isSuperAdmin
    ? industryThemes.all
    : industryThemes[userProfile?.assignedIndustry] || "#0284C7";

  const industries = [
    { id: "telecom", name: "Telecommunications", icon: "📡" },
    { id: "bank", name: "Banking & FinTech", icon: "🏦" },
    { id: "ecommerce", name: "E-Commerce & Retail", icon: "🛍️" },
  ];

  const handleSelectIndustry = (indId) => {
    if (onIndustryChange) {
      onIndustryChange(indId);
    }
    navigate(`/dashboard/${indId}`);
  };

  const getWorkspacePath = () => {
    if (isSuperAdmin) {
      return `/dashboard/${currentIndustry || "telecom"}`;
    }
    const assigned = (userProfile?.assignedIndustry || "telecom").toLowerCase();
    return `/dashboard/${assigned === "banking" ? "bank" : assigned}`;
  };

  return (
    <header className="sticky top-0 z-50 bg-[#07090E]/95 backdrop-blur-md border-b border-slate-800/80 px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Monogram Brand & Primary Nav */}
        <div className="flex items-center gap-6">
          <div
            onClick={() => navigate(isSuperAdmin ? "/admin/overview" : getWorkspacePath())}
            className="cursor-pointer group flex items-center"
          >
            <InsightLogo accentColor={activeAccent} size="sm" />
          </div>

          {/* Navigation Links based on RBAC Tier */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Super Admin Links */}
            {isSuperAdmin && (
              <>
                <button
                  onClick={() => navigate("/superadmin/governance")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    location.pathname === "/superadmin/governance"
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/30 font-semibold"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <Globe className="w-3.5 h-3.5 text-purple-400" /> Global Governance
                </button>

                <button
                  onClick={() => navigate("/admin/overview")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    isOverviewPage
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/30 font-semibold"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-purple-400" /> Macro Telemetry
                </button>
              </>
            )}

            {/* Industry Admin Links */}
            {(isSuperAdmin || isIndustryAdmin) && (
              <>
                <button
                  onClick={() => navigate(`/admin/policies/${currentIndustry || "telecom"}`)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    location.pathname.startsWith("/admin/policies")
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/30 font-semibold"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <FileCheck className="w-3.5 h-3.5 text-purple-400" /> Policy Approvals
                </button>

                <button
                  onClick={() => navigate(`/admin/team/${currentIndustry || "telecom"}`)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    location.pathname.startsWith("/admin/team")
                      ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-semibold"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <Users className="w-3.5 h-3.5 text-cyan-400" /> Strategy Team
                </button>

                <button
                  onClick={() => navigate("/admin/approvals")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    isApprovalsPage
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5 text-amber-400" /> User Approvals
                </button>
              </>
            )}

            {/* Analyst Voting Ledger */}
            <button
              onClick={() => navigate("/analyst/history")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                location.pathname === "/analyst/history"
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-semibold"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              <Award className="w-3.5 h-3.5 text-cyan-400" /> Voting Ledger
            </button>


            {/* Operational Workspace */}
            <button
              onClick={() => navigate(getWorkspacePath())}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                location.pathname.startsWith("/dashboard")
                  ? "bg-sky-500/20 text-sky-300 border border-sky-500/30 font-semibold"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-sky-400" /> ML Workspace
            </button>
          </div>
        </div>


        {/* Center: Sector Switcher (Super Admin) or Locked Badge (Analyst / Industry Admin) */}
        <div className="flex items-center gap-3">
          {isSuperAdmin ? (
            <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-1.5 shadow-sm">
              <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1">
                <Globe className="w-3 h-3 text-sky-400" /> Sector:
              </span>
              <select
                value={currentIndustry || "telecom"}
                onChange={(e) => handleSelectIndustry(e.target.value)}
                className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer"
              >
                {industries.map((ind) => (
                  <option key={ind.id} value={ind.id} className="bg-slate-900 text-white">
                    {ind.icon} {ind.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-700 text-xs font-mono">
              <span className="text-slate-400">Domain:</span>
              <span className="font-bold text-white uppercase tracking-wider">
                {currentIndustry === "bank" || currentIndustry === "banking"
                  ? "Banking & FinTech"
                  : currentIndustry === "ecommerce"
                  ? "E-Commerce"
                  : "Telecommunications"}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                Sector Workspace
              </span>
            </div>
          )}
        </div>

        {/* User Identity & Logout */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <UserAvatar
              name={userProfile?.name || userProfile?.email}
              role={userProfile?.role}
              sector={userProfile?.assignedIndustry || currentIndustry}
              size="sm"
            />
            <div className="hidden md:block text-left">
              <div className="text-xs font-semibold text-white leading-tight">
                {userProfile?.name || userProfile?.email}
              </div>
              <div className="text-[10px] font-mono">
                {isSuperAdmin ? (
                  <span className="text-purple-400 font-bold">SUPER_ADMIN</span>
                ) : isIndustryAdmin ? (
                  <span className="text-amber-400 font-bold">
                    ADMIN: {(userProfile?.assignedIndustry || "telecom").toUpperCase()}
                  </span>
                ) : (
                  <span className="text-sky-400 font-semibold">
                    ANALYST: {(userProfile?.assignedIndustry || "telecom").toUpperCase()}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={logout}
            title="Sign Out of Console"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800/80 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
