import { useEffect, useMemo } from "react";
import type { SidebarNavItem } from "../components/navigation/DashboardSidebar";
import AdminListingsPage from "../features/admin/pages/AdminListingsPage";
import AdminAccountsPage from "../features/admin/pages/AdminAccountsPage";
import AdminDashboardPage from "../features/admin/pages/AdminDashboardPage";
import AdminMessagesPage from "../features/admin/pages/AdminMessagesPage";
import LoginPage from "../features/auth/pages/LoginPage";
import RegisterPage from "../features/auth/pages/RegisterPage";
import BusinessProfilePage from "../features/businesses/pages/BusinessProfilePage";
import IncomingRequestsPage from "../features/donation-requests/pages/IncomingRequestsPage";
import MyRequestsPage from "../features/donation-requests/pages/MyRequestsPage";
import BrowseListingsPage from "../features/food-listings/pages/BrowseListingsPage";
import MyListingsPage from "../features/food-listings/pages/MyListingsPage";
import LandingPage from "../features/landing/pages/LandingPage";
import MessagesPage from "../features/messages/pages/MessagesPage";
import PickupManagementPage from "../features/pickup-schedules/pages/PickupManagementPage";
import ReceivingOrganizationProfilePage from "../features/receiving-organizations/pages/ReceivingOrganizationProfilePage";
import UserProfilePage from "../features/users/pages/UserProfilePage";
import { useAuth } from "../hooks/useAuth";
import DashboardLayout from "../layouts/DashboardLayout";
import PublicLayout from "../layouts/PublicLayout";
import { isUsingMockApi, mockStore } from "../lib/api/client";

interface AppRoutesProps {
  currentPath: string;
  activeChatRequestId: number | null;
  onNavigate: (path: string) => void;
  onOpenChat: (requestId: number) => void;
}

export default function AppRoutes({
  currentPath,
  activeChatRequestId,
  onNavigate,
  onOpenChat,
}: AppRoutesProps) {
  const { currentUser, storeVersion } = useAuth();

  const navItems = useMemo<SidebarNavItem[]>(() => {
    void storeVersion;
    if (!currentUser) return [];

    if (!isUsingMockApi() && currentUser.role === "admin") return [
      { path: "/admin/listings", label: "Food listings monitoring" },
      { path: "/admin", label: "Overview" },
      { path: "/admin/accounts", label: "Accounts" },
      { path: "/admin/messages", label: "Message audit" },
      { path: "/profile", label: "My account" },
    ];
    if (currentUser.role === "admin") {
      const pendingAcc = mockStore.accounts.filter((a) => a.accountStatus === "pending").length;
      return [
        { path: "/admin/listings", label: "Food listings monitoring" },
      { path: "/admin", label: "Overview", count: mockStore.listings.length },
        { path: "/admin/accounts", label: "Accounts", count: pendingAcc },
        { path: "/admin/messages", label: "Message audit", count: mockStore.messages.length },
        { path: "/profile", label: "My account" },
      ];
    }

    if (currentUser.role === "business") {
      const myListingsCount = mockStore.listings.filter(
        (l) => l.businessId === currentUser.id
      ).length;
      const pendingReqCount = mockStore.requests.filter(
        (r) => r.businessId === currentUser.id && r.status === "pending"
      ).length;
      const myPickupsCount = mockStore.pickups.filter(
        (p) => p.businessName === currentUser.profile.name && p.status !== "completed"
      ).length;
      return [
        { path: "/listings", label: "My listings", count: myListingsCount },
        { path: "/requests", label: "Incoming requests", count: pendingReqCount },
        { path: "/pickups", label: "Pickups & handovers", count: myPickupsCount },
        { path: "/messages", label: "Messages" },
        { path: "/organization", label: "Business profile" },
        { path: "/profile", label: "User account" },
      ];
    }

    const availableCount = mockStore.listings.filter((l) => l.status === "available").length;
    const myReqCount = mockStore.requests.filter(
      (r) => r.organizationId === currentUser.id
    ).length;
    const orgPickupsCount = mockStore.pickups.filter(
      (p) => p.organizationName === currentUser.profile.name && p.status !== "completed"
    ).length;
    return [
      { path: "/browse", label: "Browse donations", count: availableCount },
      { path: "/requests", label: "My requests", count: myReqCount },
      { path: "/pickups", label: "Pickups & receipt", count: orgPickupsCount },
      { path: "/messages", label: "Messages" },
      { path: "/organization", label: "Organization profile" },
      { path: "/profile", label: "User account" },
    ];
  }, [currentUser, storeVersion]);

  const [pathname, query = ""] = currentPath.split("?");
  const role = new URLSearchParams(query).get("role");
  const active = currentUser?.accountStatus === "active";
  const home = currentUser?.role === "admin" ? "/admin" : currentUser?.role === "business" ? "/listings" : "/browse";
  const authPage = pathname === "/login" || pathname === "/register";
  const redirect = pathname === "/" ? null : active
    ? (authPage || pathname === "/dashboard" || !navItems.some(item => item.path === pathname) ? home : null)
    : (!authPage || (currentUser && pathname === "/register") ? "/login" : null);
  useEffect(() => {
    if (redirect) onNavigate(redirect);
  }, [redirect, onNavigate]);
  if (redirect) return null;

  if (pathname === "/") {
    return (
      <PublicLayout onNavigate={onNavigate}>
        <LandingPage onNavigate={onNavigate} />
      </PublicLayout>
    );
  }

  if (pathname === "/login") {
    return <LoginPage onNavigate={onNavigate} />;
  }

  if (pathname === "/register") {
    return <RegisterPage key={currentPath} onNavigate={onNavigate} initialRole={role === "receiving_organization" ? role : "business"} />;
  }

  if (!currentUser) {
    return <LoginPage onNavigate={onNavigate} />;
  }

  if (currentUser.accountStatus !== "active") {
    return <LoginPage onNavigate={onNavigate} />;
  }

  const defaultRolePath =
    currentUser.role === "admin"
      ? "/admin"
      : currentUser.role === "business"
      ? "/listings"
      : "/browse";

  const resolvedPath = currentPath === "/dashboard" ? defaultRolePath : currentPath;

  let pageTitle = "Workspace";
  let pageContent = null;

  if (currentUser.role === "admin") {
    if (resolvedPath === "/admin/listings") {
      pageTitle = "Food listings monitoring";
      pageContent = <AdminListingsPage />;
    } else if (resolvedPath === "/admin/accounts") {
      pageTitle = "Partner accounts";
      pageContent = <AdminAccountsPage />;
    } else if (resolvedPath === "/admin/messages") {
      pageTitle = "Message monitoring";
      pageContent = <AdminMessagesPage />;
    } else if (resolvedPath === "/profile") {
      pageTitle = "User account";
      pageContent = <UserProfilePage />;
    } else {
      pageTitle = "Admin console";
      pageContent = <AdminDashboardPage onNavigate={onNavigate} />;
    }
  } else if (currentUser.role === "business") {
    if (resolvedPath === "/requests") {
      pageTitle = "Incoming requests";
      pageContent = <IncomingRequestsPage onOpenChat={onOpenChat} />;
    } else if (resolvedPath === "/pickups") {
      pageTitle = "Pickups & handovers";
      pageContent = <PickupManagementPage />;
    } else if (resolvedPath === "/messages") {
      pageTitle = "Messages";
      pageContent = <MessagesPage initialRequestId={activeChatRequestId} />;
    } else if (resolvedPath === "/organization") {
      pageTitle = "Business profile";
      pageContent = <BusinessProfilePage />;
    } else if (resolvedPath === "/profile") {
      pageTitle = "User account";
      pageContent = <UserProfilePage />;
    } else {
      pageTitle = "Surplus listings";
      pageContent = <MyListingsPage onNavigate={onNavigate} />;
    }
  } else {
    if (resolvedPath === "/requests") {
      pageTitle = "My requests";
      pageContent = <MyRequestsPage onNavigate={onNavigate} onOpenChat={onOpenChat} />;
    } else if (resolvedPath === "/pickups") {
      pageTitle = "Pickups & receipt";
      pageContent = <PickupManagementPage />;
    } else if (resolvedPath === "/messages") {
      pageTitle = "Messages";
      pageContent = <MessagesPage initialRequestId={activeChatRequestId} />;
    } else if (resolvedPath === "/organization") {
      pageTitle = "Organization profile";
      pageContent = <ReceivingOrganizationProfilePage />;
    } else if (resolvedPath === "/profile") {
      pageTitle = "User account";
      pageContent = <UserProfilePage />;
    } else {
      pageTitle = "Available food donations";
      pageContent = <BrowseListingsPage onNavigate={onNavigate} />;
    }
  }

  return (
    <DashboardLayout
      currentPath={resolvedPath === "/dashboard" ? defaultRolePath : resolvedPath}
      navItems={navItems}
      title={pageTitle}
      subtitle={`${currentUser.profile.name} · ${currentUser.profile.city}`}
      onNavigate={onNavigate}
    >
      {pageContent}
    </DashboardLayout>
  );
}
