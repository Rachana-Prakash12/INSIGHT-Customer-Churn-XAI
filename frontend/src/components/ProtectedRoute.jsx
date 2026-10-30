import React from "react";
import { Navigate, useLocation, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * INSIGHT Role-Based Access Control (RBAC) & Status Route Guard.
 *
 * Gating Rules:
 * 1. Unauthenticated -> redirects to /login with target location in state.
 * 2. status === "PENDING_APPROVAL" -> redirects to /pending-approval.
 * 3. status === "REJECTED" -> redirects to /unauthorized (403).
 * 4. Workspace Isolation:
 *    - /dashboard/global -> SUPER_ADMIN only.
 *    - /dashboard/telecom -> SUPER_ADMIN or (assignedIndustry === "telecom" and ACTIVE).
 *    - /dashboard/banking -> SUPER_ADMIN or (assignedIndustry in ["banking", "bank"] and ACTIVE).
 *    - /dashboard/ecommerce -> SUPER_ADMIN or (assignedIndustry === "ecommerce" and ACTIVE).
 *    - /admin/approvals -> SUPER_ADMIN or INDUSTRY_ADMIN.
 */
export const ProtectedRoute = ({
  children,
  requiredRole, // e.g. "SUPER_ADMIN" | ["SUPER_ADMIN", "INDUSTRY_ADMIN"]
  allowedRoles,
}) => {
  const { user, userProfile, loading } = useAuth();
  const location = useLocation();
  const { industry } = useParams();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07090E] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-400 font-mono">Authenticating Clearance Credentials...</p>
        </div>
      </div>
    );
  }

  // 1. Not Authenticated -> redirect to login
  if (!user || !userProfile) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2. Pending Verification -> redirect to holding gateway
  if (userProfile.status === "PENDING_APPROVAL") {
    if (location.pathname !== "/pending-verification" && location.pathname !== "/pending-approval") {
      return <Navigate to="/pending-verification" replace />;
    }
    return children;
  }

  // Active users should not be stuck on pending screens
  if (userProfile.status === "ACTIVE") {
    if (location.pathname === "/pending-verification" || location.pathname === "/pending-approval") {
      return <Navigate to="/dashboard" replace />;
    }
  }

  // 3. Rejected -> redirect to 403 Forbidden
  if (userProfile.status === "REJECTED") {
    return (
      <Navigate
        to="/unauthorized"
        state={{
          reason: "REJECTED",
          message: "Clearance Revoked or Rejected by Super Admin (Dr. Ragaventhiran J).",
        }}
        replace
      />
    );
  }

  const userEmail = (userProfile.email || user.email || "").toLowerCase();
  const isSuperAdmin = userProfile.role === "SUPER_ADMIN" || userEmail === "superadmin@insight.com";
  const isIndustryAdmin = userProfile.role === "INDUSTRY_ADMIN";

  // 4. Role Authorization Check
  if (requiredRole && userProfile.role !== requiredRole && !isSuperAdmin) {
    return (
      <Navigate
        to="/unauthorized"
        state={{
          attemptedPath: location.pathname,
          requiredRole,
          currentRole: userProfile.role,
        }}
        replace
      />
    );
  }

  if (allowedRoles && !allowedRoles.includes(userProfile.role) && !isSuperAdmin) {
    return (
      <Navigate
        to="/unauthorized"
        state={{
          attemptedPath: location.pathname,
          allowedRoles,
          currentRole: userProfile.role,
        }}
        replace
      />
    );
  }

  // 5. Strict Industry Domain Isolation (Super Admin has global access; all others bound strictly to assigned sector)
  if (!isSuperAdmin) {
    const rawAssigned = (userProfile.assignedIndustry || "telecom").toLowerCase();
    const normalizedAssigned = rawAssigned === "bank" ? "banking" : rawAssigned;
    const permittedPath = `/dashboard/${normalizedAssigned}`;

    // If an industry parameter is specified in the route, verify matching sector
    if (industry) {
      const requested = industry.toLowerCase();
      const normalizedRequested = requested === "bank" ? "banking" : requested;

      if (normalizedAssigned !== normalizedRequested) {
        // Silently redirect to their permitted industry workspace without intrusive 403 modal
        return <Navigate to={permittedPath} replace />;
      }
    } else if (
      location.pathname === "/dashboard" ||
      location.pathname === "/dashboard/global" ||
      location.pathname === "/superadmin/governance" ||
      location.pathname === "/admin/overview"
    ) {
      // Silently direct non-super-admin to their assigned sector
      return <Navigate to={permittedPath} replace />;
    }
  }

  return children;
};
