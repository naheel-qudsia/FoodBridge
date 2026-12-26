import { useState, type FormEvent } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import Input from "../../../components/common/Input";
import { useAuth } from "../../../hooks/useAuth";
import type { BusinessType } from "../../../types/user.types";
import { updateBusinessProfileApi } from "../api/businesses.api";

export default function BusinessProfilePage() {
  const { currentUser } = useAuth();
  const [name, setName] = useState(currentUser?.profile.name ?? "");
  const [type, setType] = useState<BusinessType>(
    (currentUser?.profile.type as BusinessType) ?? "bakery"
  );
  const [phone, setPhone] = useState(currentUser?.profile.phone ?? "");
  const [address, setAddress] = useState(currentUser?.profile.address ?? "");
  const [city, setCity] = useState(currentUser?.profile.city ?? "");
  const [country, setCountry] = useState(currentUser?.profile.country ?? "");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");
  const [error, setError] = useState("");

  if (!currentUser) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!currentUser) return;
    setError("");
    setSavedNotice("");
    if (!name.trim() || !address.trim()) {
      setError("Business name and pickup street address are required.");
      return;
    }
    setSaving(true);
    try {
      await updateBusinessProfileApi(currentUser.id, {
        name: name.trim(),
        type,
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        country: country.trim(),
      });
      setSavedNotice("Business profile details updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update business profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Business profile</h2>
          <p>Shown on donation listings so receiving organizations know where to collect food.</p>
        </div>
      </div>

      {savedNotice && (
        <div className="alert alert--success" style={{ marginBottom: 16 }} role="status">
          <span>{savedNotice}</span>
        </div>
      )}
      {error && (
        <div style={{ marginBottom: 16 }}>
          <ErrorMessage message={error} />
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 16, maxWidth: 640 }}>
        <div className="form-grid-2">
          <Input
            label="Business name"
            name="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <div className="field">
            <label className="field-label" htmlFor="business-type">
              Business type
            </label>
            <select
              id="business-type"
              className="field-control"
              value={type}
              onChange={(e) => setType(e.target.value as BusinessType)}
            >
              <option value="bakery">Bakery</option>
              <option value="restaurant">Restaurant</option>
              <option value="supermarket">Supermarket</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <div className="form-grid-2">
          <Input label="Phone" name="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Input
            label="Default pickup address"
            name="address"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>

        <div className="form-grid-2">
          <Input label="City" name="city" value={city} onChange={(e) => setCity(e.target.value)} />
          <Input
            label="Country"
            name="country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          />
        </div>

        <div>
          <Button type="submit" variant="basil" loading={saving}>
            Save business profile
          </Button>
        </div>
      </form>
    </section>
  );
}
