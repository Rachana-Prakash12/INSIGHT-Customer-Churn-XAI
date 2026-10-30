import React from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export const ShapWaterfall = ({ pushFactors = [], bufferFactors = [], baseValue = 0, themeColor = "#0284c7" }) => {
  // Combine top 5 push factors and top 3 buffer factors
  const topPush = pushFactors.slice(0, 5);
  const topBuffer = bufferFactors.slice(0, 3);
  const combined = [...topBuffer, ...topPush];

  const maxAbs = Math.max(...combined.map((f) => Math.abs(f.shap_value || 0)), 0.1);

  return (
    <div className="w-full space-y-2.5">
      <div className="flex justify-between items-center text-xs text-slate-400 pb-1 border-b border-slate-800">
        <span>Factor Name</span>
        <span>SHAP Attribution (Log-Odds Impact)</span>
      </div>

      {combined.map((item, idx) => {
        const val = item.shap_value || 0;
        const isPush = val > 0;
        const widthPct = Math.min((Math.abs(val) / maxAbs) * 100, 100);

        return (
          <div key={idx} className="group relative">
            <div className="flex justify-between items-center text-xs mb-1">
              <span className="font-medium text-slate-200 truncate max-w-[200px]" title={item.feature}>
                {item.feature}
              </span>
              <span className={`font-mono text-[11px] font-semibold flex items-center gap-0.5 ${isPush ? "text-rose-400" : "text-emerald-400"}`}>
                {isPush ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {val > 0 ? `+${val.toFixed(4)}` : val.toFixed(4)}
              </span>
            </div>

            {/* Bar Track */}
            <div className="w-full h-2 rounded-full bg-slate-800/80 overflow-hidden flex items-center">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: isPush ? themeColor : "#10B981",
                  boxShadow: isPush ? `0 0 8px ${themeColor}60` : "0 0 8px rgba(16, 185, 129, 0.4)",
                }}
              ></div>
            </div>
          </div>
        );
      })}

      <div className="pt-2 flex justify-between items-center text-[11px] text-slate-500 border-t border-slate-800/60">
        <span>Model Base Expected Value: <code className="text-slate-400 font-mono">{baseValue.toFixed(4)}</code></span>
        <span className="flex items-center gap-3">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ backgroundColor: themeColor }}></span> Risk Driver</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Loyalty Buffer</span>
        </span>
      </div>
    </div>
  );
};
