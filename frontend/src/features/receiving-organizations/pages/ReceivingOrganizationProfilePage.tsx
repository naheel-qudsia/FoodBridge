import { useEffect, useState, type FormEvent } from "react";

import Button from "../../../components/common/Button";
import Input from "../../../components/common/Input";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";

import type { OrganizationType } from "../../../types/user.types";
import type {
  ReceivingOrganizationProfile,
} from "../receiving-organizations.types";

import {
  getReceivingOrganizationProfileApi,
  updateReceivingOrganizationProfileApi,
} from "../api/receiving-organizations.api";

interface OrganizationFormValues {
  name: string;
  type: OrganizationType;
  phone: string;
  contactEmail: string;
  address: string;
  city: string;
  country: string;
  websiteUrl: string;
  description: string;
}

const initialForm: OrganizationFormValues = {
  name: "",
  type: "NGO",
  phone: "",
  contactEmail: "",
  address: "",
  city: "",
  country: "",
  websiteUrl: "",
  description: "",
};

function mapProfileToForm(
  organization: ReceivingOrganizationProfile
): OrganizationFormValues {
  return {
    name: organization.name,
    type: organization.type,
    phone: organization.phone ?? "",
    contactEmail: organization.contactEmail ?? "",
    address: organization.address,
    city: organization.city ?? "",
    country: organization.country ?? "",
    websiteUrl: organization.websiteUrl ?? "",
    description: organization.description ?? "",
  };
}

function formatLabel(value: string) {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function ReceivingOrganizationProfilePage() {
  const [profile, setProfile] =
    useState<ReceivingOrganizationProfile | null>(null);

  const [form, setForm] =
    useState<OrganizationFormValues>(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const hasChanges =
    profile !== null &&
    JSON.stringify(form) !== JSON.stringify(mapProfileToForm(profile));

  // Update one form field.
  function updateField<K extends keyof OrganizationFormValues>(
    field: K,
    value: OrganizationFormValues[K]
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setSuccess("");
    setError("");
  }

  // Load organization profile.
  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const organization =
          await getReceivingOrganizationProfileApi();

        if (!isMounted) return;

        setProfile(organization);
        setForm(mapProfileToForm(organization));
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Could not load organization profile."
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

  // Save organization profile.
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (form.name.trim().length < 2) {
      setError("Organization name must be at least 2 characters.");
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

    if (
      form.contactEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())
    ) {
      setError("Please enter a valid contact email.");
      return;
    }

    if (
      form.websiteUrl.trim() &&
      !/^https?:\/\/.+/i.test(form.websiteUrl.trim())
    ) {
      setError("Website must start with http:// or https://.");
      return;
    }

    try {
      setSaving(true);

      const updatedOrganization =
        await updateReceivingOrganizationProfileApi({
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

      setProfile(updatedOrganization);
      setForm(mapProfileToForm(updatedOrganization));

      setSuccess(
        "Receiving organization profile updated successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update organization profile."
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
      <div className="dash-card organization-profile-state">
        <LoadingSpinner label="Loading organization profile..." />
      </div>
    );
  }

  // Profile not found.
  if (!profile) {
    return (
      <div className="dash-card organization-profile-state">
        <h2>Receiving Organization Profile</h2>
        <p>Manage your organization's information on FoodBridge.</p>

        <ErrorMessage
          title="Organization profile unavailable"
          message={error || "Organization profile not found."}
        />
      </div>
    );
  }

  return (
    <div className="organization-profile-page">

      {/* Organization profile introduction */}
      <section className="organization-profile-intro">
        <div
          className="organization-profile-avatar"
          aria-hidden="true"
        >
          {initials || "O"}
        </div>

        <div className="organization-profile-intro-text">
          <h2>Receiving Organization Profile</h2>
          <p>
            Manage your organization's details and contact information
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
          title="Unable to save organization profile"
          message={error}
        />
      )}

      <form
        onSubmit={handleSubmit}
        className="organization-profile-form"
      >

        {/* Organization information */}
        <section className="dash-card">
          <div className="organization-profile-section-heading">
            <h3>Organization Information</h3>
            <p>Basic information about your organization.</p>
          </div>

          <div className="organization-profile-field-grid">
            <Input
              label="Organization name"
              id="organizationName"
              name="name"
              type="text"
              autoComplete="organization"
              required
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
            />

            <div className="field">
              <label
                className="field-label"
                htmlFor="organizationType"
              >
                Organization type
              </label>

              <select
                id="organizationType"
                name="type"
                className="field-control"
                value={form.type}
                onChange={(e) =>
                  updateField(
                    "type",
                    e.target.value as OrganizationType
                  )
                }
              >
                <option value="NGO">NGO</option>
                <option value="orphanage">Orphanage</option>
                <option value="elderly_care_home">
                  Elderly care home
                </option>
              </select>
            </div>
          </div>

          <div className="organization-profile-badges">
            <span className="organization-profile-badge organization-profile-badge--green">
              {formatLabel(form.type)}
            </span>

            <span className="organization-profile-badge">
              Receiving Organization
            </span>
          </div>
        </section>

        {/* Contact information */}
        <section className="dash-card">
          <div className="organization-profile-section-heading">
            <h3>Contact Information</h3>
            <p>
              Contact details for communication with FoodBridge
              and food businesses.
            </p>
          </div>

          <div className="organization-profile-field-grid">
            <Input
              label="Contact phone"
              id="organizationPhone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
            />

            <Input
              label="Contact email"
              id="organizationEmail"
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

        {/* Organization location */}
        <section className="dash-card">
          <div className="organization-profile-section-heading">
            <h3>Organization Location</h3>
            <p>
              Where food businesses can find your organization
              when arranging food collection.
            </p>
          </div>

          <div className="organization-profile-field-stack">
            <Input
              label="Street address"
              id="organizationAddress"
              name="address"
              type="text"
              autoComplete="street-address"
              required
              value={form.address}
              onChange={(e) => updateField("address", e.target.value)}
            />

            <div className="organization-profile-field-grid">
              <Input
                label="City"
                id="organizationCity"
                name="city"
                autoComplete="address-level2"
                value={form.city}
                onChange={(e) => updateField("city", e.target.value)}
              />

              <Input
                label="Country"
                id="organizationCountry"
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
          <div className="organization-profile-section-heading">
            <h3>Additional Information</h3>
            <p>
              Help food businesses understand your organization's
              work and needs.
            </p>
          </div>

          <div className="organization-profile-field-stack">
            <Input
              label="Organization website"
              id="organizationWebsite"
              name="websiteUrl"
              type="url"
              placeholder="https://example.org"
              value={form.websiteUrl}
              onChange={(e) =>
                updateField("websiteUrl", e.target.value)
              }
            />

            <Input
              label="Organization description"
              id="organizationDescription"
              name="description"
              multiline
              rows={4}
              maxLength={1000}
              hint="Describe your organization and the people or communities you support."
              value={form.description}
              onChange={(e) =>
                updateField("description", e.target.value)
              }
            />

            <p className="organization-profile-description-count">
              {form.description.length}/1000 characters
            </p>
          </div>
        </section>

        {/* Save changes */}
        <div className="organization-profile-actions">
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
