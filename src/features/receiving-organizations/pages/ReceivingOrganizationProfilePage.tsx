import { useState, type FormEvent } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import Input from "../../../components/common/Input";
import { useAuth } from "../../../hooks/useAuth";
import type { OrganizationType } from "../../../types/user.types";
import { updateReceivingOrganizationProfileApi } from "../api/receiving-organizations.api";

export default function ReceivingOrganizationProfilePage() {
  const { currentUser } = useAuth();
  const [name, setName] = useState(currentUser?.profile.name ?? "");
  const [type, setType] = useState<OrganizationType>(
    (currentUser?.profile.type as OrganizationType) ?? "NGO"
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
      setError("Organization name and street address are required.");
      return;
    }
    setSaving(true);
    try {
      await updateReceivingOrganizationProfileApi(currentUser.id, {
        name: name.trim(),
        type,
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        country: country.trim(),
      });
      setSavedNotice("Receiving organization profile updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update organization profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Receiving organization profile</h2>
          <p>Shared with food businesses when you request a pickup reservation.</p>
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
            label="Organization name"
            name="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <div className="field">
            <label className="field-label" htmlFor="org-type">
              Organization type
            </label>
            <select
              id="org-type"
              className="field-control"
              value={type}
              onChange={(e) => setType(e.target.value as OrganizationType)}
            >
              <option value="NGO">NGO</option>
              <option value="orphanage">Orphanage</option>
              <option value="elderly_care_home">Elderly care home</option>
            </select>
          </div>
        </div>

        <div className="form-grid-2">
          <Input label="Phone" name="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Input
            label="Street address"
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
            Save organization profile
          </Button>
        </div>
      </form>
    </section>
  );
}
