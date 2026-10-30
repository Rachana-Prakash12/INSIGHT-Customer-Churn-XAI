import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { auth, db } from "../firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { STATIC_ROSTER } from "../context/AuthContext";
import { ArrowRight, Lock, Mail, AlertCircle, Eye, EyeOff, ShieldCheck } from "lucide-react";

const PRECACHED_PROFILES = {
  "superadmin@insight.com": { role: "SUPER_ADMIN", assignedIndustry: "all", name: "Dr. Ragaventhiran J", status: "ACTIVE" },
  "telecomadmin@insight.com": { role: "INDUSTRY_ADMIN", assignedIndustry: "telecom", name: "Dr. Chatrapathy K", status: "ACTIVE" },
  "bankingadmin@insight.com": { role: "INDUSTRY_ADMIN", assignedIndustry: "banking", name: "Rashmi S", status: "ACTIVE" },
  "ecommerceadmin@insight.com": { role: "INDUSTRY_ADMIN", assignedIndustry: "ecommerce", name: "Akshatha K Patil", status: "ACTIVE" },
  "rachana.telecom@insight.com": { role: "INDUSTRY_ANALYST", assignedIndustry: "telecom", name: "Rachana P", status: "ACTIVE" },
  "rachana.banking@insight.com": { role: "INDUSTRY_ANALYST", assignedIndustry: "banking", name: "Rachana P", status: "ACTIVE" },
  "rachana.ecommerce@insight.com": { role: "INDUSTRY_ANALYST", assignedIndustry: "ecommerce", name: "Rachana P", status: "ACTIVE" },
};

export default function LoginPage() {
  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem("insight_remembered_email") || "";
    } catch {
      return "";
    }
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return !!localStorage.getItem("insight_remembered_email");
    } catch {
      return false;
    }
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from?.pathname;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();

    try {
      // 1. Parallelize Auth with local profile resolution
      const credentialPromise = signInWithEmailAndPassword(auth, cleanEmail, password);
      const precached = PRECACHED_PROFILES[cleanEmail] || STATIC_ROSTER[cleanEmail];

      const userCredential = await credentialPromise;
      const user = userCredential.user;

      // 2. Immediate route destination resolution
      let targetPath = redirectPath || "/dashboard/telecom";
      if (precached) {
        const fullProfile = {
          ...precached,
          uid: user.uid,
          email: user.email,
          status: precached.status || "ACTIVE",
        };
        localStorage.setItem(`insight_profile_${user.uid}`, JSON.stringify(fullProfile));
        localStorage.setItem("insight_profile", JSON.stringify(fullProfile));
        localStorage.setItem("insight_user", JSON.stringify({ uid: user.uid, email: user.email }));

        if (redirectPath) {
          targetPath = redirectPath;
        } else if (precached.role === "SUPER_ADMIN" || cleanEmail.includes("superadmin")) {
          targetPath = "/dashboard/superadmin";
        } else {
          const dest = precached.assignedIndustry === "bank" ? "banking" : (precached.assignedIndustry || "telecom");
          targetPath = `/dashboard/${dest}`;
        }
      }

      // Handle Remember Me persistence
      try {
        if (rememberMe) {
          localStorage.setItem("insight_remembered_email", cleanEmail);
        } else {
          localStorage.removeItem("insight_remembered_email");
        }
      } catch {}

      // 3. Navigate instantly using replace: true to bypass history lag
      navigate(targetPath, { replace: true });

      // 4. Background fetch for fresh profile without blocking the UI transition
      getDoc(doc(db, "users", user.uid))
        .then((snap) => {
          if (snap.exists()) {
            const data = snap.data();
            localStorage.setItem(`insight_profile_${user.uid}`, JSON.stringify(data));
            localStorage.setItem("insight_profile", JSON.stringify(data));
          }
        })
        .catch(() => {});

    } catch (err) {
      console.error("Login failure:", err);
      if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/user-not-found" ||
        err.code === "auth/wrong-password"
      ) {
        setError("Invalid work email or security key.");
      } else if (err.code === "auth/too-many-requests") {
        setError("Too many failed attempts. Please wait 30 seconds.");
      } else {
        setError(err.message || "Invalid work email or security key.");
      }
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-slate-100 relative overflow-hidden font-sans selection:bg-cyan-500 selection:text-black">
      {/* Background Ambience */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        {/* Official INSIGHT Vector Iris Logo Header */}
        <div className="flex justify-center mb-4">
          <Link to="/" className="inline-flex items-center gap-3 select-none hover:opacity-95 transition-opacity">
            <div className="relative flex items-center justify-center w-10 h-10">
              <svg
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full drop-shadow-[0_0_14px_rgba(2,132,199,0.45)]"
              >
                {/* Outer Retention Interception Loop */}
                <path
                  d="M 50 10 A 40 40 0 1 1 20 78"
                  stroke="#0284C7"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray="180 30"
                />
                {/* Inner Trajectory Curve */}
                <path
                  d="M 50 24 A 26 26 0 1 0 74 62"
                  stroke="#FFFFFF"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeOpacity="0.8"
                />
                {/* Focal XAI Aperture Diamond */}
                <polygon
                  points="50,40 60,50 50,60 40,50"
                  fill="#0284C7"
                />
                {/* Center Iris Dot */}
                <circle cx="50" cy="50" r="3.5" fill="#FFFFFF" />
              </svg>
            </div>

            <div className="flex flex-col text-left">
              <span className="font-black tracking-widest text-white leading-none text-2xl font-mono">
                INSIGHT
              </span>
              <span className="text-[9px] font-mono tracking-widest text-cyan-400 uppercase mt-1 font-semibold">
                XAI RETENTION PLATFORM
              </span>
            </div>
          </Link>
        </div>

        <h2 className="text-xl font-bold tracking-tight text-white mt-1">
          Sign In to INSIGHT Console
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Enterprise Multi-Tenant Environment Protected by Firebase RBAC
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4 sm:px-0">
        <div className="bg-slate-900/70 border border-slate-800/90 rounded-2xl p-7 sm:px-9 shadow-2xl backdrop-blur-md">
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Corporate Work Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  placeholder="analyst@insight.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 placeholder:text-slate-500 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition-all font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Security Key / Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 placeholder:text-slate-500 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-slate-700 bg-slate-950 text-cyan-500 focus:ring-1 focus:ring-cyan-500 focus:ring-offset-0 cursor-pointer"
                />
                <span className="text-xs text-slate-400">Remember credentials</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 px-4 rounded-xl text-xs font-semibold text-black bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Authenticate & Access Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Link to Register */}
          <div className="mt-5 pt-4 border-t border-slate-800/80 text-center text-xs text-slate-400">
            <span>Need institutional clearance? </span>
            <Link to="/register" className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors">
              Register for Analyst Clearance
            </Link>
          </div>
        </div>

        <p className="mt-5 text-center text-[11px] text-slate-500 font-mono">
          INSIGHT Console Security Gateway • Institutional Clearance Required
        </p>
      </div>
    </div>
  );
}

export { LoginPage };
