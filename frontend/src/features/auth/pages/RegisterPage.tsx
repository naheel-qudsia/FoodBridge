import AuthLayout from "../../../layouts/AuthLayout";
import RegisterForm from "../components/RegisterForm";

interface RegisterPageProps {
  onNavigate: (path: string) => void;
}

export default function RegisterPage({ onNavigate }: RegisterPageProps) {
  return (
    <AuthLayout onNavigate={onNavigate}>
      <RegisterForm onSwitchToLogin={() => onNavigate("/login")} />
    </AuthLayout>
  );
}