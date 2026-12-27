import { LogOut, Menu } from "lucide-react";
import { formatEnumLabel } from "../../lib/utils";
import type { UserAccount } from "../../types/user.types";
import Button from "../common/Button";

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  user: UserAccount;
  onOpenMenu: () => void;
  onOpenProfile?: () => void;
  onSignOut: () => void;
}

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "FB";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

export default function AppHeader({
  title,
  subtitle,
  user,
  onOpenMenu,
  onOpenProfile,
  onSignOut,
}: AppHeaderProps) {
  return (
    <header className="dash-header">
      <div className="dash-header-left">
        <button
          type="button"
          className="dash-icon-btn dash-menu-btn"
          aria-label="Open navigation menu"
          onClick={onOpenMenu}
        >
          <Menu size={20} strokeWidth={2} />
        </button>

        <div className="dash-header-heading">
          <h1 className="dash-header-title">{title}</h1>
          {subtitle && <p className="dash-header-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="dash-header-right">
        <button
          type="button"
          className="dash-header-user"
          onClick={onOpenProfile}
          disabled={!onOpenProfile}
          title="Account settings"
        >
          <span className="dash-header-avatar" aria-hidden="true">
            {getInitials(user.fullName)}
          </span>
          <span className="dash-header-user-info">
            <strong>{user.fullName}</strong>
            <span>{formatEnumLabel(user.role)}</span>
          </span>
        </button>

        <Button
          variant="outline"
          size="sm"
          className="dash-header-signout"
          onClick={onSignOut}
        >
          <LogOut size={14} strokeWidth={2.2} aria-hidden="true" />
          <span>Sign out</span>
        </Button>
      </div>
    </header>
  );
}
