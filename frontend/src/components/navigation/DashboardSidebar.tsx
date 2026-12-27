
import {
  CalendarClock,
  History,
  Inbox,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  Search,
  Settings,
  Store,
  Users,
  X,
} from "lucide-react";

import foodBridgeLogo from "../../assets/images/foodbridge-logo.svg";

import type { NavIconKey, RouteDefinition } from "../../app/routes";
import { formatEnumLabel } from "../../lib/utils";
import type { UserAccount } from "../../types/user.types";

export interface SidebarBadge {
  count: number;
  description: string;
}

type NavGroupKey = "overview" | "operations" | "moderation" | "account";

interface DashboardSidebarProps {
  user: UserAccount;
  items: RouteDefinition[];
  badges: Partial<Record<NavIconKey, SidebarBadge>>;
  activePath: string;
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
  onSignOut: () => void;
}

const GROUP_LABELS: Record<NavGroupKey, string> = {
  overview: "Overview",
  operations: "Donations",
  moderation: "Platform",
  account: "Account",
};

const GROUP_ORDER: NavGroupKey[] = [
  "overview",
  "operations",
  "moderation",
  "account",
];

function NavIcon({ icon }: { icon?: NavIconKey }) {
  switch (icon) {
    case "dashboard":
      return <LayoutDashboard size={18} strokeWidth={2} />;

    case "listings":
      return <Package size={18} strokeWidth={2} />;

    case "browse":
      return <Search size={18} strokeWidth={2} />;

    case "requests":
      return <Inbox size={18} strokeWidth={2} />;

    case "pickups":
      return <CalendarClock size={18} strokeWidth={2} />;

    case "messages":
      return <MessageSquare size={18} strokeWidth={2} />;

    case "history":
      return <History size={18} strokeWidth={2} />;

    case "accounts":
      return <Users size={18} strokeWidth={2} />;

    case "profile":
      return <Store size={18} strokeWidth={2} />;

    case "settings":
      return <Settings size={18} strokeWidth={2} />;

    default:
      return <LayoutDashboard size={18} strokeWidth={2} />;
  }
}

function inferGroup(item: RouteDefinition): NavGroupKey {
  if (item.icon === "dashboard") {
    return "overview";
  }

  if (item.icon === "profile" || item.icon === "settings") {
    return "account";
  }

  if (item.path.startsWith("/admin/")) {
    return "moderation";
  }

  return "operations";
}

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return "FB";
  }

  if (parts.length === 1) {
    return parts[0]!.slice(0, 2).toUpperCase();
  }

  return (
    `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`
  ).toUpperCase();
}

export default function DashboardSidebar({
  user,
  items,
  badges,
  activePath,
  isOpen,
  onClose,
  onNavigate,
  onSignOut,
}: DashboardSidebarProps) {
  function handleNavClick(path: string) {
    onNavigate(path);
    onClose();
  }

  // Group sidebar routes
  const grouped = GROUP_ORDER.map((group) => ({
    key: group,
    label: GROUP_LABELS[group],
    items: items.filter((item) => inferGroup(item) === group),
  })).filter((group) => group.items.length > 0);

  // Workspace information
  const entityName = user.profile?.name ?? user.fullName;

  // Profile navigation
  const profilePath =
    items.find(
      (item) => item.icon === "profile" || item.icon === "settings"
    )?.path ?? "/profile";

  return (
    <>
      {/* Mobile Sidebar Backdrop */}
      {isOpen && (
        <div
          className="dash-sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`dash-sidebar ${isOpen ? "is-open" : ""}`}
        aria-label="Primary navigation"
      >

        {/* Sidebar Brand */}
        <div className="dash-sidebar-top">

          <button
            type="button"
            className="dash-brand"
            onClick={() => handleNavClick(items[0]?.path ?? "/")}
            aria-label="FoodBridge dashboard home"
          >
            <img
              src={foodBridgeLogo}
              alt="FoodBridge"
              className="dash-brand-logo"
            />
          </button>

          <button
            type="button"
            className="dash-icon-btn dash-sidebar-close"
            aria-label="Close navigation menu"
            onClick={onClose}
          >
            <X size={18} strokeWidth={2} />
          </button>

        </div>

        {/* Workspace Information */}
        <div className="dash-workspace-card">
          <span className="dash-workspace-label">
            {formatEnumLabel(user.role)}
          </span>

          <strong className="dash-workspace-name">
            {entityName}
          </strong>
        </div>

        {/* Grouped Dashboard Navigation */}
        <nav className="dash-nav" aria-label="Workspace sections">

          {grouped.map((group) => (
            <div key={group.key} className="dash-nav-group">

              <p className="dash-nav-group-title">
                {group.label}
              </p>

              {group.items.map((item) => {
                const isActive = activePath === item.path;
                const label = item.navLabel ?? item.title;
                const badge = item.icon ? badges[item.icon] : undefined;

                return (
                  <button
                    key={item.path}
                    type="button"
                    className={`dash-nav-item ${
                      isActive ? "is-active" : ""
                    }`}
                    aria-current={isActive ? "page" : undefined}
                    aria-label={
                      badge
                        ? `${label}, ${badge.description}`
                        : undefined
                    }
                    onClick={() => handleNavClick(item.path)}
                  >
                    <span className="dash-nav-icon" aria-hidden="true">
                      <NavIcon icon={item.icon} />
                    </span>

                    <span className="dash-nav-label">
                      {label}
                    </span>

                    {badge && (
                      <span
                        className="dash-nav-badge"
                        aria-hidden="true"
                      >
                        {badge.count > 99 ? "99+" : badge.count}
                      </span>
                    )}
                  </button>
                );
              })}

            </div>
          ))}

        </nav>

        {/* Sidebar Footer */}
        <div className="dash-sidebar-footer">

          {/* Clickable User Profile */}
          <button
            type="button"
            className="dash-profile-trigger"
            onClick={() => handleNavClick(profilePath)}
          >
            <span className="dash-avatar" aria-hidden="true">
              {getInitials(user.fullName)}
            </span>

            <span className="dash-profile-meta">

              <span className="dash-user-name">
                {user.fullName}
              </span>

              <span className="dash-user-email">
                {user.email}
              </span>

            </span>
          </button>

          {/* Sign Out */}
          <button
            type="button"
            className="dash-signout-btn"
            onClick={onSignOut}
          >
            <LogOut
              size={15}
              strokeWidth={2}
              aria-hidden="true"
            />

            <span>Sign out</span>
          </button>

        </div>

      </aside>
    </>
  );
}
