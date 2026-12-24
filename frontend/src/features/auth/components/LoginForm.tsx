import { useCallback, useState, type FormEvent } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import Input from "../../../components/common/Input";
import { useAuth } from "../../../hooks/useAuth";
import type { UserAccount } from "../../../types/user.types";
import GoogleSignInButton from "./GoogleSignInButton";

interface LoginFormProps {
  onSuccess: (user: UserAccount) => void;
  onSwitchToRegister: () => void;
}

export default function LoginForm({
  onSuccess,
  onSwitchToRegister,
}: LoginFormProps) {
  const { login, googleAuth, isLoading } = useAuth();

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
      const user = await login({
        email: email.trim().toLowerCase(),
        password,
      });
      onSuccess(user);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again."
      );
    }
  }

  const handleGoogleCredential = useCallback(
    async (idToken: string) => {
      setError("");
      try {
        const user = await googleAuth(idToken);
        onSuccess(user);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Google sign-in failed. Please try again."
        );
      }
    },
    [googleAuth, onSuccess]
  );

  const handleGoogleError = useCallback((message: string) => {
    setError(message);
  }, []);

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
        Sign in to manage surplus listings, donation requests, and your pickups.
      </p>

      {error && (
        <div className="auth-error-slot">
          <ErrorMessage message={error} />
        </div>
      )}

      <div className="auth-method-stack">
        <GoogleSignInButton
          context="signin"
          disabled={isLoading}
          onCredential={handleGoogleCredential}
          onError={handleGoogleError}
        />
      </div>

      <div className="auth-divider">or sign in with email</div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <Input
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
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

      <p className="auth-footer-note">
        Don&apos;t have an account?{" "}
        <button
          type="button"
          className="text-link inline-link-btn"
          onClick={onSwitchToRegister}
        >
          Register
        </button>
      </p>
    </div>
  );
}
