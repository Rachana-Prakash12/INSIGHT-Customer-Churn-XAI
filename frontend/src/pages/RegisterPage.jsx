import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { ArrowLeft, AlertCircle, ShieldAlert } from "lucide-react";
import InsightLogo from "../components/InsightLogo";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    assignedIndustry: "telecom"
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim()) {
      setError("Please enter your full legal name.");
      return;
    }

    if (!formData.email.trim()) {
      setError("Please enter your corporate email.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      // Step 1: Single blocking network call - Firebase Auth creation only
      const userCredential = await createUserWithEmailAndPassword(
        auth, 
        formData.email.trim(), 
        formData.password
      );
      const user = userCredential.user;

      // Step 2: Prepare the pending profile payload
      const userDocRef = doc(db, "users", user.uid);
      const pendingProfile = {
        uid: user.uid,
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        role: "INDUSTRY_ANALYST",
        assignedIndustry: formData.assignedIndustry,
        status: "PENDING_APPROVAL",
        createdAt: new Date().toISOString(),
        registeredAt: new Date().toISOString(),
        approvedBy: null,
        reviewedAt: null,
      };

      // Step 3: INSTANT OPTIMISTIC CACHE (Eliminates the wait time completely)
      localStorage.setItem("insight_user", JSON.stringify({ uid: user.uid, email: user.email }));
      localStorage.setItem("insight_profile", JSON.stringify(pendingProfile));

      // Also persist to registered users map for instant cross-session lookup
      try {
        const raw = localStorage.getItem("insight_registered_users");
        const existing = raw ? JSON.parse(raw) : {};
        existing[user.uid] = pendingProfile;
        existing[pendingProfile.email] = pendingProfile;
        localStorage.setItem("insight_registered_users", JSON.stringify(existing));
        window.dispatchEvent(new Event("insight_users_updated"));
      } catch (err) {
        console.warn("Local cache save notice:", err);
      }

      // Step 4: NON-BLOCKING BACKGROUND FIRESTORE WRITE
      // DO NOT await setDoc! Let Firestore handle network syncing asynchronously.
      setDoc(userDocRef, pendingProfile, { merge: true })
        .catch((err) => console.warn("Background profile sync error:", err.message));

      // Step 5: IMMEDIATE REDIRECT (Instant <300ms response time)
      navigate("/pending-verification", { replace: true });
    } catch (err) {
      console.error("Auth creation failed:", err);
      if (err.code === "auth/email-already-in-use") {
        setError("This work email is already registered.");
      } else if (err.code === "auth/invalid-email") {
        setError("Please enter a valid work email address.");
      } else if (err.code === "auth/weak-password") {
        setError("Password is too weak. Please use at least 6 characters.");
      } else {
        setError(err.message || "Registration failed. Please try again.");
      }
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] flex flex-col justify-center items-center p-6 text-slate-100 font-sans selection:bg-cyan-500 selection:text-black">
      <Link 
        to="/login" 
        className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-xs mb-6 transition-colors font-mono"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Sign In
      </Link>

      <div className="w-full max-w-md bg-slate-900/80 border border-slate-800 p-8 rounded-2xl backdrop-blur-xl shadow-2xl relative overflow-hidden">
        <div className="flex justify-center mb-4">
          <Link to="/" className="inline-block hover:opacity-90 transition-opacity">
            <InsightLogo className="w-10 h-10" showText={false} />
          </Link>
        </div>

        {/* Title updated to Analyst Registration */}
        <h2 className="text-2xl font-bold text-white mb-1 text-center tracking-tight">Analyst Registration</h2>
        <p className="text-xs text-slate-400 text-center mb-6 font-mono">
          Register for sector-level churn intelligence access
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 font-mono">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4 font-mono text-xs">
          <div>
            <label className="text-slate-400 block mb-1">FULL NAME</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Ramesh Kumar"
              className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs font-mono"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">EMAIL ADDRESS</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="ramesh@insight.com"
              className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs font-mono"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">ASSIGNED INDUSTRY</label>
            <select
              value={formData.assignedIndustry}
              onChange={(e) => setFormData({ ...formData, assignedIndustry: e.target.value })}
              className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs font-mono cursor-pointer"
            >
              <option value="telecom">Telecommunications (IBM Telco Cohort)</option>
              <option value="banking">Banking & FinTech (Deposit Retention)</option>
              <option value="ecommerce">E-Commerce & Retail (Shopper Lifecycle)</option>
            </select>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">PASSWORD (MIN 6 CHARACTERS)</label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="••••••••"
              className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs font-mono"
            />
          </div>

          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] flex items-start gap-2 font-mono">
            <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
            <span>New accounts require verification by the Global Super Admin (Dr. Ragaventhiran J) before workspace access is granted.</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-black font-semibold rounded-lg text-xs transition-all shadow-[0_0_20px_rgba(2,132,199,0.3)] disabled:opacity-50 mt-2 font-sans flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                <span>Registering Account...</span>
              </>
            ) : (
              <span>Create Analyst Account</span>
            )}
          </button>
        </form>

        <div className="mt-5 text-center text-xs text-slate-500 font-mono">
          Already have an account?{" "}
          <Link to="/login" className="text-cyan-400 hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export { RegisterPage };
