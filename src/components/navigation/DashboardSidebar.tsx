import BrandMark from "../brand/BrandMark";
import { LogOut } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { formatEnumLabel } from "../../lib/utils";
import Button from "../common/Button";

export interface SidebarNavItem {
  path: string;
  label: string;
  count?: number;
}

interface DashboardSidebarProps {
  currentPath: string;
  navItems: SidebarNavItem[];
  onNavigate: (path: string) => void;
  onLogout: () => void;
}

export default function DashboardSidebar({
  currentPath,
  navItems,
  onNavigate,
  onLogout,
}: DashboardSidebarProps) {
  const { currentUser } = useAuth();
  if (!currentUser) return null;

  const initials = currentUser.fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <aside className="sidebar" aria-label="Workspace navigation">
      <button
        type="button"
        className="brand"
        onClick={() => onNavigate("/")}
        aria-label="FoodBridge home"
      >
        <BrandMark />
        <span>FoodBridge</span>
      </button>

      <div className="side-user">
        <div className="user-avatar" aria-hidden="true">
          {initials || "FB"}
        </div>
        <div className="side-user-meta">
          <strong>{currentUser.profile.name}</strong>
          <small>
            {currentUser.fullName} · {formatEnumLabel(currentUser.role)}
          </small>
        </div>
      </div>

      <span className="side-label">Workspace</span>
      <nav className="side-nav" aria-label="Dashboard sections">
        {navItems.map((item) => {
          const isActive = currentPath === item.path;
          return (
            <button
              key={item.path}
              type="button"
              className={`side-link ${isActive ? "is-active" : ""}`}
              onClick={() => onNavigate(item.path)}
              aria-current={isActive ? "page" : undefined}
            >
              <span>{item.label}</span>
              {typeof item.count === "number" && (
                <span className="side-count tabular-nums">{item.count}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <Button variant="outline" size="sm" fullWidth onClick={onLogout}>
          <LogOut size={15} aria-hidden="true" />
          Sign out
        </Button>
      </div>
    </aside>
  );
}
