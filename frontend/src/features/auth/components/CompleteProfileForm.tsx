import {
  Check,
  HeartHandshake,
  Mail,
  Store,
  UserCheck,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import Input from "../../../components/common/Input";
import { useAuth } from "../../../hooks/useAuth";
import type {
  BusinessType,
  OrganizationType,
  UserAccount,
} from "../../../types/user.types";

type AccountType = "business" | "receiving_organization";

interface CompleteProfileFormProps {
  user: UserAccount;
  onSuccess: (role: AccountType) => void;
  onSignOut: () => void;
}

function GoogleBadgeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export default function CompleteProfileForm({
  user,
  onSuccess,
  onSignOut,
}: CompleteProfileFormProps) {
  const { completeProfile, isLoading } = useAuth();

  const [role, setRole] = useState<AccountType | null>(null);
  const [fullName, setFullName] = useState(user.fullName);
  const [name, setName] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType>("bakery");
  const [organizationType, setOrganizationType] =
    useState<OrganizationType>("NGO");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [error, setError] = useState("");

  const isBusiness = role === "business";
  const isGoogle = user.authProvider === "google";

  function handleRoleSelect(nextRole: AccountType) {
    setRole(nextRole);
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!role) {
      setError("Please select Food Business or Receiving Organization.");
      return;
    }

    if (
      fullName.trim().length < 2 ||
      name.trim().length < 2 ||
      phone.trim().length < 4 ||
      address.trim().length < 3 ||
      city.trim().length < 2 ||
      country.trim().length < 2
    ) {
      setError("Please complete all required profile fields.");
      return;
    }

    const common = {
      fullName: fullName.trim(),
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      country: country.trim(),
    };

    try {
      if (role === "business") {
        await completeProfile({
          ...common,
          role: "business",
          type: businessType,
        });
      } else {
        await completeProfile({
          ...common,
          role: "receiving_organization",
          type: organizationType,
        });
      }
      onSuccess(role);
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Could not complete your profile. Please try again."
      );
    }
  }

  return (
    <div className="auth-card auth-card--step2">
      <div className="step-progress step-progress--top" aria-label="Registration progress">
        <div className="step-progress-meta">
          <span>Step 2 of 2</span>
          <span className="step-progress-label">Complete profile</span>
        </div>
        <div className="step-progress-track">
          <div className="step-progress-fill" style={{ width: "100%" }} />
        </div>
      </div>

      <h1>Complete your FoodBridge profile</h1>

      <p className="auth-lead">
        Tell us a little about yourself and how you plan to use FoodBridge.
      </p>

      <div className="account-summary">
        <div className="account-summary-top">
          <span className="account-summary-label">
            <UserCheck size={15} strokeWidth={2.2} aria-hidden="true" />
            <span>Account created</span>
          </span>
          <span className="provider-badge">
            {isGoogle ? (
              <>
                <GoogleBadgeIcon />
                <span>Google account</span>
              </>
            ) : (
              <>
                <Mail size={13} strokeWidth={2.2} aria-hidden="true" />
                <span>Email account</span>
              </>
            )}
          </span>
        </div>

        <div className="account-summary-grid">
          <div>
            <span className="account-summary-meta">Full name</span>
            <strong>{fullName || user.fullName}</strong>
          </div>
          <div>
            <span className="account-summary-meta">Email address</span>
            <strong>{user.email}</strong>
          </div>
        </div>
      </div>

      <div className="role-section">
        <h2 className="role-section-title">
          How would you like to use FoodBridge?
        </h2>
        <p className="role-section-subtitle">
          Select one option to customize your profile form.
        </p>

        <div className="role-chooser">
          <button
            type="button"
            className={`role-option ${role === "business" ? "is-selected" : ""}`}
            aria-pressed={role === "business"}
            onClick={() => handleRoleSelect("business")}
          >
            <div className="role-option-top">
              <span className="role-option-icon" aria-hidden="true">
                <Store size={19} strokeWidth={2} />
              </span>
              <span className="role-option-check" aria-hidden="true">
                {role === "business" && <Check size={13} strokeWidth={3} />}
              </span>
            </div>
            <strong>Food Business</strong>
            <span>
              Bakery, restaurant, or supermarket with surplus food.
            </span>
          </button>

          <button
            type="button"
            className={`role-option ${
              role === "receiving_organization" ? "is-selected" : ""
            }`}
            aria-pressed={role === "receiving_organization"}
            onClick={() => handleRoleSelect("receiving_organization")}
          >
            <div className="role-option-top">
              <span className="role-option-icon" aria-hidden="true">
                <HeartHandshake size={19} strokeWidth={2} />
              </span>
              <span className="role-option-check" aria-hidden="true">
                {role === "receiving_organization" && (
                  <Check size={13} strokeWidth={3} />
                )}
              </span>
            </div>
            <strong>Receiving Organization</strong>
            <span>
              NGO, orphanage, or elderly care home collecting food donations.
            </span>
          </button>
        </div>
      </div>

      {error && (
        <div className="auth-error-slot">
          <ErrorMessage message={error} />
        </div>
      )}

      {role && (
        <form
          className="auth-form profile-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="form-section-title">
            {isBusiness ? "Business details" : "Organization details"}
          </div>

          <Input
            label="Contact full name"
            name="fullName"
            required
            autoComplete="name"
            placeholder="Your full name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
          />

          <div className="form-grid-2">
            <Input
              label={isBusiness ? "Business name" : "Organization name"}
              name="name"
              required
              autoComplete="organization"
              placeholder={
                isBusiness ? "Fresh Oven Bakery" : "Hope Foundation"
              }
              value={name}
              onChange={(event) => setName(event.target.value)}
            />

            <div className="field">
              <label className="field-label" htmlFor="profile-type-select">
                {isBusiness ? "Business type" : "Organization type"}
                <span className="field-required" aria-hidden="true">
                  *
                </span>
              </label>

              {isBusiness ? (
                <select
                  id="profile-type-select"
                  name="businessType"
                  className="field-control"
                  value={businessType}
                  onChange={(event) =>
                    setBusinessType(event.target.value as BusinessType)
                  }
                  required
                >
                  <option value="bakery">Bakery</option>
                  <option value="restaurant">Restaurant</option>
                  <option value="supermarket">Supermarket</option>
                  <option value="other">Other food provider</option>
                </select>
              ) : (
                <select
                  id="profile-type-select"
                  name="organizationType"
                  className="field-control"
                  value={organizationType}
                  onChange={(event) =>
                    setOrganizationType(event.target.value as OrganizationType)
                  }
                  required
                >
                  <option value="NGO">NGO</option>
                  <option value="orphanage">Orphanage</option>
                  <option value="elderly_care_home">Elderly care home</option>
                </select>
              )}
            </div>
          </div>

          <div className="form-section-title">Contact &amp; address</div>

          <div className="form-grid-2">
            <Input
              label="Phone number"
              name="phone"
              type="tel"
              required
              autoComplete="tel"
              placeholder="+1 555 0142"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />

            <Input
              label={
                isBusiness ? "Business address" : "Organization address"
              }
              name="address"
              required
              autoComplete="street-address"
              placeholder="Main Street 14"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
            />
          </div>

          <div className="form-grid-2">
            <Input
              label="City"
              name="city"
              required
              autoComplete="address-level2"
              placeholder="Portland"
              value={city}
              onChange={(event) => setCity(event.target.value)}
            />

            <Input
              label="Country"
              name="country"
              required
              autoComplete="country-name"
              placeholder="United States"
              value={country}
              onChange={(event) => setCountry(event.target.value)}
            />
          </div>

          <p className="approval-hint">
            Your account will be active immediately after you complete your
            profile.
          </p>

          <Button
            type="submit"
            variant="basil"
            fullWidth
            loading={isLoading}
            disabled={isLoading}
          >
            Complete Registration
          </Button>
        </form>
      )}

      <p className="auth-footer-note">
        Wrong account?{" "}
        <button
          type="button"
          className="text-link inline-link-btn"
          disabled={isLoading}
          onClick={onSignOut}
        >
          Sign out and start over
        </button>
      </p>
    </div>
  );
}
