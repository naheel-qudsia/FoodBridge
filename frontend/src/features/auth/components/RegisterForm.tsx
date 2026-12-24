import { Mail } from "lucide-react";
import { useCallback, useState, type FormEvent } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import Input from "../../../components/common/Input";
import { useAuth } from "../../../hooks/useAuth";
import type { UserAccount } from "../../../types/user.types";
import GoogleSignInButton from "./GoogleSignInButton";

interface RegisterFormProps {
  onSwitchToLogin: () => void;
  onSuccess: (user: UserAccount) => void;
}

export default function RegisterForm({
  onSwitchToLogin,
  onSuccess,
}: RegisterFormProps) {
  const { createAccount, googleAuth, isLoading } = useAuth();

  const [showEmailForm, setShowEmailForm] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  async function handleEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const trimmedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }

    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password.length > 72) {
      setError("Password must be at most 72 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please re-enter your password.");
      return;
    }

    try {
      const user = await createAccount({
        fullName: trimmedName,
        email: normalizedEmail,
        password,
      });
      onSuccess(user);
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Could not create your account. Please try again."
      );
    }
  }

  const handleGoogleCredential = useCallback(
    async (idToken: string) => {
      setError("");
      try {
        const user = await googleAuth(idToken);
        onSuccess(user);
      } catch (submissionError) {
        setError(
          submissionError instanceof Error
            ? submissionError.message
            : "Google registration failed. Please try again."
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
          className="auth-tab"
          role="tab"
          aria-selected="false"
          onClick={onSwitchToLogin}
        >
          Log in
        </button>

        <button
          type="button"
          className="auth-tab is-active"
          role="tab"
          aria-selected="true"
        >
          Register
        </button>
      </div>

      <div className="step-progress" aria-label="Registration progress">
        <div className="step-progress-meta">
          <span>Step 1 of 2</span>
          <span className="step-progress-label">Create account</span>
        </div>
        <div className="step-progress-track">
          <div className="step-progress-fill" style={{ width: "50%" }} />
        </div>
      </div>

      <h1>Create your FoodBridge account</h1>

      <p className="auth-lead">
        Join FoodBridge and help reduce food waste. Choose how you&apos;d like
        to get started.
      </p>

      {error && (
        <div className="auth-error-slot">
          <ErrorMessage message={error} />
        </div>
      )}

      <div className="auth-method-stack">
        <GoogleSignInButton
          context="signup"
          disabled={isLoading}
          onCredential={handleGoogleCredential}
          onError={handleGoogleError}
        />

        <button
          type="button"
          className={`method-btn ${
            showEmailForm ? "method-btn--active" : "method-btn--primary"
          }`}
          disabled={isLoading}
          onClick={() => {
            setShowEmailForm((prev) => !prev);
            setError("");
          }}
        >
          <Mail size={18} strokeWidth={2} aria-hidden="true" />
          <span>Continue with Email</span>
        </button>
      </div>

      {showEmailForm && (
        <>
          <div className="auth-section-divider" />

          <form
            className="auth-form"
            onSubmit={handleEmailSubmit}
            noValidate
          >
            <Input
              label="Full name"
              name="fullName"
              required
              autoComplete="name"
              placeholder="e.g. Nora Khalil"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
            />

            <Input
              label="Email address"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />

            <div className="form-grid-2">
              <Input
                label="Password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />

              <Input
                label="Confirm password"
                name="confirmPassword"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
            </div>

            <Button
              type="submit"
              variant="basil"
              fullWidth
              loading={isLoading}
              disabled={isLoading}
            >
              Create Account
            </Button>
          </form>
        </>
      )}

      <p className="auth-footer-note">
        Already have an account?{" "}
        <button
          type="button"
          className="text-link inline-link-btn"
          onClick={onSwitchToLogin}
        >
          Log in
        </button>
      </p>
    </div>
  );
}
