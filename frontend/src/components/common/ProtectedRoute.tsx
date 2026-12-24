import { ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";
import {
  getHomeRouteForRole,
  type ActiveUserRole,
} from "../../app/routes";
import { useAuth } from "../../hooks/useAuth";
import AuthLayout from "../../layouts/AuthLayout";
import { formatEnumLabel } from "../../lib/utils";
import Button from "./Button";

interface ProtectedRouteProps {
  allowedRoles?: ActiveUserRole[];
  onNavigate: (path: string) => void;
  children: ReactNode;
}

export default function ProtectedRoute({
  allowedRoles,
  onNavigate,
  children,
}: ProtectedRouteProps) {
  const { currentUser, isInitializing } = useAuth();

  if (isInitializing) {
    return (
      <AuthLayout onNavigate={onNavigate}>
        <div className="auth-status-card">
          <h1>Loading FoodBridge…</h1>
          <p>Checking your session, please wait.</p>
        </div>
      </AuthLayout>
    );
  }

  if (!currentUser || currentUser.accountStatus !== "active") {
    return (
      <AuthLayout onNavigate={onNavigate}>
        <div className="auth-status-card">
          <h1>Sign in required</h1>
          <p>Please sign in with an active FoodBridge account to continue.</p>
          <Button variant="basil" fullWidth onClick={() => onNavigate("/login")}>
            Go to log in
          </Button>
        </div>
      </AuthLayout>
    );
  }

  if (!currentUser.profileCompleted || currentUser.role === "user") {
    return (
      <AuthLayout onNavigate={onNavigate}>
        <div className="auth-status-card">
          <h1>Complete your profile</h1>
          <p>Finish setting up your profile before accessing the dashboard.</p>
          <Button
            variant="basil"
            fullWidth
            onClick={() => onNavigate("/complete-profile")}
          >
            Complete profile
          </Button>
        </div>
      </AuthLayout>
    );
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    const homePath = getHomeRouteForRole(currentUser.role);
    return (
      <AuthLayout onNavigate={onNavigate}>
        <div className="auth-status-card">
          <div className="access-denied-icon" aria-hidden="true">
            <ShieldAlert size={22} strokeWidth={2.2} />
          </div>
          <h1>Access restricted</h1>
          <p>
            Your account role (
            <strong>{formatEnumLabel(currentUser.role)}</strong>) does not have
            permission to view this page.
          </p>
          <Button
            variant="basil"
            fullWidth
            onClick={() => onNavigate(homePath)}
          >
            Go to my dashboard
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return <>{children}</>;
}
