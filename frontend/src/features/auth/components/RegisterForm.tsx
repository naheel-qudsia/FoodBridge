
import { useState, type FormEvent } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import Input from "../../../components/common/Input";
import { useAuth } from "../../../hooks/useAuth";
import type {
  BusinessType,
  OrganizationType,
} from "../../../types/user.types";

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

type AccountType = "business" | "receiving_organization";

export default function RegisterForm({
  onSwitchToLogin,
}: RegisterFormProps) {
  const { register, isLoading } = useAuth();

  const [role, setRole] = useState<AccountType>("business");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType>("bakery");
  const [organizationType, setOrganizationType] =
    useState<OrganizationType>("NGO");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const isBusiness = role === "business";
  const accountLabel = isBusiness
    ? "Business"
    : "Receiving organization";

  function handleRoleChange(nextRole: AccountType) {
    setRole(nextRole);
    setBusinessType("bakery");
    setOrganizationType("NGO");
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (
      !fullName.trim() ||
      !email.trim() ||
      password.length < 8 ||
      !name.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !country.trim()
    ) {
      setError(
        "Complete all required fields. The password must contain at least 8 characters."
      );
      return;
    }

    const common = {
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      password,
    };

    const profileFields = {
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      country: country.trim(),
    };

    try {
      if (isBusiness) {
        await register({
          ...common,
          role: "business",
          profile: {
            ...profileFields,
            type: businessType,
          },
        });
      } else {
        await register({
          ...common,
          role: "receiving_organization",
          profile: {
            ...profileFields,
            type: organizationType,
          },
        });
      }

      // Registration does not sign the user in.
      // They must wait for Admin approval.
      setSubmitted(true);
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : `Could not submit the ${accountLabel} registration.`
      );
    }
  }

  if (submitted) {
    return (
      <div className="auth-card">
        <div
          className="auth-tabs"
          role="tablist"
          aria-label="Authentication mode"
        >
          <button
            type="button"
            className="auth-tab"
            onClick={onSwitchToLogin}
          >
            Log in
          </button>

          <button
            type="button"
            className="auth-tab is-active"
            aria-current="page"
          >
            Registration submitted
          </button>
        </div>

        <h1>Registration submitted</h1>

        <p className="auth-lead">
          Your {accountLabel} account has been created and is
          Pending Admin approval. You will be able to sign in
          after an administrator activates your account.
        </p>

        <Button
          variant="basil"
          fullWidth
          onClick={onSwitchToLogin}
        >
          Go to login
        </Button>
      </div>
    );
  }

  return (
    <div className="auth-card">
      <div
        className="auth-tabs"
        role="tablist"
        aria-label="Authentication mode"
      >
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

      <h1>
        {isBusiness
          ? "Register your business"
          : "Register your organization"}
      </h1>

      <p className="auth-lead">
        {isBusiness
          ? "Submit your business details to join FoodBridge and share surplus food."
          : "Submit your organization details to join FoodBridge and request donated food."}{" "}
        Your account will remain Pending until an administrator
        reviews and approves it.
      </p>

      <form
        className="auth-form"
        onSubmit={handleSubmit}
        noValidate
      >
        {error && <ErrorMessage message={error} />}

        {/* Account type */}
        <div className="field">
          <span className="field-label">Account type</span>

          <div className="role-chooser">
            <button
              type="button"
              className={`role-option ${
                role === "business" ? "is-selected" : ""
              }`}
              onClick={() => handleRoleChange("business")}
            >
              <strong>Food business</strong>
              <span>
                Bakery, restaurant, or supermarket with surplus food
              </span>
            </button>

            <button
              type="button"
              className={`role-option ${
                role === "receiving_organization"
                  ? "is-selected"
                  : ""
              }`}
              onClick={() =>
                handleRoleChange("receiving_organization")
              }
            >
              <strong>Receiving organization</strong>
              <span>
                NGO, orphanage, or elderly care home collecting food
              </span>
            </button>
          </div>
        </div>

        {/* Contact information */}
        <div className="form-grid-2">
          <Input
            label="Contact full name"
            name="fullName"
            required
            autoComplete="name"
            placeholder="e.g. Adam Mohammad"
            value={fullName}
            onChange={(event) =>
              setFullName(event.target.value)
            }
          />

          <Input
            label="Work email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder={
              isBusiness
                ? "name@business.com"
                : "name@organization.org"
            }
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
          />
        </div>

        <Input
          label="Password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="Minimum 8 characters"
          value={password}
          onChange={(event) =>
            setPassword(event.target.value)
          }
        />

        {/* Business or organization information */}
        <div className="form-grid-2">
          <Input
            label={
              isBusiness
                ? "Business name"
                : "Organization name"
            }
            name="name"
            required
            autoComplete="organization"
            placeholder={
              isBusiness
                ? "Fresh Oven Bakery"
                : "Hope Foundation"
            }
            value={name}
            onChange={(event) =>
              setName(event.target.value)
            }
          />

          <div className="field">
            <label
              className="field-label"
              htmlFor="profile-type-select"
            >
              {isBusiness
                ? "Business type"
                : "Organization type"}{" "}
              <span
                className="field-required"
                aria-hidden="true"
              >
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
                  setBusinessType(
                    event.target.value as BusinessType
                  )
                }
                required
              >
                <option value="bakery">Bakery</option>
                <option value="restaurant">Restaurant</option>
                <option value="supermarket">Supermarket</option>
                <option value="other">
                  Other food provider
                </option>
              </select>
            ) : (
              <select
                id="profile-type-select"
                name="organizationType"
                className="field-control"
                value={organizationType}
                onChange={(event) =>
                  setOrganizationType(
                    event.target.value as OrganizationType
                  )
                }
                required
              >
                <option value="NGO">NGO</option>
                <option value="orphanage">Orphanage</option>
                <option value="elderly_care_home">
                  Elderly care home
                </option>
              </select>
            )}
          </div>
        </div>

        {/* Contact details */}
        <div className="form-grid-2">
          <Input
            label="Phone number"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            placeholder="+961 70 123 456"
            value={phone}
            onChange={(event) =>
              setPhone(event.target.value)
            }
          />

          <Input
            label={
              isBusiness
                ? "Business address"
                : "Organization address"
            }
            name="address"
            required
            autoComplete="street-address"
            placeholder="Street and building"
            value={address}
            onChange={(event) =>
              setAddress(event.target.value)
            }
          />
        </div>

        <div className="form-grid-2">
          <Input
            label="City"
            name="city"
            required
            autoComplete="address-level2"
            placeholder="Beirut"
            value={city}
            onChange={(event) =>
              setCity(event.target.value)
            }
          />

          <Input
            label="Country"
            name="country"
            required
            autoComplete="country-name"
            placeholder="Lebanon"
            value={country}
            onChange={(event) =>
              setCountry(event.target.value)
            }
          />
        </div>

        <Button
          type="submit"
          variant="basil"
          fullWidth
          loading={isLoading}
        >
          Submit {accountLabel} registration
        </Button>
      </form>
    </div>
  );
}
