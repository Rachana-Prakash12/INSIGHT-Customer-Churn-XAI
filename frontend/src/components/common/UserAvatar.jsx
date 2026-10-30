import React from "react";

const SECTOR_STYLES = {
  telecom: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  banking: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  bank: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  ecommerce: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  all: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30"
};

const ROLE_STYLES = {
  SUPER_ADMIN: "bg-indigo-500/20 text-indigo-300 border-indigo-500/40",
  INDUSTRY_ADMIN: "border-slate-700 bg-slate-800 text-slate-200",
  INDUSTRY_ANALYST: "border-slate-800 bg-slate-900 text-slate-300"
};

export default function UserAvatar({ name = "User", role, sector = "telecom", size = "md", className = "" }) {
  // Extract clean initials (e.g., "Dr. Ragaventhiran J" -> "RJ", "Rachana" -> "RA", "Rashmi S" -> "RS")
  const getInitials = (fullName) => {
    if (!fullName) return "U";
    const cleaned = fullName.replace(/^(Dr\.|Mr\.|Ms\.|Mrs\.)\s+/i, "").trim();
    const parts = cleaned.split(" ").filter(Boolean);
    if (parts.length === 0) return "U";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const sizeClasses = {
    sm: "w-8 h-8 text-xs font-semibold",
    md: "w-10 h-10 text-sm font-bold",
    lg: "w-14 h-14 text-base font-bold",
    xl: "w-16 h-16 text-lg font-extrabold"
  };

  const normalizedSector = (sector || "").toLowerCase();
  const styleClass = role === "SUPER_ADMIN" 
    ? ROLE_STYLES.SUPER_ADMIN 
    : (SECTOR_STYLES[normalizedSector] || SECTOR_STYLES.telecom);

  return (
    <div
      className={`inline-flex items-center justify-center rounded-xl border font-mono tracking-wider shadow-inner select-none shrink-0 ${sizeClasses[size] || sizeClasses.md} ${styleClass} ${className}`}
      title={name}
    >
      {getInitials(name)}
    </div>
  );
}
