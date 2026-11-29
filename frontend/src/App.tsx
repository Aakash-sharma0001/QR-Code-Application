import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import ErrorBoundary    from "./components/ErrorBoundary";
import SessionManager   from "./components/sessionManager/SessionManager";
import ProtectedRoute   from "./components/ProtectedRoute";
import Layout           from "./components/layout/Layout";

// Auth
import AuthPage         from "./components/auth/AuthPage";

// Dashboard pages (all protected)
import DashboardPage        from "./pages/DashboardPage";
import ManageProfilesPage   from "./pages/ManageProfilesPage";
import MyQRCodesPage        from "./pages/MyQRCodesPage";
import GenerateQRPage       from "./pages/GenerateQRPage";
import EmergencyProfilePage from "./pages/EmergencyProfilePage";

// Public page — no auth needed (QR scan landing)
import PublicEmergencyPage  from "./pages/PublicEmergencyPage";

// ── Placeholder for pages not yet implemented ─────────────────────────────────
function PlaceholderPage({ name }: { name: string }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", height: "60vh", gap: 12,
      color: "var(--text-secondary)",
    }}>
      <div style={{ fontSize: 40 }}>🚧</div>
      <div style={{ fontSize: 18, fontWeight: 500, color: "var(--text-primary)" }}>{name}</div>
      <div style={{ fontSize: 14 }}>Coming soon</div>
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        {/*
          SessionManager watches for inactivity (25 min warning, 5 min logout)
          and JWT expiry. It only activates on protected routes.
        */}
        <SessionManager>
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            closeOnClick
            pauseOnHover
          />

          <Routes>
            {/* ── PUBLIC: Auth page (login / register / otp) ── */}
            <Route path="/" element={<AuthPage />} />

            {/* ── PUBLIC: Emergency profile scan page (no auth) ── */}
            <Route path="/scan/:uuid" element={<PublicEmergencyPage />} />

            {/*
              ── PROTECTED: All dashboard routes ──
              ProtectedRoute checks isTokenValid() → redirects to "/" if false.
              Layout renders Sidebar + Header + <Outlet />.
            */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              {/* /dashboard */}
              <Route path="dashboard"    element={<DashboardPage />} />

              <Route
                path="manage-profiles"
                element={<ManageProfilesPage />}
              />

              {/* /my-qr-codes */}
              <Route path="my-qr-codes"  element={<MyQRCodesPage />} />

              {/* /generate-qr */}
              <Route path="generate-qr"  element={<GenerateQRPage />} />

              {/* /profile */}
              <Route path="profile"      element={<EmergencyProfilePage />} />

              {/* /print-center */}
              <Route path="print-center" element={<PlaceholderPage name="Print Center" />} />

              {/* /activity */}
              <Route path="activity"     element={<PlaceholderPage name="Activity" />} />

              {/* /settings */}
              <Route path="settings"     element={<PlaceholderPage name="Settings" />} />
            </Route>

            {/* Catch-all → redirect to login */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SessionManager>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
