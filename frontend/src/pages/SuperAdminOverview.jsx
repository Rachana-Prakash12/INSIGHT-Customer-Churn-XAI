import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Navbar } from "../components/Navbar";
import { Shield, Globe, Users, IndianRupee, TrendingUp, ArrowRight, UserCog, Check } from "lucide-react";

export const SuperAdminOverview = () => {
  const [overviewData, setOverviewData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [managedUsers, setManagedUsers] = useState([
    { email: "telecom.lead@enterprise.corp", name: "Telecom Retention Lead", role: "INDUSTRY_ANALYST", assignedIndustry: "telecom" },
    { email: "banking.lead@enterprise.corp", name: "Banking & Asset Lead", role: "INDUSTRY_ANALYST", assignedIndustry: "bank" },
    { email: "retail.lead@enterprise.corp", name: "E-Commerce Growth Lead", role: "INDUSTRY_ANALYST", assignedIndustry: "ecommerce" },
  ]);
  const [savedStatus, setSavedStatus] = useState(null);

  const navigate = useNavigate();
  const backendUrl = import.meta.env.VITE_BACKEND_API_URL || "http://localhost:8000";

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const res = await axios.get(`${backendUrl}/api/cross-industry-overview`);
        setOverviewData(res.data.industries || []);
      } catch (err) {
        console.error("Failed to fetch cross-industry macro telemetry:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOverview();
  }, [backendUrl]);

  const handleRoleReassignment = (email, newInd) => {
    setManagedUsers((prev) =>
      prev.map((u) => (u.email === email ? { ...u, assignedIndustry: newInd } : u))
    );
    setSavedStatus(`Updated clearance for ${email} ➔ ${newInd.toUpperCase()}`);
    setTimeout(() => setSavedStatus(null), 3000);
  };

  const totalCapitalAtRisk = overviewData.reduce((acc, ind) => acc + (ind.at_risk_revenue || 0), 0);
  const totalMonitored = overviewData.reduce((acc, ind) => acc + (ind.total_accounts || 0), 0);
  const avgChurnRate = overviewData.length
    ? overviewData.reduce((acc, ind) => acc + ind.churn_rate, 0) / overviewData.length
    : 0;

  return (
    <div className="min-h-screen bg-[#07090E] text-slate-100 flex flex-col font-sans">
      <Navbar currentIndustry="all" />

      <main className="max-w-7xl w-full mx-auto px-6 py-8 flex-1 space-y-8">
        {/* Header */}
        <div className="glass-panel p-6 border-purple-500/30 relative overflow-hidden bg-gradient-to-r from-purple-950/40 via-slate-900 to-slate-900">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                Cross-Industry Macro Governance & Model Telemetry
              </h1>
              <p className="text-xs text-slate-400">
                Multi-Tenant Oversight • Real-Time Model Drift & Access Control Matrix
              </p>
            </div>
          </div>
        </div>

        {/* Aggregate KPI Ribbon */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="glass-panel p-5 border-slate-800">
            <span className="text-xs text-slate-400 font-semibold flex items-center gap-1.5 mb-1 font-mono">
              <IndianRupee className="w-4 h-4 text-rose-400" /> Aggregate Capital Exposure
            </span>
            <div className="text-3xl font-extrabold font-mono text-white">
              ₹{totalCapitalAtRisk.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Total portfolio value flagged across 3 sectors</p>
          </div>

          <div className="glass-panel p-5 border-slate-800">
            <span className="text-xs text-slate-400 font-semibold flex items-center gap-1.5 mb-1 font-mono">
              <Users className="w-4 h-4 text-sky-400" /> Monitored Account Base
            </span>
            <div className="text-3xl font-extrabold font-mono text-white">{totalMonitored.toLocaleString()}</div>
            <p className="text-[11px] text-slate-400 mt-1">Total active customer records evaluated</p>
          </div>

          <div className="glass-panel p-5 border-slate-800">
            <span className="text-xs text-slate-400 font-semibold flex items-center gap-1.5 mb-1 font-mono">
              <TrendingUp className="w-4 h-4 text-amber-400" /> Weighted Churn Trajectory
            </span>
            <div className="text-3xl font-extrabold font-mono text-amber-400">
              {(avgChurnRate * 100).toFixed(1)}%
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Cross-industry average attrition probability</p>
          </div>
        </div>

        {/* Comparative Sector Cards */}
        <div>
          <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <Globe className="w-4 h-4 text-purple-400" /> Production Sector Deployments
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {overviewData.map((ind, idx) => {
              const borderStyles = {
                telecom: "border-sky-500/30 hover:border-sky-500",
                bank: "border-emerald-500/30 hover:border-emerald-500",
                ecommerce: "border-orange-500/30 hover:border-orange-500",
              };

              return (
                <div
                  key={idx}
                  className={`glass-panel p-6 border transition-all hover:-translate-y-1 ${
                    borderStyles[ind.industry] || "border-slate-800"
                  }`}
                >
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-2xl">{ind.theme?.icon || "📊"}</span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                      PR-AUC: {ind.pr_auc.toFixed(4)}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white mb-1">{ind.name}</h3>
                  <p className="text-xs text-slate-400 mb-4">Model: {ind.champion_model}</p>

                  <div className="space-y-2 py-3 border-y border-slate-800/80 mb-4 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Cohort Churn Rate:</span>
                      <span className="font-bold text-amber-400">{(ind.churn_rate * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Revenue at Risk:</span>
                      <span className="font-bold text-rose-400">
                        {ind.currency_symbol || "₹"}
                        {ind.at_risk_revenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Recall Score:</span>
                      <span className="font-bold text-emerald-400">{(ind.recall * 100).toFixed(1)}%</span>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate(`/dashboard/${ind.industry}`)}
                    className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition-all cursor-pointer"
                  >
                    Enter Workspace <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* User Access & Clearance Management (RBAC) */}
        <div className="glass-panel p-6 border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <UserCog className="w-4 h-4 text-purple-400" /> Analyst Clearance & Domain Assignment Matrix
              </h3>
              <p className="text-xs text-slate-400">
                Grant or restrict analyst access strictly to designated industry pipelines.
              </p>
            </div>

            {savedStatus && (
              <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-3 py-1 rounded-lg flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" /> {savedStatus}
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-950/80 text-slate-300 font-mono uppercase text-[11px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Personnel</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Role Clearance</th>
                  <th className="py-3 px-4">Assigned Industry Workspace</th>
                  <th className="py-3 px-4">Access Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {managedUsers.map((u, i) => (
                  <tr key={i} className="hover:bg-slate-900/30">
                    <td className="py-3 px-4 font-semibold text-white">{u.name}</td>
                    <td className="py-3 px-4 text-slate-400 font-mono">{u.email}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-sky-950 text-sky-400 font-mono text-[10px] font-semibold border border-sky-500/20">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={u.assignedIndustry}
                        onChange={(e) => handleRoleReassignment(u.email, e.target.value)}
                        className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-100 focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer"
                      >
                        <option value="telecom">📡 Telecom</option>
                        <option value="bank">🏦 Banking & FinTech</option>
                        <option value="ecommerce">🛍️ E-Commerce</option>
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-emerald-400 font-medium flex items-center gap-1 text-[11px]">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Active & Locked
                      </span>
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
