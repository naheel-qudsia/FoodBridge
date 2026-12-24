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

export default function BusinessProfilePage() {
  const [profile, setProfile] = useState<BusinessProfile | null>(null);

  const [form, setForm] = useState<BusinessFormValues>(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Update one form field
  function updateField<K extends keyof BusinessFormValues>(
    field: K,
    value: BusinessFormValues[K]
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  // Load business profile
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

  // Save business profile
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

  // Loading state
  if (loading) {
    return (
      <main className="profile-page">
        <LoadingSpinner label="Loading business profile..." />
      </main>
    );
  }

  // Profile not found
  if (!profile) {
    return (
      <main className="profile-page">
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2>Business profile</h2>
              <p>Manage your business information on FoodBridge.</p>
            </div>
          </div>

          <ErrorMessage
            title="Business profile unavailable"
            message={error || "Business profile not found."}
          />
        </section>
      </main>
    );
  }

  // Business profile form
  return (
    <main className="profile-page">
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2>Business profile</h2>
            <p>
              Manage your business information on FoodBridge.
              These details help receiving organizations identify
              your business and arrange food collection.
            </p>
          </div>
        </div>

        {success && (
          <div
            className="alert alert--success profile-feedback"
            role="status"
          >
            {success}
          </div>
        )}

        {error && (
          <div className="profile-feedback">
            <ErrorMessage message={error} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="profile-form">
          {/* Business information */}
          <div className="form-grid-2">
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
              <label
                className="field-label"
                htmlFor="businessType"
              >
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

          {/* Contact information */}
          <div className="form-grid-2">
            <Input
              label="Contact phone"
              id="businessPhone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
            />

            <Input
              label="Contact email"
              id="businessEmail"
              name="contactEmail"
              type="email"
              value={form.contactEmail}
              onChange={(e) =>
                updateField("contactEmail", e.target.value)
              }
            />
          </div>

          {/* Address information */}
          <Input
            label="Business address"
            id="businessAddress"
            name="address"
            type="text"
            required
            value={form.address}
            onChange={(e) => updateField("address", e.target.value)}
          />

          <div className="form-grid-2">
            <Input
              label="City"
              id="businessCity"
              name="city"
              value={form.city}
              onChange={(e) => updateField("city", e.target.value)}
            />

            <Input
              label="Country"
              id="businessCountry"
              name="country"
              value={form.country}
              onChange={(e) => updateField("country", e.target.value)}
            />
          </div>

          {/* Additional information */}
          <Input
            label="Website"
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
            value={form.description}
            onChange={(e) =>
              updateField("description", e.target.value)
            }
          />

          {/* Form actions */}
          <div className="profile-form-actions">
            <Button
              type="submit"
              variant="basil"
              loading={saving}
            >
              Save Business Profile
            </Button>
          </div>
        </form>
      </section>
    </main>
  );
}