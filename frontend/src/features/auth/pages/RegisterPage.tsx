import AuthLayout from "../../../layouts/AuthLayout";
import RegisterForm from "../components/RegisterForm";
import LoginPage from "./LoginPage";
import { useAuth } from "../../../hooks/useAuth";

interface RegisterPageProps {
  onNavigate: (path: string) => void;
}

export default function RegisterPage({ onNavigate }: RegisterPageProps) {
  const { currentUser } = useAuth();

  if (
    currentUser &&
    (currentUser.accountStatus === "pending" || currentUser.accountStatus === "deactivated")
  ) {
    return <LoginPage onNavigate={onNavigate} />;
  }

  return (
    <AuthLayout onNavigate={onNavigate}>
      <RegisterForm onSwitchToLogin={() => onNavigate("/login")} />
    </AuthLayout>
  );
}
