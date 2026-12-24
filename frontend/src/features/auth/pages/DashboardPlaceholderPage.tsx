import {
  getNavItemsForRole,
  type RouteDefinition,
} from "../../../app/routes";
import StatusBadge from "../../../components/common/StatusBadge";
import { useAuth } from "../../../hooks/useAuth";
import DashboardLayout from "../../../layouts/DashboardLayout";
import { formatEnumLabel } from "../../../lib/utils";

interface DashboardPlaceholderPageProps {
  route: RouteDefinition;
  onNavigate: (path: string) => void;
}

export default function DashboardPlaceholderPage({
  route,
  onNavigate,
}: DashboardPlaceholderPageProps) {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return null;
  }

  const navItems = getNavItemsForRole(currentUser.role);
  const isHomeRoute = navItems[0]?.path === route.path;

  return (
    <DashboardLayout
      title={route.title}
      activePath={route.path}
      onNavigate={onNavigate}
    >
      <div className="dash-card">
        <StatusBadge status={currentUser.accountStatus} label="Active account" />

        <h2>
          {isHomeRoute
            ? `Welcome, ${currentUser.fullName}`
            : route.title}
        </h2>

        <p>{route.description}</p>

        <div className="account-summary">
          <div className="account-summary-grid">
            <div>
              <span className="account-summary-meta">Account role</span>
              <strong>{formatEnumLabel(currentUser.role)}</strong>
            </div>
            <div>
              <span className="account-summary-meta">Email address</span>
              <strong>{currentUser.email}</strong>
            </div>
          </div>

          <div className="account-summary-grid" style={{ marginTop: 12 }}>
            <div>
              <span className="account-summary-meta">Sign-in method</span>
              <strong>
                {currentUser.authProvider === "google"
                  ? "Google account"
                  : "Email & password"}
              </strong>
            </div>
            {currentUser.profile && (
              <div>
                <span className="account-summary-meta">
                  {currentUser.role === "business"
                    ? "Business"
                    : "Organization"}
                </span>
                <strong>
                  {currentUser.profile.name} (
                  {formatEnumLabel(currentUser.profile.type)})
                </strong>
              </div>
            )}
          </div>
        </div>

        {isHomeRoute && navItems.length > 1 && (
          <div className="dash-grid">
            {navItems
              .filter((item) => item.path !== route.path)
              .map((item) => (
                <button
                  key={item.path}
                  type="button"
                  className="dash-quick-card"
                  onClick={() => onNavigate(item.path)}
                >
                  <strong>{item.navLabel ?? item.title}</strong>
                  <span>{item.description}</span>
                </button>
              ))}
          </div>
        )}

        {!isHomeRoute && (
          <p style={{ marginTop: 18, marginBottom: 0 }}>
            This section is protected for{" "}
            <strong>{route.allowedRoles.map(formatEnumLabel).join(", ")}</strong>{" "}
            accounts. Its full page content will appear here once that module is
            merged.
          </p>
        )}
      </div>
    </DashboardLayout>
  );
}
