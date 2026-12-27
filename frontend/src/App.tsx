
import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { AuthProvider } from "./app/providers/AuthProvider";
import { resolveRouteAccess } from "./app/routes";

import ProtectedRoute from "./components/common/ProtectedRoute";

import CompleteProfilePage from "./features/auth/pages/CompleteProfilePage";
import DashboardPlaceholderPage from "./features/auth/pages/DashboardPlaceholderPage";
import LoginPage from "./features/auth/pages/LoginPage";
import RegisterPage from "./features/auth/pages/RegisterPage";

import LandingPage from "./features/landing/pages/LandingPage";
import PublicLayout from "./layouts/PublicLayout";

import MyListingsPage from "./features/food-listings/pages/MyListingsPage";
import BrowseListingsPage from "./features/food-listings/pages/BrowseListingsPage";

import MyRequestsPage from "./features/donation-requests/pages/MyRequestsPage";
import IncomingRequestsPage from "./features/donation-requests/pages/IncomingRequestsPage";

import MessagesPage from "./features/messages/pages/MessagesPage";
import PickupManagementPage from "./features/pickup-schedules/pages/PickupManagementPage";
import CollectionHistoryPage from "./features/collection-confirmations/pages/CollectionHistoryPage";

import UserProfilePage from "./features/users/pages/UserProfilePage";
import BusinessProfilePage from "./features/businesses/pages/BusinessProfilePage";
import ReceivingOrganizationProfilePage from "./features/receiving-organizations/pages/ReceivingOrganizationProfilePage";

import { useAuth } from "./hooks/useAuth";
import AuthLayout from "./layouts/AuthLayout";
import DashboardLayout from "./layouts/DashboardLayout";

<<<<<<< ours
// Admin pages
import AdminDashboardPage from "./features/admin/pages/AdminDashboardPage";
import AdminAccountsPage from "./features/admin/pages/AdminAccountsPage";
import AdminListingsPage from "./features/admin/pages/AdminListingsPage";
import AdminMessagesPage from "./features/admin/pages/AdminMessagesPage";
=======
import AdminDashboardPage from "./features/admin/pages/AdminDashboardPage";
import AdminMessagesPage from "./features/admin/pages/AdminMessagesPage";
import AdminAuditPage from "./features/admin/pages/AdminAuditPage";
import AdminAccountsPage from "./features/admin/pages/AdminAccountsPage";
import FoodNeedsPage from "./features/food-needs/FoodNeedsPage";
import LandingPage from "./features/landing/pages/LandingPage";
>>>>>>> theirs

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

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  const resolution = isInitializing
    ? null
    : resolveRouteAccess(currentPage, currentUser);

  useEffect(() => {
    if (
      resolution &&
      resolution.redirect &&
      window.location.pathname !== resolution.path
    ) {
      window.history.replaceState({}, "", resolution.path);
      setCurrentPage(resolution.path);
    }
  }, [resolution]);

  if (isInitializing || !resolution) {
    return (
      <AuthLayout onNavigate={navigate}>
        <div className="auth-status-card">
          <h1>Loading FoodBridge...</h1>
          <p>Checking your session, please wait.</p>
        </div>
      </AuthLayout>
    );
  }

  if (resolution.status === "onboarding") {
    return <CompleteProfilePage onNavigate={navigate} />;
  }

  if (resolution.status === "public") {
    if (resolution.path === "/") return <LandingPage onNavigate={navigate} />;
    if (resolution.path === "/register") {
      return <RegisterPage onNavigate={navigate} />;
    }

    if (resolution.path === "/") {
      return (
        <PublicLayout onNavigate={navigate}>
          <LandingPage onNavigate={navigate} />
        </PublicLayout>
      );
    }

    return <LoginPage onNavigate={navigate} />;
  }

  if (resolution.route) {
    const route = resolution.route;

    let page: ReactNode;

    switch (route.path) {
<<<<<<< ours
      // ==========================================
      // ADMIN ROUTES
      // ==========================================

      case "/admin":
        page = (
          <DashboardLayout
            title={route.title}
            activePath={route.path}
            onNavigate={navigate}
          >
            <AdminDashboardPage onNavigate={navigate} />
          </DashboardLayout>
        );
        break;

      case "/admin/accounts":
        page = (
          <DashboardLayout
            title={route.title}
            activePath={route.path}
            onNavigate={navigate}
          >
            <AdminAccountsPage />
          </DashboardLayout>
        );
        break;

      case "/admin/listings":
        page = (
          <DashboardLayout
            title={route.title}
            activePath={route.path}
            onNavigate={navigate}
          >
            <AdminListingsPage onNavigate={navigate} />
          </DashboardLayout>
        );
        break;

      case "/admin/messages":
        page = (
          <DashboardLayout
            title={route.title}
            activePath={route.path}
            onNavigate={navigate}
          >
            <AdminMessagesPage />
          </DashboardLayout>
        );
        break;

      // ==========================================
      // BUSINESS ROUTES
      // ==========================================

=======
      case "/admin":
      case "/admin/accounts":
      case "/admin/messages":
      case "/admin/audit":
        page = <DashboardLayout title={route.title} activePath={route.path} onNavigate={navigate}>{route.path === "/admin" ? <AdminDashboardPage onNavigate={navigate} /> : route.path === "/admin/messages" ? <AdminMessagesPage /> : route.path === "/admin/audit" ? <AdminAuditPage /> : <AdminAccountsPage />}</DashboardLayout>;
        break;
      case "/business/food-needs":
      case "/organization/food-needs":
        page = <DashboardLayout title={route.title} activePath={route.path} onNavigate={navigate}><FoodNeedsPage business={route.path.startsWith("/business")} /></DashboardLayout>;
        break;
>>>>>>> theirs
      case "/business/listings":
        page = <MyListingsPage onNavigate={navigate} />;
        break;

      case "/business/requests":
        page = <IncomingRequestsPage onNavigate={navigate} />;
        break;

      // ==========================================
      // RECEIVING ORGANIZATION ROUTES
      // ==========================================

      case "/organization/browse":
        page = <BrowseListingsPage onNavigate={navigate} />;
        break;

      case "/organization/requests":
        page = <MyRequestsPage onNavigate={navigate} />;
        break;

      // ==========================================
      // SHARED MESSAGING ROUTES
      // ==========================================

      case "/business/messages":
      case "/organization/messages":
        page = (
          <DashboardLayout
            title={route.title}
            activePath={route.path}
            onNavigate={navigate}
          >
            <MessagesPage />
          </DashboardLayout>
        );
        break;

      // ==========================================
      // PICKUP ROUTES
      // ==========================================

      case "/business/pickups":
      case "/organization/pickups":
        page = (
          <DashboardLayout
            title={route.title}
            activePath={route.path}
            onNavigate={navigate}
          >
            <PickupManagementPage />
          </DashboardLayout>
        );
        break;

      // ==========================================
      // COLLECTION HISTORY ROUTES
      // ==========================================

      case "/business/history":
      case "/organization/history":
        page = (
          <DashboardLayout
            title={route.title}
            activePath={route.path}
            onNavigate={navigate}
          >
            <CollectionHistoryPage />
          </DashboardLayout>
        );
        break;

      // ==========================================
      // PROFILE ROUTES
      // ==========================================

      case "/profile":
        page = (
          <DashboardLayout
            title={route.title}
            activePath={route.path}
            onNavigate={navigate}
          >
            <UserProfilePage />
          </DashboardLayout>
        );
        break;

      case "/business/profile":
        page = (
          <DashboardLayout
            title={route.title}
            activePath={route.path}
            onNavigate={navigate}
          >
            <BusinessProfilePage />
          </DashboardLayout>
        );
        break;

      case "/organization/profile":
        page = (
          <DashboardLayout
            title={route.title}
            activePath={route.path}
            onNavigate={navigate}
          >
            <ReceivingOrganizationProfilePage />
          </DashboardLayout>
        );
        break;

      // ==========================================
      // DEFAULT ROUTE
      // ==========================================

      default:
        page = (
          <DashboardLayout
            title={route.title}
            activePath={route.path}
            onNavigate={navigate}
          >
            <DashboardPlaceholderPage
              route={route}
              onNavigate={navigate}
            />
          </DashboardLayout>
        );
    }

    return (
      <ProtectedRoute
        allowedRoles={route.allowedRoles}
        onNavigate={navigate}
      >
        {page}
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
