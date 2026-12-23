
import { useEffect, useState, type FormEvent } from "react";

import {
  getReceivingOrganizationProfileApi,
  updateReceivingOrganizationProfileApi,
} from "../api/receiving-organizations.api";

import type {
  ReceivingOrganizationProfile,
} from "../receiving-organizations.types";

import type {
  OrganizationType,
} from "../../../types/user.types";

export default function ReceivingOrganizationProfilePage() {
  const [profile, setProfile] =
    useState<ReceivingOrganizationProfile | null>(null);

  const [name, setName] = useState("");
  const [type, setType] = useState<OrganizationType>("NGO");
  const [phone, setPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // 1. Load organization profile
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
        setName(organization.name);
        setType(organization.type);
        setPhone(organization.phone ?? "");
        setContactEmail(organization.contactEmail ?? "");
        setAddress(organization.address);
        setCity(organization.city ?? "");
        setCountry(organization.country ?? "");
        setWebsiteUrl(organization.websiteUrl ?? "");
        setDescription(organization.description ?? "");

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

  // 2. Update organization profile
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (name.trim().length < 2) {
      setError("Organization name must be at least 2 characters.");
      return;
    }

    if (address.trim().length < 3) {
      setError("Address must be at least 3 characters.");
      return;
    }

    if (phone.trim() && phone.trim().length < 4) {
      setError("Phone number must be at least 4 characters.");
      return;
    }

    if (contactEmail.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setError("Please enter a valid contact email.");
      return;
    }

    if (websiteUrl.trim() &&
        !/^https?:\/\/.+/i.test(websiteUrl.trim())) {
      setError("Website must start with http:// or https://.");
      return;
    }

    try {
      setSaving(true);

      const updatedOrganization =
        await updateReceivingOrganizationProfileApi({
          name: name.trim(),
          type,
          phone: phone.trim() || null,
          contactEmail: contactEmail.trim() || null,
          address: address.trim(),
          city: city.trim() || null,
          country: country.trim() || null,
          websiteUrl: websiteUrl.trim() || null,
          description: description.trim() || null,
        });

      setProfile(updatedOrganization);
      setName(updatedOrganization.name);
      setType(updatedOrganization.type);
      setPhone(updatedOrganization.phone ?? "");
      setContactEmail(updatedOrganization.contactEmail ?? "");
      setAddress(updatedOrganization.address);
      setCity(updatedOrganization.city ?? "");
      setCountry(updatedOrganization.country ?? "");
      setWebsiteUrl(updatedOrganization.websiteUrl ?? "");
      setDescription(updatedOrganization.description ?? "");

      setSuccess("Receiving organization profile updated successfully.");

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

  if (loading) {
    return (
      <main style={{ padding: "30px" }}>
        Loading organization profile...
      </main>
    );
  }

  if (!profile) {
    return (
      <main style={{ maxWidth: "750px", margin: "40px auto", padding: "20px" }}>
        <h1>Receiving Organization Profile</h1>
        <p role="alert" style={{ color: "#b91c1c" }}>
          {error || "Organization profile not found."}
        </p>
      </main>
    );
  }

  const inputStyle = {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    boxSizing: "border-box" as const,
    fontSize: "14px",
  };

  const labelStyle = {
    display: "block",
    fontWeight: 600,
    marginBottom: "7px",
    fontSize: "14px",
  };

  const fieldStyle = {
    display: "grid",
    gap: "7px",
  };

  const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px",
  };

  return (
    <main
      style={{
        maxWidth: "850px",
        margin: "40px auto",
        padding: "20px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <section
        style={{
          background: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "14px",
          padding: "28px",
        }}
      >
        <h1 style={{ marginTop: 0 }}>
          Receiving Organization Profile
        </h1>

        <p style={{ color: "#6b7280" }}>
          Manage your organization's information on FoodBridge.
        </p>

        {success && (
          <p role="status" style={{ color: "#15803d" }}>
            {success}
          </p>
        )}

        {error && (
          <p role="alert" style={{ color: "#b91c1c" }}>
            {error}
          </p>
        )}

        <form
          onSubmit={handleSubmit}
          style={{
            display: "grid",
            gap: "22px",
            marginTop: "28px",
          }}
        >
          <div style={gridStyle}>
            <div style={fieldStyle}>
              <label htmlFor="organizationName" style={labelStyle}>
                Organization name
              </label>

              <input
                id="organizationName"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={fieldStyle}>
              <label htmlFor="organizationType" style={labelStyle}>
                Organization type
              </label>

              <select
                id="organizationType"
                value={type}
                onChange={(e) =>
                  setType(e.target.value as OrganizationType)
                }
                style={inputStyle}
              >
                <option value="NGO">NGO</option>
                <option value="orphanage">Orphanage</option>
                <option value="elderly_care_home">
                  Elderly care home
                </option>
              </select>
            </div>
          </div>

          <div style={gridStyle}>
            <div style={fieldStyle}>
              <label htmlFor="organizationPhone" style={labelStyle}>
                Contact phone
              </label>

              <input
                id="organizationPhone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={fieldStyle}>
              <label htmlFor="organizationEmail" style={labelStyle}>
                Contact email
              </label>

              <input
                id="organizationEmail"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          <div style={fieldStyle}>
            <label htmlFor="organizationAddress" style={labelStyle}>
              Street address
            </label>

            <input
              id="organizationAddress"
              type="text"
              required
              minLength={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={gridStyle}>
            <div style={fieldStyle}>
              <label htmlFor="organizationCity" style={labelStyle}>
                City
              </label>

              <input
                id="organizationCity"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={fieldStyle}>
              <label htmlFor="organizationCountry" style={labelStyle}>
                Country
              </label>

              <input
                id="organizationCountry"
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          <div style={fieldStyle}>
            <label htmlFor="organizationWebsite" style={labelStyle}>
              Website
            </label>

            <input
              id="organizationWebsite"
              type="url"
              placeholder="https://example.org"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={fieldStyle}>
            <label htmlFor="organizationDescription" style={labelStyle}>
              Organization description
            </label>

            <textarea
              id="organizationDescription"
              rows={4}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{
                ...inputStyle,
                resize: "vertical",
              }}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            style={{
              padding: "12px 20px",
              background: "#276749",
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              cursor: saving ? "not-allowed" : "pointer",
              opacity: saving ? 0.7 : 1,
              fontWeight: 600,
            }}
          >
            {saving ? "Saving..." : "Save Organization Profile"}
          </button>
        </form>
      </section>
    </main>
  );
}
