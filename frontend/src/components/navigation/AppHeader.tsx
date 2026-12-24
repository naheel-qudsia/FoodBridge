import { LogOut, Menu } from "lucide-react";
import { formatEnumLabel } from "../../lib/utils";
import type { UserAccount } from "../../types/user.types";
import Button from "../common/Button";
import StatusBadge from "../common/StatusBadge";

interface AppHeaderProps {
  title: string;
  user: UserAccount;
  onOpenMenu: () => void;
  onSignOut: () => void;
}

export default function AppHeader({
  title,
  user,
  onOpenMenu,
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

        <h1 className="dash-header-title">{title}</h1>
      </div>

      <div className="dash-header-right">
        <StatusBadge
          status={user.accountStatus}
          label={formatEnumLabel(user.role)}
        />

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
