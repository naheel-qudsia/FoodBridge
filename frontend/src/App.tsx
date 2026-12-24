import { useCallback, useEffect, useState } from "react";
import { AuthProvider } from "./app/providers/AuthProvider";
import CompleteProfilePage from "./features/auth/pages/CompleteProfilePage";
import DashboardPlaceholderPage from "./features/auth/pages/DashboardPlaceholderPage";
import LoginPage from "./features/auth/pages/LoginPage";
import RegisterPage from "./features/auth/pages/RegisterPage";
import { useAuth } from "./hooks/useAuth";
import AuthLayout from "./layouts/AuthLayout";

function resolveRoute(
  requestedPath: string,
  hasUser: boolean,
  profileCompleted: boolean,
  role: string | undefined,
  accountStatus: string | undefined
): string {
  const needsProfile = hasUser && (!profileCompleted || role === "user");

  if (needsProfile) {
    return "/complete-profile";
  }

  if (requestedPath === "/complete-profile") {
    if (hasUser && accountStatus === "active") return "/dashboard";
    return "/login";
  }

  if (requestedPath === "/pending-approval") {
    if (hasUser && accountStatus === "active") return "/dashboard";
    return "/login";
  }

  if (requestedPath === "/dashboard") {
    if (!hasUser || accountStatus === "deactivated") return "/login";
    return "/dashboard";
  }

  if (
    hasUser &&
    accountStatus === "active" &&
    profileCompleted &&
    (requestedPath === "/login" || requestedPath === "/register")
  ) {
    return "/dashboard";
  }

  return requestedPath;
}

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

  const resolvedPage = isInitializing
    ? currentPage
    : resolveRoute(
        currentPage,
        Boolean(currentUser),
        Boolean(currentUser?.profileCompleted),
        currentUser?.role,
        currentUser?.accountStatus
      );

  // Keep browser URL synchronized with route guards without triggering re-renders.
  useEffect(() => {
    if (!isInitializing && window.location.pathname !== resolvedPage) {
      window.history.replaceState({}, "", resolvedPage);
    }
  }, [isInitializing, resolvedPage]);

  if (isInitializing) {
    return (
      <AuthLayout onNavigate={navigate}>
        <div className="auth-status-card">
          <h1>Loading FoodBridge…</h1>
          <p>Checking your session, please wait.</p>
        </div>
      </AuthLayout>
    );
  }

  if (resolvedPage === "/complete-profile") {
    return <CompleteProfilePage onNavigate={navigate} />;
  }

  if (resolvedPage === "/dashboard") {
    return <DashboardPlaceholderPage onNavigate={navigate} />;
  }

  if (resolvedPage === "/register") {
    return <RegisterPage onNavigate={navigate} />;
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
