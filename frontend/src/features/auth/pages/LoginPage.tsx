import { useCallback } from "react";
import { getHomeRouteForRole } from "../../../app/routes";
import Button from "../../../components/common/Button";
import StatusBadge from "../../../components/common/StatusBadge";
import { useAuth } from "../../../hooks/useAuth";
import AuthLayout from "../../../layouts/AuthLayout";
import type { UserAccount } from "../../../types/user.types";
import LoginForm from "../components/LoginForm";

interface LoginPageProps {
  onNavigate: (path: string) => void;
}

export default function LoginPage({ onNavigate }: LoginPageProps) {
  const { currentUser, logout } = useAuth();

  const handleSuccess = useCallback(
    (user: UserAccount) => {
      if (!user.profileCompleted || user.role === "user") {
        onNavigate("/complete-profile");
        return;
      }
      onNavigate(getHomeRouteForRole(user.role));
    },
    [onNavigate]
  );

  async function handleLogout() {
    try {
      await logout();
      onNavigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  if (currentUser?.accountStatus === "deactivated") {
    return (
      <AuthLayout onNavigate={onNavigate}>
        <div className="auth-status-card">
          <StatusBadge status="deactivated" label="Account deactivated" />
          <h1>Access to FoodBridge is paused</h1>
          <p>
            The account for{" "}
            <strong>{currentUser.profile?.name ?? currentUser.fullName}</strong>{" "}
            has been deactivated by an administrator.
          </p>
          {currentUser.statusReason && (
            <div className="alert alert--error" role="status">
              <strong>Reason provided</strong>
              <p>{currentUser.statusReason}</p>
            </div>
          )}
          <Button variant="outline" onClick={handleLogout}>
            Sign out
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout onNavigate={onNavigate}>
      <LoginForm
        onSuccess={handleSuccess}
        onSwitchToRegister={() => onNavigate("/register")}
      />
    </AuthLayout>
  );
}
