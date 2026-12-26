import AuthLayout from "../../../layouts/AuthLayout";
import RegisterForm from "../components/RegisterForm";
import LoginPage from "./LoginPage";
import { useAuth } from "../../../hooks/useAuth";

interface RegisterPageProps {
  initialRole?: "business" | "receiving_organization";
  onNavigate: (path: string) => void;
}

export default function RegisterPage({ onNavigate, initialRole }: RegisterPageProps) {
  const { currentUser } = useAuth();

  if (
    currentUser &&
    (currentUser.accountStatus === "pending" || currentUser.accountStatus === "deactivated")
  ) {
    return <LoginPage onNavigate={onNavigate} />;
  }

  return (
    <AuthLayout onNavigate={onNavigate}>
      <RegisterForm
        initialRole={initialRole}
        onSuccess={() => onNavigate("/login")}
        onSwitchToLogin={() => onNavigate("/login")}
      />
    </AuthLayout>
  );
}
