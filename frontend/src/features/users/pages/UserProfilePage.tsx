
import { useEffect, useState, type FormEvent } from "react";

import {
  getMyUserProfileApi,
  updateMyUserProfileApi,
} from "../api/users.api";

import type { UserProfile } from "../users.types";

export default function UserProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [fullName, setFullName] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load the personal profile when the page opens
  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const user = await getMyUserProfileApi();

        if (!isMounted) return;

        setProfile(user);
        setFullName(user.fullName);

      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Could not load your profile."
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

  // Update personal profile
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmedName = fullName.trim();

    setError("");
    setSuccess("");

    if (trimmedName.length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }

    try {
      setSaving(true);

      const updatedUser = await updateMyUserProfileApi({
        fullName: trimmedName,
      });

      setProfile(updatedUser);
      setFullName(updatedUser.fullName);

      setSuccess("Your personal profile has been updated.");

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update your profile."
      );

    } finally {
      setSaving(false);
    }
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

  if (loading) {
    return <main style={{ padding: "30px" }}>Loading profile...</main>;
  }

  if (!profile) {
    return (
      <main style={{ maxWidth: "650px", margin: "40px auto", padding: "20px" }}>
        <h1>Personal Profile</h1>
        <p role="alert" style={{ color: "#b91c1c" }}>
          {error || "Profile not found."}
        </p>
      </main>
    );
  }

  return (
    <main
      style={{
        maxWidth: "750px",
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
        <h1 style={{ marginTop: 0 }}>Personal Profile</h1>

        <p style={{ color: "#6b7280" }}>
          View and update your FoodBridge account information.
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
          style={{ display: "grid", gap: "20px", marginTop: "25px" }}
        >
          <div>
            <label htmlFor="fullName" style={labelStyle}>
              Full name
            </label>

            <input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="email" style={labelStyle}>
              Email address
            </label>

            <input
              id="email"
              value={profile.email}
              readOnly
              style={{ ...inputStyle, background: "#f3f4f6" }}
            />
          </div>

          <div>
            <label htmlFor="role" style={labelStyle}>
              Account role
            </label>

            <input
              id="role"
              value={profile.role}
              readOnly
              style={{ ...inputStyle, background: "#f3f4f6" }}
            />
          </div>

          <div>
            <label htmlFor="accountStatus" style={labelStyle}>
              Account status
            </label>

            <input
              id="accountStatus"
              value={profile.accountStatus}
              readOnly
              style={{ ...inputStyle, background: "#f3f4f6" }}
            />
          </div>

          <div>
            <label htmlFor="createdAt" style={labelStyle}>
              Account created
            </label>

            <input
              id="createdAt"
              value={new Date(profile.createdAt).toLocaleString()}
              readOnly
              style={{ ...inputStyle, background: "#f3f4f6" }}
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
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </section>
    </main>
  );
}
