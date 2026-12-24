import { useCallback, useEffect, useState } from "react";
import { AuthProvider } from "./app/providers/AuthProvider";
import { resolveRouteAccess } from "./app/routes";
import ProtectedRoute from "./components/common/ProtectedRoute";
import CompleteProfilePage from "./features/auth/pages/CompleteProfilePage";
import DashboardPlaceholderPage from "./features/auth/pages/DashboardPlaceholderPage";
import LoginPage from "./features/auth/pages/LoginPage";
import RegisterPage from "./features/auth/pages/RegisterPage";
import MyListingsPage from "./features/food-listings/pages/MyListingsPage";
import { useAuth } from "./hooks/useAuth";
import AuthLayout from "./layouts/AuthLayout";

function AppContent() {
  const { currentUser, isInitializing } = useAuth();
  const [currentPage, setCurrentPage] = useState(
    () => window.location.pathname
  );

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, "", path);
    }
    setCurrentPage(path);
  }, []);

  useEffect(() => {
    function handlePopState() {
      setCurrentPage(window.location.pathname);
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const resolution = isInitializing
    ? null
    : resolveRouteAccess(currentPage, currentUser);

  // Keep browser URL synchronized with route guards without triggering re-renders.
  useEffect(() => {
    if (resolution && resolution.redirect && window.location.pathname !== resolution.path) {
      window.history.replaceState({}, "", resolution.path);
    }
  }, [resolution]);

  if (isInitializing || !resolution) {
    return (
      <AuthLayout onNavigate={navigate}>
        <div className="auth-status-card">
          <h1>Loading FoodBridge…</h1>
          <p>Checking your session, please wait.</p>
        </div>
      </AuthLayout>
    );
  }

  if (resolution.status === "onboarding") {
    return <CompleteProfilePage onNavigate={navigate} />;
  }

  if (resolution.status === "public") {
    if (resolution.path === "/register") {
      return <RegisterPage onNavigate={navigate} />;
    }
    return <LoginPage onNavigate={navigate} />;
  }

  if (resolution.route) {
    const pageContent =
      resolution.route.path === "/business/listings" ? (
        <MyListingsPage onNavigate={navigate} />
      ) : (
        <DashboardPlaceholderPage
          route={resolution.route}
          onNavigate={navigate}
        />
      );

    return (
      <ProtectedRoute
        allowedRoles={resolution.route.allowedRoles}
        onNavigate={navigate}
      >
        {pageContent}
      </ProtectedRoute>
    );
  }

  return <LoginPage onNavigate={navigate} />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
