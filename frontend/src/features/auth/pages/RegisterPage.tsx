import { useCallback } from "react";
import { getHomeRouteForRole } from "../../../app/routes";
import AuthLayout from "../../../layouts/AuthLayout";
import type { UserAccount } from "../../../types/user.types";
import RegisterForm from "../components/RegisterForm";

interface RegisterPageProps {
  onNavigate: (path: string) => void;
}

export default function RegisterPage({ onNavigate }: RegisterPageProps) {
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

  return (
    <AuthLayout onNavigate={onNavigate}>
      <RegisterForm
        onSwitchToLogin={() => onNavigate("/login")}
        onSuccess={handleSuccess}
      />
    </AuthLayout>
  );
}
