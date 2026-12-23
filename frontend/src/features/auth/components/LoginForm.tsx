
import { useState, type FormEvent } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import Input from "../../../components/common/Input";
import { useAuth } from "../../../hooks/useAuth";

interface LoginFormProps {
  onSuccess: () => void;
  onSwitchToRegister: () => void;
}

export default function LoginForm({
  onSuccess,
  onSwitchToRegister,
}: LoginFormProps) {
  const { login, isLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter both your email address and password.");
      return;
    }

    try {
      await login({
        email: email.trim(),
        password,
      });

      onSuccess();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again."
      );
    }
  }

  return (
    <div className="auth-card">
      <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
        <button
          type="button"
          className="auth-tab is-active"
          role="tab"
          aria-selected="true"
        >
          Log in
        </button>

        <button
          type="button"
          className="auth-tab"
          role="tab"
          aria-selected="false"
          onClick={onSwitchToRegister}
        >
          Register
        </button>
      </div>

      <h1>Welcome back</h1>

      <p className="auth-lead">
        Sign in to manage surplus listings, donation requests,
        and your pickups.
      </p>

      <div className="auth-divider">sign in with your account</div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error && <ErrorMessage message={error} />}

        <Input
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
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

        <Button
          type="submit"
          variant="basil"
          fullWidth
          loading={isLoading}
          disabled={isLoading}
        >
          Log in to FoodBridge
        </Button>
      </form>
    </div>
  );
}
