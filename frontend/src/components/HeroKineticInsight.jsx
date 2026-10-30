import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Insight3DCanvas from "./Insight3DCanvas";
import { RotateCcw } from "lucide-react";

const ACRONYM_DATA = [
  { char: "I", rest: "nterpretable" },
  { char: "N", rest: "etwork for" },
  { char: "S", rest: "ubscriber" },
  { char: "I", rest: "ntervention &" },
  { char: "G", rest: "rowth in" },
  { char: "H", rest: "igh-churn" },
  { char: "T", rest: "argets" },
];

export default function HeroKineticInsight({ onAnimationComplete }) {
  const [stage, setStage] = useState("expanded"); // 'expanded' | 'compressing' | 'compressed'
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const triggerAnimationSequence = () => {
    setStage("expanded");

    // 1. Show full form for 2 seconds
    const timer1 = setTimeout(() => {
      setStage("compressing");
    }, 2000);

    // 2. Lock into 3D compressed INSIGHT
    const timer2 = setTimeout(() => {
      setStage("compressed");
      if (onAnimationComplete) onAnimationComplete();
    }, 3100);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  };

  useEffect(() => {
    const cleanup = triggerAnimationSequence();
    return cleanup;
  }, []);

  // Mouse tilt for interactive 3D hero effect
  const handleMouseMove = (e) => {
    const { clientX, clientY, currentTarget } = e;
    const { width, height, left, top } = currentTarget.getBoundingClientRect();
    const x = (clientX - left) / width - 0.5;
    const y = (clientY - top) / height - 0.5;
    setMousePosition({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePosition({ x: 0, y: 0 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full min-h-[480px] flex flex-col items-center justify-center overflow-hidden py-12 cursor-default select-none"
      style={{ perspective: 1200 }}
    >
      {/* 3D Canvas Background (Active in compressed state) */}
      <AnimatePresence>
        {stage === "compressed" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="absolute inset-0"
          >
            <Insight3DCanvas activeColor="#0284C7" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Kinetic Typography Stage */}
      <motion.div
        animate={{
          rotateX: stage === "compressed" ? -mousePosition.y * 24 : 0,
          rotateY: stage === "compressed" ? mousePosition.x * 24 : 0,
          translateZ: stage === "compressed" ? 50 : 0,
        }}
        transition={{ type: "spring", stiffness: 120, damping: 18 }}
        className="relative z-10 flex flex-wrap items-center justify-center gap-x-1.5 md:gap-x-2.5 px-4"
        style={{ transformStyle: "preserve-3d" }}
      >
        {ACRONYM_DATA.map((item, index) => (
          <motion.div
            key={index}
            layout
            transition={{
              type: "spring",
              stiffness: 140,
              damping: 18,
              delay: stage === "compressing" ? index * 0.04 : 0,
            }}
            className="flex items-baseline"
          >
            {/* The Capital Anchor Letter (I - N - S - I - G - H - T) */}
            <motion.span
              layout
              className={`font-black tracking-tighter transition-all duration-700 ${
                stage === "compressed"
                  ? "text-7xl sm:text-8xl md:text-9xl bg-clip-text text-transparent bg-gradient-to-b from-white via-slate-100 to-slate-400 drop-shadow-[0_0_35px_rgba(2,132,199,0.65)] hover:drop-shadow-[0_0_50px_rgba(56,189,248,0.9)]"
                  : "text-3xl sm:text-4xl md:text-5xl text-cyan-400 font-mono drop-shadow-[0_0_12px_rgba(6,182,212,0.6)]"
              }`}
            >
              {item.char}
            </motion.span>

            {/* The Collapsing Descriptive Word Tail */}
            <AnimatePresence>
              {stage === "expanded" && (
                <motion.span
                  initial={{ opacity: 0, x: -10, width: 0 }}
                  animate={{ opacity: 1, x: 0, width: "auto" }}
                  exit={{
                    opacity: 0,
                    x: -25,
                    width: 0,
                    filter: "blur(8px)",
                    transition: { duration: 0.6, ease: "easeInOut" },
                  }}
                  className="overflow-hidden whitespace-nowrap text-base sm:text-xl md:text-2xl font-light text-slate-300 mr-2 sm:mr-3 ml-0.5 tracking-normal font-sans"
                >
                  {item.rest}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </motion.div>

      {/* Post-Compression Subtitle & Glow Badges */}
      <AnimatePresence>
        {stage === "compressed" && (
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="relative z-10 mt-6 flex flex-col items-center text-center px-4 max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-950/40 backdrop-blur-md text-xs font-mono text-cyan-300 uppercase tracking-widest mb-4 shadow-lg shadow-cyan-950/50">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              Interpretable Machine Learning & Prescriptive Retention
            </div>

            <p className="max-w-2xl text-slate-300 text-sm sm:text-base leading-relaxed font-normal">
              A cross-industry explainable AI platform bridging predictive churn heuristics,
              local TreeSHAP attribution, and human-in-the-loop simulation consensus.
            </p>

            {/* Subtle Replay Button */}
            <button
              onClick={triggerAnimationSequence}
              title="Replay Kinetic Sequence"
              className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-500 hover:text-cyan-400 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Replay Decryption Sequence
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
