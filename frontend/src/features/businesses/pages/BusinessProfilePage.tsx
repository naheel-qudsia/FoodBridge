
import { useEffect, useState, type FormEvent } from "react";

import Button from "../../../components/common/Button";
import Input from "../../../components/common/Input";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";

import type { BusinessType } from "../../../types/user.types";
import type { BusinessProfile } from "../businesses.types";

import {
  getBusinessProfileApi,
  updateBusinessProfileApi,
} from "../api/businesses.api";

interface BusinessFormValues {
  name: string;
  type: BusinessType;
  phone: string;
  contactEmail: string;
  address: string;
  city: string;
  country: string;
  websiteUrl: string;
  description: string;
}

const initialForm: BusinessFormValues = {
  name: "",
  type: "bakery",
  phone: "",
  contactEmail: "",
  address: "",
  city: "",
  country: "",
  websiteUrl: "",
  description: "",
};

function mapProfileToForm(
  business: BusinessProfile
): BusinessFormValues {
  return {
    name: business.name,
    type: business.type,
    phone: business.phone ?? "",
    contactEmail: business.contactEmail ?? "",
    address: business.address,
    city: business.city ?? "",
    country: business.country ?? "",
    websiteUrl: business.websiteUrl ?? "",
    description: business.description ?? "",
  };
}

function formatLabel(value: string) {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function BusinessProfilePage() {
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [form, setForm] = useState<BusinessFormValues>(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const hasChanges =
    profile !== null &&
    JSON.stringify(form) !== JSON.stringify(mapProfileToForm(profile));

  // Update one form field.
  function updateField<K extends keyof BusinessFormValues>(
    field: K,
    value: BusinessFormValues[K]
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setSuccess("");
    setError("");
  }

  // Load business profile.
  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const business = await getBusinessProfileApi();

        if (!isMounted) return;

        setProfile(business);
        setForm(mapProfileToForm(business));
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Could not load business profile."
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  // Save business profile.
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (form.name.trim().length < 2) {
      setError("Business name must be at least 2 characters.");
      return;
    }

    if (form.address.trim().length < 3) {
      setError("Address must be at least 3 characters.");
      return;
    }

    if (form.phone.trim() && form.phone.trim().length < 4) {
      setError("Phone number must be at least 4 characters.");
      return;
    }

    try {
      setSaving(true);

      const updatedBusiness = await updateBusinessProfileApi({
        name: form.name.trim(),
        type: form.type,
        phone: form.phone.trim() || null,
        contactEmail: form.contactEmail.trim() || null,
        address: form.address.trim(),
        city: form.city.trim() || null,
        country: form.country.trim() || null,
        websiteUrl: form.websiteUrl.trim() || null,
        description: form.description.trim() || null,
      });

      setProfile(updatedBusiness);
      setForm(mapProfileToForm(updatedBusiness));

      setSuccess("Business profile updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update business profile."
      );
    } finally {
      setSaving(false);
    }
  }

  const initials = form.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  // Loading state.
  if (loading) {
    return (
      <div className="dash-card business-profile-state">
        <LoadingSpinner label="Loading business profile..." />
      </div>
    );
  }

  // Profile not found.
  if (!profile) {
    return (
      <div className="dash-card business-profile-state">
        <h2>Business Profile</h2>
        <p>Manage your business information on FoodBridge.</p>

        <ErrorMessage
          title="Business profile unavailable"
          message={error || "Business profile not found."}
        />
      </div>
    );
  }

  return (
    <div className="business-profile-page">

      {/* Business profile introduction */}
      <section className="business-profile-intro">
        <div className="business-profile-avatar" aria-hidden="true">
          {initials || "B"}
        </div>

        <div className="business-profile-intro-text">
          <h2>Business Profile</h2>
          <p>
            Manage your business details and contact information
            on FoodBridge.
          </p>
        </div>
      </section>

      {/* Success notification */}
      {success && (
        <div className="profile-success-banner" role="status">
          <span className="profile-success-icon" aria-hidden="true">
            ✓
          </span>
          <span>{success}</span>
        </div>
      )}

      {/* Error notification */}
      {error && (
        <ErrorMessage
          title="Unable to save business profile"
          message={error}
        />
      )}

      <form onSubmit={handleSubmit} className="business-profile-form">

        {/* Business information */}
        <section className="dash-card">
          <div className="business-profile-section-heading">
            <h3>Business Information</h3>
            <p>Basic information about your business.</p>
          </div>

          <div className="business-profile-field-grid">
            <Input
              label="Business name"
              id="businessName"
              name="name"
              type="text"
              required
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
            />

            <div className="field">
              <label className="field-label" htmlFor="businessType">
                Business type
              </label>

              <select
                id="businessType"
                name="type"
                className="field-control"
                value={form.type}
                onChange={(e) =>
                  updateField("type", e.target.value as BusinessType)
                }
              >
                <option value="restaurant">Restaurant</option>
                <option value="bakery">Bakery</option>
                <option value="supermarket">Supermarket</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="business-profile-badges">
            <span className="business-profile-badge business-profile-badge--green">
              {formatLabel(form.type)}
            </span>

            <span className="business-profile-badge">
              Business Account
            </span>
          </div>
        </section>

        {/* Contact information */}
        <section className="dash-card">
          <div className="business-profile-section-heading">
            <h3>Contact Information</h3>
            <p>
              Contact details for receiving organizations and FoodBridge.
            </p>
          </div>

          <div className="business-profile-field-grid">
            <Input
              label="Contact phone"
              id="businessPhone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
            />

            <Input
              label="Contact email"
              id="businessEmail"
              name="contactEmail"
              type="email"
              autoComplete="email"
              value={form.contactEmail}
              onChange={(e) =>
                updateField("contactEmail", e.target.value)
              }
            />
          </div>
        </section>

        {/* Business location */}
        <section className="dash-card">
          <div className="business-profile-section-heading">
            <h3>Business Location</h3>
            <p>
              Where receiving organizations can find your business.
            </p>
          </div>

          <div className="business-profile-field-stack">
            <Input
              label="Business address"
              id="businessAddress"
              name="address"
              type="text"
              autoComplete="street-address"
              required
              value={form.address}
              onChange={(e) => updateField("address", e.target.value)}
            />

            <div className="business-profile-field-grid">
              <Input
                label="City"
                id="businessCity"
                name="city"
                autoComplete="address-level2"
                value={form.city}
                onChange={(e) => updateField("city", e.target.value)}
              />

              <Input
                label="Country"
                id="businessCountry"
                name="country"
                autoComplete="country-name"
                value={form.country}
                onChange={(e) => updateField("country", e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Additional information */}
        <section className="dash-card">
          <div className="business-profile-section-heading">
            <h3>Additional Information</h3>
            <p>
              Tell receiving organizations more about your business.
            </p>
          </div>

          <div className="business-profile-field-stack">
            <Input
              label="Business website"
              id="businessWebsite"
              name="websiteUrl"
              type="url"
              placeholder="https://example.com"
              value={form.websiteUrl}
              onChange={(e) =>
                updateField("websiteUrl", e.target.value)
              }
            />

            <Input
              label="Business description"
              id="businessDescription"
              name="description"
              multiline
              rows={4}
              maxLength={1000}
              hint="Describe your business and the food you typically provide."
              value={form.description}
              onChange={(e) =>
                updateField("description", e.target.value)
              }
            />

            <p className="business-profile-description-count">
              {form.description.length}/1000 characters
            </p>
          </div>
        </section>

        {/* Save changes */}
        <div className="business-profile-actions">
          <Button
            type="submit"
            variant="basil"
            loading={saving}
            disabled={!hasChanges || saving}
          >
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
