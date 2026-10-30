import React from "react";
import { Link } from "react-router-dom";
import InsightLogo from "../components/InsightLogo";
import HeroKineticInsight from "../components/HeroKineticInsight";
import { ArrowRight, BarChart3, Binary, ShieldAlert } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col justify-between selection:bg-cyan-500 selection:text-black">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 px-8 py-4 flex items-center justify-between backdrop-blur-lg bg-[#070B14]/80 sticky top-0 z-50">
        <InsightLogo className="w-9 h-9" accentColor="#0284C7" showText={true} />
        
        <Link
          to="/login"
          className="px-5 py-2.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-sm font-medium border border-slate-700 transition-all flex items-center gap-2 hover:border-cyan-500/50 shadow-sm"
        >
          <span>Sign In to Console</span>
          <ArrowRight className="w-4 h-4 text-cyan-400" />
        </Link>
      </header>

      {/* Main Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <HeroKineticInsight />

        {/* Primary CTA */}
        <div className="mt-8">
          <Link
            to="/login"
            className="px-8 py-3.5 rounded-xl font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black shadow-[0_0_30px_rgba(2,132,199,0.35)] transition-all flex items-center gap-3 text-base hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>Launch Analytics Console</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>

        {/* Core Pillars (Prescriptive Policy Simulator Card Removed) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full mt-16 px-4">
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-4">
              <Binary className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white text-base mb-2">Predictive Precision</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Ensemble gradient-boosted architectures (XGBoost & LightGBM) calibrated for high PR-AUC to pinpoint genuine churn attrition.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white text-base mb-2">Granular TreeSHAP</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Global cohort drivers and local customer-level waterfall attributions detailing the exact behavioral causes behind churn risk.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-4">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white text-base mb-2">Multi-Tenant RBAC</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Three-tier access governance separating Super Admin cross-sector oversight from domain-isolated industry analyst workspaces.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900/80 py-6 text-center text-xs text-slate-500 font-mono">
        Enterprise Environment Protected by Multi-Tenant Firebase RBAC. Authorized Personnel Only.
      </footer>
    </div>
  );
}

export { LandingPage };
