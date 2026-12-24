import Button from "../../../components/common/Button";
import StatusBadge from "../../../components/common/StatusBadge";
import { useAuth } from "../../../hooks/useAuth";
import AuthLayout from "../../../layouts/AuthLayout";
import { formatEnumLabel } from "../../../lib/utils";

interface DashboardPlaceholderPageProps {
  onNavigate: (path: string) => void;
}

export default function DashboardPlaceholderPage({
  onNavigate,
}: DashboardPlaceholderPageProps) {
  const { currentUser, logout } = useAuth();

  if (!currentUser) {
    return null;
  }

  async function handleSignOut() {
    try {
      await logout();
    } finally {
      onNavigate("/login");
    }
  }

  return (
    <AuthLayout onNavigate={onNavigate}>
      <div className="auth-status-card">
        <StatusBadge status={currentUser.accountStatus} label="Active account" />

        <h1>Welcome, {currentUser.fullName}</h1>

        <p>
          You are signed in as{" "}
          <strong>{formatEnumLabel(currentUser.role)}</strong>
          {currentUser.profile?.name ? ` (${currentUser.profile.name})` : ""}.
        </p>

        <div className="account-summary">
          <div className="account-summary-grid">
            <div>
              <span className="account-summary-meta">Email address</span>
              <strong>{currentUser.email}</strong>
            </div>
            <div>
              <span className="account-summary-meta">Sign-in method</span>
              <strong>
                {currentUser.authProvider === "google"
                  ? "Google account"
                  : "Email & password"}
              </strong>
            </div>
          </div>
          {currentUser.profile && (
            <div className="account-summary-grid" style={{ marginTop: 12 }}>
              <div>
                <span className="account-summary-meta">Type</span>
                <strong>{formatEnumLabel(currentUser.profile.type)}</strong>
              </div>
              <div>
                <span className="account-summary-meta">Location</span>
                <strong>
                  {currentUser.profile.city}, {currentUser.profile.country}
                </strong>
              </div>
            </div>
          )}
        </div>

        <p style={{ marginTop: 20 }}>
          Your role dashboard view will appear here once the remaining dashboard
          modules are connected.
        </p>

        <Button variant="outline" fullWidth onClick={handleSignOut}>
          Sign out
        </Button>
      </div>
    </AuthLayout>
  );
}
