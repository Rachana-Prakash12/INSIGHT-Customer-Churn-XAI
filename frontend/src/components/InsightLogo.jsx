import React from "react";

export default function InsightLogo({ 
  className = "w-8 h-8", 
  accentColor = "#0284C7", 
  showText = true, 
  textSize = "text-xl",
  subtitle = "XAI RETENTION PLATFORM"
}) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className={`relative flex items-center justify-center ${className}`}>
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-[0_0_12px_rgba(2,132,199,0.4)]"
        >
          {/* Outer Retention Interception Loop */}
          <path
            d="M 50 10 A 40 40 0 1 1 20 78"
            stroke={accentColor}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray="180 30"
          />
          {/* Inner Trajectory Curve */}
          <path
            d="M 50 24 A 26 26 0 1 0 74 62"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
            strokeOpacity="0.8"
          />
          {/* Focal XAI Aperture / Iris Diamond */}
          <polygon
            points="50,40 60,50 50,60 40,50"
            fill={accentColor}
          />
          <circle cx="50" cy="50" r="3.5" fill="#FFFFFF" />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col text-left">
          <span className={`font-black tracking-widest text-white leading-none ${textSize}`}>
            INSIGHT
          </span>
          <span className="text-[9px] font-mono tracking-widest text-slate-400 uppercase mt-0.5">
            {subtitle}
          </span>
        </div>
      )}
    </div>
  );
}

export { InsightLogo };
