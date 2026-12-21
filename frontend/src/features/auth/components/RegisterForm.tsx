import { useState, type FormEvent } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import Input from "../../../components/common/Input";
import { useAuth } from "../../../hooks/useAuth";
import type { BusinessType } from "../../../types/user.types";

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

export default function RegisterForm({ onSwitchToLogin }: RegisterFormProps) {
  const { register, isLoading } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType>("bakery");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (
      !fullName.trim() ||
      !email.trim() ||
      password.length < 8 ||
      !businessName.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !country.trim()
    ) {
      setError("Complete all required fields. The password must contain at least 8 characters.");
      return;
    }

    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        role: "business",
        profile: {
          name: businessName.trim(),
          type: businessType,
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          country: country.trim(),
        },
      });

      // Registration does not sign the user in. They must wait for Admin approval.
      setSubmitted(true);
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Could not submit the Business registration."
      );
    }
  }

  if (submitted) {
    return (
      <div className="auth-card">
        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button type="button" className="auth-tab" onClick={onSwitchToLogin}>
            Log in
          </button>
          <button type="button" className="auth-tab is-active" aria-current="page">
            Registration submitted
          </button>
        </div>

        <h1>Registration submitted</h1>
        <p className="auth-lead">
          Your Business account has been created and is Pending Admin approval. You will be
          able to access Business features after an administrator activates your account.
        </p>
        <Button variant="basil" fullWidth onClick={onSwitchToLogin}>
          Go to login
        </Button>
      </div>
    );
  }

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
        <button type="button" className="auth-tab is-active" role="tab" aria-selected="true">
          Register
        </button>
      </div>

      <h1>Register your business</h1>
      <p className="auth-lead">
        Submit your business details to join FoodBridge. Your account will remain Pending
        until an administrator reviews and approves it.
      </p>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error && <ErrorMessage message={error} />}

        <div className="form-grid-2">
          <Input
            label="Contact full name"
            name="fullName"
            required
            autoComplete="name"
            placeholder="e.g. Adam Mohammad"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
          />
          <Input
            label="Work email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="name@business.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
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
          onChange={(event) => setPassword(event.target.value)}
        />

        <div className="form-grid-2">
          <Input
            label="Business name"
            name="businessName"
            required
            autoComplete="organization"
            placeholder="Fresh Oven Bakery"
            value={businessName}
            onChange={(event) => setBusinessName(event.target.value)}
          />

          <div className="field">
            <label className="field-label" htmlFor="business-type-select">
              Business type <span className="field-required" aria-hidden="true">*</span>
            </label>
            <select
              id="business-type-select"
              name="businessType"
              className="field-control"
              value={businessType}
              onChange={(event) => setBusinessType(event.target.value as BusinessType)}
              required
            >
              <option value="bakery">Bakery</option>
              <option value="restaurant">Restaurant</option>
              <option value="supermarket">Supermarket</option>
              <option value="other">Other food provider</option>
            </select>
          </div>
        </div>

        <div className="form-grid-2">
          <Input
            label="Phone number"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            placeholder="+961 70 123 456"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
          <Input
            label="Business address"
            name="address"
            required
            autoComplete="street-address"
            placeholder="Street and building"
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
            placeholder="Beirut"
            value={city}
            onChange={(event) => setCity(event.target.value)}
          />
          <Input
            label="Country"
            name="country"
            required
            autoComplete="country-name"
            placeholder="Lebanon"
            value={country}
            onChange={(event) => setCountry(event.target.value)}
          />
        </div>

        <Button type="submit" variant="basil" fullWidth loading={isLoading}>
          Submit Business registration
        </Button>
      </form>
    </div>
  );
}
