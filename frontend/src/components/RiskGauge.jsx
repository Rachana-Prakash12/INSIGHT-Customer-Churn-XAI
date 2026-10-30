import React from "react";

export const RiskGauge = ({ probability, threshold = 0.40, themeColor = "#0284c7" }) => {
  const pct = Math.min(Math.max(probability * 100, 0), 100);
  const radius = 80;
  const circumference = Math.PI * radius; // Half circle (semi-gauge)
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  let riskTier = "LOW RISK";
  let tierColor = "#10B981";
  let tierBg = "rgba(16, 185, 129, 0.15)";
  let tierBorder = "rgba(16, 185, 129, 0.3)";

  if (pct >= 70) {
    riskTier = "CRITICAL CHURN RISK";
    tierColor = "#EF4444";
    tierBg = "rgba(239, 68, 68, 0.15)";
    tierBorder = "rgba(239, 68, 68, 0.3)";
  } else if (pct >= threshold * 100) {
    riskTier = "ELEVATED ATTRITION RISK";
    tierColor = "#F59E0B";
    tierBg = "rgba(245, 158, 11, 0.15)";
    tierBorder = "rgba(245, 158, 11, 0.3)";
  }

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative w-48 h-28 flex items-end justify-center">
        <svg viewBox="0 0 200 110" className="w-full h-full overflow-visible">
          {/* Background Arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="16"
            strokeLinecap="round"
          />

          {/* Zones indicator dots/ticks */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke={tierColor}
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: "stroke-dashoffset 0.8s ease, stroke 0.5s ease" }}
          />
        </svg>

        {/* Center Readout */}
        <div className="absolute bottom-0 flex flex-col items-center">
          <span className="text-3xl font-extrabold font-mono tracking-tight text-white">
            {pct.toFixed(1)}%
          </span>
          <span className="text-[10px] text-slate-400 uppercase tracking-widest -mt-0.5">
            Probability
          </span>
        </div>
      </div>

      <div
        className="mt-3 px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase border flex items-center gap-1.5"
        style={{
          backgroundColor: tierBg,
          color: tierColor,
          borderColor: tierBorder,
        }}
      >
        <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: tierColor }}></span>
        {riskTier}
      </div>
    </div>
  );
};
