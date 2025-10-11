import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./contexts/AuthContext";
import Navigation from "./components/Navigation";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import MyCredentialsPage from "./pages/MyCredentialsPage";
import VerifyPage from "./pages/VerifyPage";
import WalletDebugPage from "./pages/WalletDebugPage";
// Institution pages
import EnhancedInstitutionRegistrationPage from "./pages/EnhancedInstitutionRegistrationPage";
import InstitutionDashboard from "./pages/InstitutionDashboard";
import IssueCredentialPage from "./pages/IssueCredentialPage";
import IssuedCredentialsPage from "./pages/IssuedCredentialsPage";
import InstitutionProfilePage from "./pages/InstitutionProfilePage";
import VerificationStatusPage from "./pages/VerificationStatusPage";
// Admin pages
import AdminDashboard from "./pages/AdminDashboard";
import InstitutionManagement from "./pages/InstitutionManagement";
import InstitutionDetailPage from "./pages/InstitutionDetailPage";
import AdminRoute from "./components/AdminRoute";
import "./App.css";

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <div className="App">
            <Navigation />
            <main>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/credentials" element={<MyCredentialsPage />} />
                <Route path="/verify" element={<VerifyPage />} />
                <Route path="/wallet-debug" element={<WalletDebugPage />} />

                {/* Institution Routes */}
                <Route
                  path="/institution/register"
                  element={<EnhancedInstitutionRegistrationPage />}
                />
                <Route
                  path="/institution/dashboard"
                  element={<InstitutionDashboard />}
                />
                <Route
                  path="/institution/profile"
                  element={<InstitutionProfilePage />}
                />
                <Route
                  path="/institution/issue-credential"
                  element={<IssueCredentialPage />}
                />
                <Route
                  path="/institution/issued-credentials"
                  element={<IssuedCredentialsPage />}
                />
                <Route
                  path="/institution/verification-status"
                  element={<VerificationStatusPage />}
                />

                {/* Admin Routes */}
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminDashboard />
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/institutions"
                  element={
                    <AdminRoute>
                      <InstitutionManagement />
                    </AdminRoute>
                  }
                />
                <Route
                  path="/admin/institutions/:institutionId"
                  element={
                    <AdminRoute>
                      <InstitutionDetailPage />
                    </AdminRoute>
                  }
                />
              </Routes>
            </main>
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: "#363636",
                  color: "#fff",
                },
                success: {
                  duration: 3000,
                  style: {
                    background: "#10B981",
                    color: "#fff",
                  },
                },
                error: {
                  duration: 5000,
                  style: {
                    background: "#EF4444",
                    color: "#fff",
                  },
                },
              }}
            />
          </div>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
