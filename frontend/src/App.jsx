import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { PendingApproval } from "./pages/PendingApproval";
import { PendingVerification } from "./pages/PendingVerification";
import { Dashboard } from "./pages/Dashboard";
import { SuperAdminOverview } from "./pages/SuperAdminOverview";
import { UserManagement } from "./pages/admin/UserManagement";
import { PolicyApprovalQueue } from "./pages/admin/PolicyApprovalQueue";
import { IndustryTeamDirectory } from "./pages/admin/IndustryTeamDirectory";
import { ReviewHistory } from "./pages/analyst/ReviewHistory";
import { GlobalGovernance } from "./pages/superadmin/GlobalGovernance";
import { Unauthorized } from "./pages/Unauthorized";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Landing & Authentication Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Super Admin Verification Gateway for Registered Analysts */}
          <Route
            path="/pending-verification"
            element={
              <ProtectedRoute>
                <PendingVerification />
              </ProtectedRoute>
            }
          />
          <Route
            path="/pending-approval"
            element={
              <ProtectedRoute>
                <PendingVerification />
              </ProtectedRoute>
            }
          />

          {/* Strictly Protected Industry Workspaces */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/:industry"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Analyst Personal Voting Record & Reputation Ledger */}

          <Route
            path="/analyst/history"
            element={
              <ProtectedRoute allowedRoles={["INDUSTRY_ANALYST", "INDUSTRY_ADMIN", "SUPER_ADMIN"]}>
                <ReviewHistory />
              </ProtectedRoute>
            }
          />

          {/* Industry Admin Consensus & Execution Approval Queue */}
          <Route
            path="/admin/policies/:industry"
            element={
              <ProtectedRoute allowedRoles={["INDUSTRY_ADMIN", "SUPER_ADMIN"]}>
                <PolicyApprovalQueue />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/policies"
            element={
              <ProtectedRoute allowedRoles={["INDUSTRY_ADMIN", "SUPER_ADMIN"]}>
                <PolicyApprovalQueue />
              </ProtectedRoute>
            }
          />

          {/* Industry Admin Team Competency & Justification Directory */}
          <Route
            path="/admin/team/:industry"
            element={
              <ProtectedRoute allowedRoles={["INDUSTRY_ADMIN", "SUPER_ADMIN"]}>
                <IndustryTeamDirectory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/team"
            element={
              <ProtectedRoute allowedRoles={["INDUSTRY_ADMIN", "SUPER_ADMIN"]}>
                <IndustryTeamDirectory />
              </ProtectedRoute>
            }
          />

          {/* Super Admin Global Governance & Policy Matrix */}
          <Route
            path="/superadmin/governance"
            element={
              <ProtectedRoute requiredRole="SUPER_ADMIN">
                <GlobalGovernance />
              </ProtectedRoute>
            }
          />

          {/* Strictly Protected Super Admin Macro Governance Overview */}
          <Route
            path="/admin/overview"
            element={
              <ProtectedRoute requiredRole="SUPER_ADMIN">
                <SuperAdminOverview />
              </ProtectedRoute>
            }
          />

          {/* Industry Admin & Super Admin User Approval Queue */}
          <Route
            path="/admin/approvals"
            element={
              <ProtectedRoute allowedRoles={["SUPER_ADMIN", "INDUSTRY_ADMIN"]}>
                <UserManagement />
              </ProtectedRoute>
            }
          />

          {/* Fallback to Public Landing Page */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}


export default App;
