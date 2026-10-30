import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import InsightLogo from "../components/InsightLogo";
import SuperAdminConsole from "../components/dashboard/SuperAdminConsole";
import IndustryAdminConsole from "../components/dashboard/IndustryAdminConsole";
import AnalystConsole from "../components/dashboard/AnalystConsole";
import { getSectorTheme, SECTOR_THEMES } from "../components/dashboard/dashboardThemes";
import { useDynamicFavicon } from "../hooks/useDynamicFavicon";
import UserAvatar from "../components/common/UserAvatar";
import {
  LogOut,
  Radio,
  Building2,
  ShoppingBag,
  Globe,
} from "lucide-react";

export function Dashboard() {
  const { user, userProfile, logout } = useAuth();
  const { industry: routeIndustry } = useParams();
  const navigate = useNavigate();

  const userRole = userProfile?.role || "INDUSTRY_ANALYST";
  const userAssignedIndustry = userProfile?.assignedIndustry || "telecom";
  const userEmail = (userProfile?.email || user?.email || "").toLowerCase();
  const isSuperAdmin = userRole === "SUPER_ADMIN" || userEmail === "superadmin@insight.com";

  // Active sector view state (Super Admins can toggle between 'global', 'telecom', 'banking', 'ecommerce')
  const [activeSector, setActiveSector] = useState(() => {
    if (isSuperAdmin && routeIndustry) {
      if (routeIndustry === "superadmin" || routeIndustry === "global") return "global";
      return routeIndustry;
    }
    if (isSuperAdmin) return "global";
    const assigned = (userAssignedIndustry || "telecom").toLowerCase();
    return assigned === "bank" ? "banking" : assigned;
  });

  // Dynamically update browser tab favicon and document title based on active sector
  useDynamicFavicon(activeSector);

  // Keep activeSector in sync when userProfile or route changes
  useEffect(() => {
    if (isSuperAdmin) {
      if (routeIndustry === "superadmin" || routeIndustry === "global" || !routeIndustry) {
        setActiveSector("global");
      } else {
        setActiveSector(routeIndustry);
      }
    } else {
      const assigned = (userAssignedIndustry || "telecom").toLowerCase();
      setActiveSector(assigned === "bank" ? "banking" : assigned);
    }
  }, [userRole, userAssignedIndustry, routeIndustry, isSuperAdmin]);

  const currentTheme = getSectorTheme(activeSector);

  const handleSectorTabChange = (sector) => {
    if (sector === "global" || sector === "superadmin") {
      setActiveSector("global");
      navigate("/dashboard/superadmin");
    } else {
      setActiveSector(sector);
      navigate(`/dashboard/${sector}`);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (e) {
      console.warn("Logout notice:", e);
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-black">
      {/* Dynamic Background Ambience */}
      <div
        className="fixed top-0 left-1/4 w-[500px] h-[500px] rounded-full blur-[140px] opacity-10 pointer-events-none transition-all duration-1000"
        style={{ backgroundColor: currentTheme.primary }}
      ></div>

      {/* Unified Enterprise Header */}
      <header className="sticky top-0 z-50 bg-slate-950/85 border-b border-slate-800/80 backdrop-blur-md px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Left: Brand Identity & Subtitle */}
          <div className="flex items-center gap-4">
            <Link to="/" className="inline-flex items-center gap-2.5 hover:opacity-90 transition-opacity">
              <InsightLogo className="w-8 h-8" showText={false} />
              <div className="flex flex-col">
                <span className="font-mono font-black text-white text-lg tracking-widest leading-none">
                  INSIGHT
                </span>
                <span className="text-[8px] font-mono tracking-widest text-cyan-400 uppercase mt-0.5 font-semibold">
                  XAI RETENTION PLATFORM
                </span>
              </div>
            </Link>

            {/* System Health Pulse Badge */}
            <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-400">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-slate-300">FastAPI: <strong className="text-emerald-400 font-semibold">38ms</strong></span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-300">Firestore: <strong className="text-emerald-400 font-semibold">Live</strong></span>
            </div>
          </div>

          {/* Center: Sector Switcher (SUPER_ADMIN Only) or Assigned Sector Indicator (Admins & Analysts) */}
          {isSuperAdmin ? (
            <div className="hidden md:flex items-center p-1 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-mono">
              <button
                onClick={() => handleSectorTabChange("global")}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeSector === "global"
                    ? "bg-indigo-600 text-white font-bold shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Global Matrix</span>
              </button>
              <button
                onClick={() => handleSectorTabChange("telecom")}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeSector === "telecom"
                    ? "bg-cyan-600 text-black font-bold shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                <span>Telecom</span>
              </button>
              <button
                onClick={() => handleSectorTabChange("banking")}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeSector === "banking"
                    ? "bg-emerald-600 text-black font-bold shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Banking</span>
              </button>
              <button
                onClick={() => handleSectorTabChange("ecommerce")}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeSector === "ecommerce"
                    ? "bg-orange-600 text-black font-bold shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>E-Commerce</span>
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-mono">
              <span className="text-slate-400">Assigned Sector:</span>
              <span className="font-bold text-white uppercase tracking-wider">
                {activeSector === "bank" || activeSector === "banking"
                  ? "Banking & FinTech"
                  : activeSector === "ecommerce"
                  ? "E-Commerce"
                  : "Telecommunications"}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                Sector Workspace
              </span>
            </div>
          )}

          {/* Right: Current Authenticated User & Sign Out */}
          <div className="flex items-center gap-3">
            <UserAvatar
              name={userProfile?.name}
              role={userProfile?.role}
              sector={userProfile?.assignedIndustry}
              size="sm"
            />

            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-bold text-white leading-tight truncate max-w-[160px]">
                {userProfile?.name || "Corporate Analyst"}
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                {userRole === "SUPER_ADMIN"
                  ? "Super Admin"
                  : userRole === "INDUSTRY_ADMIN"
                  ? "Domain Admin"
                  : userProfile?.designation || "Lead Retention Strategist"}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 transition-all border border-transparent hover:border-rose-500/30 cursor-pointer"
              title="Sign Out from Console"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 pb-10 space-y-6">
        {/* Conditional Console Rendering based on userProfile.role and activeSector */}
        {userRole === "SUPER_ADMIN" && activeSector === "global" ? (
          <SuperAdminConsole onSelectSector={(s) => handleSectorTabChange(s)} />
        ) : userRole === "INDUSTRY_ADMIN" || userRole === "SUPER_ADMIN" ? (
          <IndustryAdminConsole sector={activeSector} />
        ) : (
          <AnalystConsole
            sector={activeSector || userProfile?.assignedIndustry || "telecom"}
            user={userProfile}
          />
        )}
      </main>
    </div>
  );
}

export default Dashboard;
