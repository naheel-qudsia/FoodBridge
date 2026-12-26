import { useState, type FormEvent } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import Input from "../../../components/common/Input";
import { useAuth } from "../../../hooks/useAuth";
import type { BusinessType, OrganizationType, UserRole } from "../../../types/user.types";

interface RegisterFormProps {
  initialRole?: Exclude<UserRole, "admin">;
  onSuccess: () => void;
  onSwitchToLogin: () => void;
}

export default function RegisterForm({ onSuccess, onSwitchToLogin, initialRole = "business" }: RegisterFormProps) {
  const { register, loginWithGoogleMock, isLoading } = useAuth();
  const [role, setRole] = useState<Exclude<UserRole, "admin">>(initialRole);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [orgName, setOrgName] = useState("");
  const [orgType, setOrgType] = useState<BusinessType | OrganizationType>(initialRole === "business" ? "bakery" : "NGO");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Portland");
  const [country, setCountry] = useState("United States");
  const [error, setError] = useState("");

  function handleRoleChange(nextRole: Exclude<UserRole, "admin">) {
    setRole(nextRole);
    setOrgType(nextRole === "business" ? "bakery" : "NGO");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!fullName.trim() || !email.trim() || password.length < 6 || !orgName.trim() || !address.trim()) {
      setError("Complete all required contact, password (min 6 chars), and organization profile fields.");
      return;
    }

    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
        profile: {
          name: orgName.trim(),
          type: orgType,
          phone: phone.trim() || "+1 555 0150",
          address: address.trim(),
          city: city.trim() || "Portland",
          country: country.trim() || "United States",
        },
      });
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit registration.");
    }
  }

  return (
    <div className="auth-card">
      <div className="auth-tabs" role="group" aria-label="Authentication mode">
        <button
          type="button"
          className="auth-tab"
          onClick={onSwitchToLogin}
        >
          Log in
        </button>
        <button type="button" className="auth-tab is-active" aria-current="page" disabled>
          Register
        </button>
      </div>

      <h1>Create a partner account</h1>
      <p className="auth-lead">
        New accounts enter admin review before they can publish surplus or request pickups.
      </p>

      <div style={{ marginTop: "1rem" }}>
        <Button
          variant="outline"
          fullWidth
          disabled={isLoading}
          onClick={async () => {
            setError("");
            try {
              await loginWithGoogleMock(role);
              onSuccess();
            } catch (err) {
              setError(err instanceof Error ? err.message : "Google sign-in failed.");
            }
          }}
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

      <div className="auth-divider">or register with email</div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error && <ErrorMessage message={error} />}

        <div className="field">
          <span className="field-label" id="account-type-label">Account type</span>
          <div className="role-chooser" role="group" aria-labelledby="account-type-label">
            <button
              type="button"
              className={`role-option ${role === "business" ? "is-selected" : ""}`}
              aria-pressed={role === "business"}
              onClick={() => handleRoleChange("business")}
            >
              <strong>Food business</strong>
              <span>Bakery, restaurant, or supermarket with surplus food</span>
            </button>
            <button
              type="button"
              className={`role-option ${role === "receiving_organization" ? "is-selected" : ""}`}
              aria-pressed={role === "receiving_organization"}
              onClick={() => handleRoleChange("receiving_organization")}
            >
              <strong>Receiving organization</strong>
              <span>NGO, orphanage, or elderly care home collecting food</span>
            </button>
          </div>
        </div>

        <div className="form-grid-2">
          <Input
            label="Contact full name"
            name="fullName"
            required
            placeholder="e.g. Tariq Mansour"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <Input
            label="Work email"
            name="email"
            type="email"
            required
            placeholder="name@organization.org"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <Input
          label="Password"
          name="password"
          type="password"
          required
          placeholder="Minimum 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div className="form-grid-2">
          <Input
            label={role === "business" ? "Business name" : "Organization name"}
            name="organizationName"
            required
            placeholder={role === "business" ? "Fresh Oven Bakery" : "Hope Foundation"}
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
          />

          <div className="field">
            <label className="field-label" htmlFor="org-type-select">
              {role === "business" ? "Business type" : "Organization type"}
            </label>
            <select
              id="org-type-select"
              name="organizationType"
              className="field-control"
              value={orgType}
              onChange={(e) => setOrgType(e.target.value as BusinessType | OrganizationType)}
            >
              {role === "business" ? (
                <>
                  <option value="bakery">Bakery</option>
                  <option value="restaurant">Restaurant</option>
                  <option value="supermarket">Supermarket</option>
                  <option value="other">Other food provider</option>
                </>
              ) : (
                <>
                  <option value="NGO">NGO</option>
                  <option value="orphanage">Orphanage</option>
                  <option value="elderly_care_home">Elderly care home</option>
                </>
              )}
            </select>
          </div>
        </div>

        <div className="form-grid-2">
          <Input
            label="Phone number"
            name="phone"
            type="tel"
            placeholder="+1 555 0142"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Input
            label="Pickup / street address"
            name="address"
            required
            placeholder="Main Street 14"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>

        <div className="form-grid-2">
          <Input
            label="City"
            name="city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <Input
            label="Country"
            name="country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          />
        </div>

        <Button type="submit" variant="basil" fullWidth loading={isLoading}>
          Submit account for activation
        </Button>
      </form>
    </div>
  );
}
