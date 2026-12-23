
import { useEffect, useState, type FormEvent } from "react";
import Button from "../../../components/common/Button";
import {
  getBusinessProfileApi,
  updateBusinessProfileApi,
} from "../api/businesses.api";

import type {
  BusinessProfile,
} from "../businesses.types";

import type {
  BusinessType,
} from "../../../types/user.types";

export default function BusinessProfilePage() {
  const [profile, setProfile] = useState<BusinessProfile | null>(null);

  const [name, setName] = useState("");
  const [type, setType] = useState<BusinessType>("bakery");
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

  // 1. Load business profile
  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const business = await getBusinessProfileApi();

        if (!isMounted) return;

        setProfile(business);
        setName(business.name);
        setType(business.type);
        setPhone(business.phone ?? "");
        setContactEmail(business.contactEmail ?? "");
        setAddress(business.address);
        setCity(business.city ?? "");
        setCountry(business.country ?? "");
        setWebsiteUrl(business.websiteUrl ?? "");
        setDescription(business.description ?? "");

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

  // 2. Update business profile
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (name.trim().length < 2) {
      setError("Business name must be at least 2 characters.");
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

    try {
      setSaving(true);

      const updatedBusiness = await updateBusinessProfileApi({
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

      setProfile(updatedBusiness);
      setName(updatedBusiness.name);
      setType(updatedBusiness.type);
      setPhone(updatedBusiness.phone ?? "");
      setContactEmail(updatedBusiness.contactEmail ?? "");
      setAddress(updatedBusiness.address);
      setCity(updatedBusiness.city ?? "");
      setCountry(updatedBusiness.country ?? "");
      setWebsiteUrl(updatedBusiness.websiteUrl ?? "");
      setDescription(updatedBusiness.description ?? "");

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

  if (loading) {
    return <main style={{ padding: "30px" }}>Loading business profile...</main>;
  }

  if (!profile) {
    return (
      <main style={{ maxWidth: "750px", margin: "40px auto", padding: "20px" }}>
        <h1>Business Profile</h1>
        <p role="alert" style={{ color: "#b91c1c" }}>
          {error || "Business profile not found."}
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
        <h1 style={{ marginTop: 0 }}>Business Profile</h1>

        <p style={{ color: "#6b7280" }}>
          Manage your business information on FoodBridge.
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
          style={{ display: "grid", gap: "22px", marginTop: "28px" }}
        >
          <div style={gridStyle}>
            <div style={fieldStyle}>
              <label htmlFor="businessName" style={labelStyle}>
                Business name
              </label>

              <input
                id="businessName"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={fieldStyle}>
              <label htmlFor="businessType" style={labelStyle}>
                Business type
              </label>

              <select
                id="businessType"
                value={type}
                onChange={(e) => setType(e.target.value as BusinessType)}
                style={inputStyle}
              >
                <option value="restaurant">Restaurant</option>
                <option value="bakery">Bakery</option>
                <option value="supermarket">Supermarket</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div style={gridStyle}>
            <div style={fieldStyle}>
              <label htmlFor="phone" style={labelStyle}>
                Contact phone
              </label>

              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={fieldStyle}>
              <label htmlFor="contactEmail" style={labelStyle}>
                Contact email
              </label>

              <input
                id="contactEmail"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          <div style={fieldStyle}>
            <label htmlFor="address" style={labelStyle}>
              Business address
            </label>

            <input
              id="address"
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
              <label htmlFor="city" style={labelStyle}>
                City
              </label>

              <input
                id="city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={fieldStyle}>
              <label htmlFor="country" style={labelStyle}>
                Country
              </label>

              <input
                id="country"
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          <div style={fieldStyle}>
            <label htmlFor="websiteUrl" style={labelStyle}>
              Website
            </label>

            <input
              id="websiteUrl"
              type="url"
              placeholder="https://example.com"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={fieldStyle}>
            <label htmlFor="description" style={labelStyle}>
              Business description
            </label>

            <textarea
              id="description"
              rows={4}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>

         <Button type="submit" isLoading={saving}>
  Save Business Profile
</Button>
        </form>
      </section>
    </main>
  );
}
