
import Button from "../../../components/common/Button";
import StatusBadge from "../../../components/common/StatusBadge";
import { useAuth } from "../../../hooks/useAuth";
import AuthLayout from "../../../layouts/AuthLayout";
import { formatEnumLabel } from "../../../lib/utils";
import LoginForm from "../components/LoginForm";

interface LoginPageProps {
  onNavigate: (path: string) => void;
}

export default function LoginPage({ onNavigate }: LoginPageProps) {
  const { currentUser, logout } = useAuth();

  async function handleLogout() {
    try {
      await logout();
      onNavigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  if (currentUser?.accountStatus === "pending") {
    return (
      <AuthLayout onNavigate={onNavigate}>
        <div className="auth-status-card">
          <StatusBadge
            status="pending"
            label="Waiting for admin activation"
          />

          <h1>Your account is waiting for review</h1>

          <p>
            <strong>{currentUser.profile.name}</strong>{" "}
            ({formatEnumLabel(currentUser.role)}) is registered
            and waiting for administrator approval.
          </p>

          <Button variant="outline" onClick={handleLogout}>
            Sign out
          </Button>
        </div>
      </AuthLayout>
    );
  }

  if (currentUser?.accountStatus === "deactivated") {
    return (
      <AuthLayout onNavigate={onNavigate}>
        <div className="auth-status-card">
          <StatusBadge
            status="deactivated"
            label="Account deactivated"
          />

          <h1>Access to FoodBridge is paused</h1>

          <p>
            The account for{" "}
            <strong>{currentUser.profile.name}</strong> has
            been deactivated by an administrator.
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
        onSuccess={() => onNavigate("/dashboard")}
        onSwitchToRegister={() => onNavigate("/register")}
      />
    </AuthLayout>
  );
}
