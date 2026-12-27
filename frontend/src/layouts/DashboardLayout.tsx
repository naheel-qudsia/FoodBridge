import { useEffect, useState, type ReactNode } from "react";
import { getNavItemsForRole } from "../app/routes";
import AppHeader from "../components/navigation/AppHeader";
import DashboardSidebar, {
  type SidebarBadge,
} from "../components/navigation/DashboardSidebar";
import { listIncomingRequestsApi } from "../features/donation-requests/api/requests.api";
import { listConversationsApi } from "../features/messages/api/messages.api";
import {
  listMyPickupSchedulesApi,
  listSchedulableRequestsApi,
} from "../features/pickup-schedules/api/pickups.api";
import { useAuth } from "../hooks/useAuth";
import "../styles/dashboard.css";
import "../styles/overview.css";
import "../styles/redesign.css";
import "../styles/system.css";
import type { NavIconKey } from "../app/routes";

interface DashboardLayoutProps {
  title: string;
  activePath: string;
  onNavigate: (path: string) => void;
  children: ReactNode;
}

export default function DashboardLayout({
  title,
  activePath,
  onNavigate,
  children,
}: DashboardLayoutProps) {
  const { currentUser, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarBadges, setSidebarBadges] = useState<
    Partial<Record<NavIconKey, SidebarBadge>>
  >({});

  const userRole = currentUser?.role;

  useEffect(() => {
    if (
      userRole !== "business" &&
      userRole !== "receiving_organization"
    ) {
      return;
    }

    let active = true;

    async function refreshBadges() {
      try {
        const [
          conversations,
          schedules,
          incomingRequests,
          schedulableRequests,
        ] = await Promise.all([
          listConversationsApi(),
          listMyPickupSchedulesApi(),
          userRole === "business"
            ? listIncomingRequestsApi()
            : Promise.resolve([]),
          userRole === "business"
            ? listSchedulableRequestsApi()
            : Promise.resolve([]),
        ]);
        if (!active) return;

        const unreadMessageCount = conversations.reduce(
          (total, conversation) =>
            total + conversation.unreadMessageCount,
          0
        );
        const needsConfirmation = schedules.filter(
          (schedule) =>
            schedule.scheduleStatus === "scheduled" &&
            (userRole === "business"
              ? schedule.confirmations.businessHandover === null
              : schedule.confirmations.recipientReceipt === null)
        ).length;
        const pickupCount =
          needsConfirmation +
          (userRole === "business" ? schedulableRequests.length : 0);
        const pendingRequestCount = incomingRequests.filter(
          (request) => request.status === "pending"
        ).length;

        const nextBadges: Partial<
          Record<NavIconKey, SidebarBadge>
        > = {};
        if (unreadMessageCount > 0) {
          nextBadges.messages = {
            count: unreadMessageCount,
            description: `${unreadMessageCount} unread message${
              unreadMessageCount === 1 ? "" : "s"
            }`,
          };
        }
        if (pickupCount > 0) {
          nextBadges.pickups = {
            count: pickupCount,
            description: `${pickupCount} pickup${
              pickupCount === 1 ? "" : "s"
            } need attention`,
          };
        }
        if (pendingRequestCount > 0) {
          nextBadges.requests = {
            count: pendingRequestCount,
            description: `${pendingRequestCount} pending request${
              pendingRequestCount === 1 ? "" : "s"
            }`,
          };
        }
        setSidebarBadges(nextBadges);
      } catch (error) {
        console.error("Could not refresh sidebar notification badges:", error);
      }
    }

    function refreshWhenVisible() {
      if (!document.hidden) void refreshBadges();
    }

    void refreshBadges();
    const timerId = window.setInterval(refreshWhenVisible, 30_000);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      active = false;
      window.clearInterval(timerId);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [userRole]);

  if (!currentUser) {
    return null;
  }

  const navItems = getNavItemsForRole(currentUser.role);
  const activeRoute = navItems.find((item) => item.path === activePath);
  const profilePath =
    navItems.find((item) => item.icon === "profile" || item.icon === "settings")
      ?.path ?? "/profile";

  async function handleSignOut() {
    try {
      await logout();
    } finally {
      onNavigate("/login");
    }
  }

  return (
    <div className="dash-shell">
      <DashboardSidebar
        user={currentUser}
        items={navItems}
        badges={sidebarBadges}
        activePath={activePath}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNavigate={onNavigate}
        onSignOut={handleSignOut}
      />

      <div className="dash-main">
        <AppHeader
          title={title}
          subtitle={activeRoute?.description}
          user={currentUser}
          onOpenMenu={() => setSidebarOpen(true)}
          onOpenProfile={() => onNavigate(profilePath)}
          onSignOut={handleSignOut}
        />

        <main className="dash-content">{children}</main>
      </div>
    </div>
  );
}
