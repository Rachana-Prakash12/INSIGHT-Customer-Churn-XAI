import React from "react";
import {
  Activity,
  RotateCcw,
  Archive,
  AlertOctagon,
  CheckCircle2,
  Flame,
} from "lucide-react";
import { getSectorTheme } from "./dashboardThemes";

/**
 * GovernanceTabNav Component
 * Enterprise Unified Navigation Segmented Control
 * Standardized 3-Tab Operational Lifecycle:
 *   1. "Active Intervention Queue" (Ongoing issues)
 *   2. "Remanded Audit Docket" (Admin-remanded cases requiring re-evaluation)
 *   3. "Mitigated Case Archive" (Resolved cases & signed-off audits)
 */
export default function GovernanceTabNav({
  activeTab = "active",
  setActiveTab,
  counts = { active: 0, remanded: 0, mitigated: 0 },
  sector = "telecom",
  subtitle = null,
}) {
  const normSector = (sector === "bank" ? "banking" : sector) || "telecom";
  const theme = getSectorTheme(normSector);

  // Tab configuration
  const tabs = [
    {
      id: "active",
      label: "Active Intervention Queue",
      shortLabel: "Active Queue",
      icon: Activity,
      count: counts.active || 0,
      beacon: true,
      badgeColor: "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30",
      activeBg:
        normSector === "banking"
          ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/30"
          : normSector === "ecommerce"
          ? "bg-amber-500 text-black shadow-lg shadow-amber-500/30"
          : "bg-cyan-500 text-black shadow-lg shadow-cyan-500/30",
    },
    {
      id: "remanded",
      label: "Remanded Audit Docket",
      shortLabel: "Remanded Docket",
      icon: RotateCcw,
      count: counts.remanded || 0,
      beacon: (counts.remanded || 0) > 0,
      badgeColor: (counts.remanded || 0) > 0
        ? "bg-amber-500/25 text-amber-300 border border-amber-500/50 animate-pulse font-black"
        : "bg-slate-800 text-slate-400 border border-slate-700",
      activeBg: "bg-amber-500 text-black shadow-lg shadow-amber-500/30",
    },
    {
      id: "mitigated",
      label: "Mitigated Case Archive",
      shortLabel: "Mitigated Archive",
      icon: Archive,
      count: counts.mitigated || 0,
      beacon: false,
      badgeColor: "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30",
      activeBg: "bg-purple-600 text-white shadow-lg shadow-purple-600/30",
    },
  ];

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-2 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl backdrop-blur-md">
      {/* Segmented Pill Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800/80 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-2.5 cursor-pointer shrink-0 select-none ${
                isActive
                  ? tab.activeBg
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <div className="relative flex items-center justify-center">
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-inherit" : "text-slate-400"}`} />
                {tab.beacon && !isActive && (
                  <span className={`absolute -top-1 -right-1 w-2 h-2 rounded-full ${tab.id === 'remanded' ? 'bg-amber-400 animate-ping' : 'bg-cyan-400 animate-pulse'}`} />
                )}
              </div>

              <span>{tab.label}</span>

              {/* Count Badges */}
              <span
                className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ml-0.5 ${
                  isActive
                    ? "bg-black/25 text-inherit"
                    : tab.badgeColor
                }`}
              >
                {tab.id === "remanded" && tab.count > 0 ? `${tab.count} Remanded` : tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Subtitle / Sector Context */}
      {subtitle && (
        <div className="text-[11px] font-mono text-slate-400 px-3 hidden lg:block">
          {subtitle}
        </div>
      )}
    </div>
  );
}
