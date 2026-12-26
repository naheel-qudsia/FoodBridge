import { useState, type FormEvent } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import Input from "../../../components/common/Input";
import StatusBadge from "../../../components/common/StatusBadge";
import { useAuth } from "../../../hooks/useAuth";
import { formatDateTime, formatEnumLabel } from "../../../lib/utils";
import { updateMyUserProfileApi } from "../api/users.api";

export default function UserProfilePage() {
  const { currentUser } = useAuth();
  const [fullName, setFullName] = useState(currentUser?.fullName ?? "");
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");
  const [error, setError] = useState("");

  if (!currentUser) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!currentUser) return;
    setError("");
    setSavedMessage("");
    if (!fullName.trim()) {
      setError("Full name is required.");
      return;
    }
    setSaving(true);
    try {
      await updateMyUserProfileApi(currentUser.id, { fullName: fullName.trim() });
      setSavedMessage("Your personal contact name has been updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>User account</h2>
          <p>Review your FoodBridge credentials, role assignment, and verification status.</p>
        </div>
        <StatusBadge status={currentUser.accountStatus} />
      </div>

      {savedMessage && (
        <div className="alert alert--success" style={{ marginBottom: 16 }} role="status">
          <span>{savedMessage}</span>
        </div>
      )}

      {error && (
        <div style={{ marginBottom: 16 }}>
          <ErrorMessage message={error} />
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 16, maxWidth: 560 }}>
        <Input
          label="Full name"
          name="fullName"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />

        <Input label="Email address" name="email" value={currentUser.email} disabled />

        <div className="form-grid-2">
          <Input
            label="Platform role"
            name="role"
            value={formatEnumLabel(currentUser.role)}
            disabled
          />
          <Input
            label="Account created"
            name="createdAt"
            value={formatDateTime(currentUser.createdAt)}
            disabled
          />
        </div>

        <div>
          <Button type="submit" variant="basil" loading={saving}>
            Save user profile
          </Button>
        </div>
      </form>
    </section>
  );
}
