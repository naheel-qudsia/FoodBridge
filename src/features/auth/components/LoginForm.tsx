import { useState, type FormEvent } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import Input from "../../../components/common/Input";
import { isUsingMockApi } from "../../../lib/api/client";
import { useAuth } from "../../../hooks/useAuth";
import type { UserRole } from "../../../types/user.types";

interface LoginFormProps {
  onSuccess: () => void;
  onSwitchToRegister: () => void;
}

export default function LoginForm({ onSuccess, onSwitchToRegister }: LoginFormProps) {
  const { login, loginWithGoogleMock, isLoading, sessionNotice } = useAuth();
  const [email, setEmail] = useState(isUsingMockApi() ? "bakery@freshoven.com" : "");
  const [password, setPassword] = useState(isUsingMockApi() ? "password123" : "");
  const [googleRole, setGoogleRole] = useState<UserRole>("business");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Please enter both your email address and password.");
      return;
    }
    try {
      await login({ email: email.trim(), password });
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    }
  }

  async function handleGoogleLogin() {
    setError("");
    try {
      await loginWithGoogleMock(googleRole);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed.");
    }
  }

  return (
    <div className="auth-card">
      <div className="auth-tabs" role="group" aria-label="Authentication mode">
        <button type="button" className="auth-tab is-active" aria-current="page" disabled>
          Log in
        </button>
        <button
          type="button"
          className="auth-tab"
          onClick={onSwitchToRegister}
        >
          Register
        </button>
      </div>

      <h1>Welcome back</h1>
      <p className="auth-lead">
        Sign in to manage surplus listings, donation requests, and tonight’s pickups.
      </p>

      {isUsingMockApi() && <><div style={{ marginTop: "1.25rem", display: "grid", gap: 8 }}>
        <div className="field">
          <label className="field-label" htmlFor="google-role-select">
            Google sign-in account preset
          </label>
          <select
            id="google-role-select"
            className="field-control"
            value={googleRole}
            onChange={(e) => setGoogleRole(e.target.value as UserRole)}
          >
            <option value="business">Fresh Oven Bakery (Business)</option>
            <option value="receiving_organization">Hope Foundation (NGO)</option>
            <option value="admin">FoodBridge Operations (Admin)</option>
          </select>
        </div>
        <Button
          variant="outline"
          fullWidth
          disabled={isLoading}
          onClick={handleGoogleLogin}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.4 7.3 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.2C.4 8.2 0 10.1 0 12s.4 3.8 1.2 5.4l4-3.1Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.3 0 3.2 2.6 1.2 6.6l4 3.1c1-2.9 3.7-4.9 6.8-4.9Z"
            />
          </svg>
          Continue with Google
        </Button>
      </div>

      <div className="auth-divider">or sign in with email</div></>}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {(error || sessionNotice) && <ErrorMessage message={error || sessionNotice} />}

        <Input
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          hint={isUsingMockApi() ? "Demo accounts: bakery@freshoven.com, pickup@hopefoundation.org, admin@foodbridge.org" : undefined}
        />

        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <Button type="submit" variant="basil" fullWidth loading={isLoading}>
          Log in to FoodBridge
        </Button>
      </form>
    </div>
  );
}
