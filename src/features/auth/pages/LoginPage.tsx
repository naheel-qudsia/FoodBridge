import { isUsingMockApi } from "../../../lib/api/client";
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
  const { currentUser, registrationReceipt, logout, switchDemoAccount } = useAuth();

  const pendingAccount = registrationReceipt ?? (currentUser?.accountStatus === "pending" ? currentUser : null);
  if (pendingAccount) {
    return (
      <AuthLayout onNavigate={onNavigate}>
        <div className="auth-status-card">
          <div>
            <StatusBadge status="pending" label="Waiting for admin activation" />
          </div>
          <h1>Your account is waiting for review</h1>
          <p>
            <strong>{pendingAccount.profile.name}</strong> ({formatEnumLabel(pendingAccount.role)}) is
            registered and queued for verification. Once an administrator activates your account,
            you can access your FoodBridge workspace.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 6 }}>
            {isUsingMockApi() && <Button
              variant="basil"
              onClick={() => {
                switchDemoAccount("admin@foodbridge.org");
                onNavigate("/admin/accounts");
              }}
            >
              Preview as Admin to approve
            </Button>}
            <Button
              variant="outline"
              onClick={async () => {
                await logout();
                onNavigate("/login");
              }}
            >
              Back to login
            </Button>
          </div>
        </div>
      </AuthLayout>
    );
  }

  if (currentUser && currentUser.accountStatus === "deactivated") {
    return (
      <AuthLayout onNavigate={onNavigate}>
        <div className="auth-status-card">
          <div>
            <StatusBadge status="deactivated" label="Account deactivated" />
          </div>
          <h1>Access to FoodBridge is paused</h1>
          <p>
            The account for <strong>{currentUser.profile.name}</strong> has been deactivated by an
            administrator. You cannot publish food listings, submit donation requests, or send
            messages while paused.
          </p>
          {currentUser.statusReason && (
            <div className="alert alert--error" role="status">
              <div>
                <strong>Reason provided</strong>
                <p>{currentUser.statusReason}</p>
              </div>
            </div>
          )}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 6 }}>
            <Button
              variant="outline"
              onClick={async () => {
                await logout();
                onNavigate("/");
              }}
            >
              Sign out
            </Button>
          </div>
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
