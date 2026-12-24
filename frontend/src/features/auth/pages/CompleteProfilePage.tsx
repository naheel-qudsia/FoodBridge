import { useCallback } from "react";
import { getHomeRouteForRole } from "../../../app/routes";
import { useAuth } from "../../../hooks/useAuth";
import AuthLayout from "../../../layouts/AuthLayout";
import CompleteProfileForm from "../components/CompleteProfileForm";

interface CompleteProfilePageProps {
  onNavigate: (path: string) => void;
}

export default function CompleteProfilePage({
  onNavigate,
}: CompleteProfilePageProps) {
  const { currentUser, logout } = useAuth();

  const handleSuccess = useCallback(
    (role: "business" | "receiving_organization") => {
      onNavigate(getHomeRouteForRole(role));
    },
    [onNavigate]
  );

  const handleSignOut = useCallback(async () => {
    try {
      await logout();
    } finally {
      onNavigate("/register");
    }
  }, [logout, onNavigate]);

  if (!currentUser) {
    return null;
  }

  return (
    <AuthLayout onNavigate={onNavigate}>
      <CompleteProfileForm
        user={currentUser}
        onSuccess={handleSuccess}
        onSignOut={handleSignOut}
      />
    </AuthLayout>
  );
}
