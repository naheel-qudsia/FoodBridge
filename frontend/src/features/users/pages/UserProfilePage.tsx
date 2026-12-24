import {
  useEffect,
  useState,
  type FormEvent,
  type CSSProperties,
} from "react";

import {
  getMyUserProfileApi,
  updateMyUserProfileApi,
} from "../api/users.api";

import type { UserProfile } from "../users.types";

const fieldStyle: CSSProperties = {
  width: "100%",
  minHeight: "44px",
  padding: "11px 13px",
  border: "1px solid #dce4dc",
  borderRadius: "9px",
  background: "#ffffff",
  color: "#253b2d",
  fontSize: "14px",
  boxSizing: "border-box",
  outlineColor: "#276749",
};

const readOnlyStyle: CSSProperties = {
  ...fieldStyle,
  background: "#f5f7f4",
  color: "#66756b",
  cursor: "not-allowed",
};

const labelStyle: CSSProperties = {
  display: "block",
  marginBottom: "8px",
  color: "#344a39",
  fontSize: "13px",
  fontWeight: 650,
};

export default function UserProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [fullName, setFullName] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load the personal profile.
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

  // Update the personal profile.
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

  const initials = profile?.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  if (loading) {
    return (
      <div className="dash-card">
        <p>Loading your personal profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="dash-card">
        <h2>Unable to load your profile</h2>
        <p role="alert" style={{ color: "#b91c1c" }}>
          {error || "Profile not found."}
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "grid",
        gap: "22px",
        maxWidth: "850px",
      }}
    >
      {/* Profile introduction */}
      <section
        style={{
          display: "flex",
          alignItems: "center",
          gap: "18px",
          flexWrap: "wrap",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            width: "68px",
            height: "68px",
            borderRadius: "18px",
            background: "#e5efe6",
            color: "#276749",
            display: "grid",
            placeItems: "center",
            fontSize: "22px",
            fontWeight: 800,
          }}
        >
          {initials || "U"}
        </div>

        <div>
          <h2
            style={{
              margin: "0 0 6px",
              fontSize: "21px",
              color: "#1c2b22",
            }}
          >
            Personal Information
          </h2>

          <p
            style={{
              margin: 0,
              color: "#66756b",
              fontSize: "14px",
              lineHeight: 1.6,
            }}
          >
            Manage your personal details and FoodBridge account information.
          </p>
        </div>
      </section>

      {/* Account summary */}
      <section className="dash-card">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            flexWrap: "wrap",
            marginBottom: "22px",
          }}
        >
          <div>
            <h3
              style={{
                margin: "0 0 6px",
                fontSize: "17px",
                color: "#1c2b22",
              }}
            >
              Account Details
            </h3>

            <p
              style={{
                margin: 0,
                color: "#66756b",
                fontSize: "13px",
              }}
            >
              Your registered account information.
            </p>
          </div>

          <span
            style={{
              padding: "6px 12px",
              borderRadius: "30px",
              background:
                profile.accountStatus === "active"
                  ? "#e8f4ea"
                  : "#f3f0e7",
              color:
                profile.accountStatus === "active"
                  ? "#276749"
                  : "#80652f",
              fontSize: "12px",
              fontWeight: 700,
            }}
          >
            {profile.accountStatus.replaceAll("_", " ")}
          </span>
        </div>

        {/* Notifications */}
        {success && (
          <div
            role="status"
            style={{
              padding: "12px 14px",
              marginBottom: "18px",
              borderRadius: "9px",
              background: "#e8f4ea",
              color: "#276749",
              fontSize: "13px",
            }}
          >
            {success}
          </div>
        )}

        {error && (
          <div
            role="alert"
            style={{
              padding: "12px 14px",
              marginBottom: "18px",
              borderRadius: "9px",
              background: "#fff0f0",
              color: "#b42318",
              fontSize: "13px",
            }}
          >
            {error}
          </div>
        )}

        {/* Profile form */}
        <form onSubmit={handleSubmit}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "22px",
            }}
          >
            <div>
              <label htmlFor="fullName" style={labelStyle}>
                Full Name
              </label>

              <input
                id="fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setSuccess("");
                }}
                style={fieldStyle}
              />
            </div>

            <div>
              <label htmlFor="email" style={labelStyle}>
                Email Address
              </label>

              <input
                id="email"
                type="email"
                value={profile.email}
                readOnly
                style={readOnlyStyle}
              />
            </div>

            <div>
              <label htmlFor="role" style={labelStyle}>
                Account Role
              </label>

              <input
                id="role"
                value={profile.role.replaceAll("_", " ")}
                readOnly
                style={readOnlyStyle}
              />
            </div>

            <div>
              <label htmlFor="accountStatus" style={labelStyle}>
                Account Status
              </label>

              <input
                id="accountStatus"
                value={profile.accountStatus.replaceAll("_", " ")}
                readOnly
                style={readOnlyStyle}
              />
            </div>

            <div style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="createdAt" style={labelStyle}>
                Member Since
              </label>

              <input
                id="createdAt"
                value={new Date(profile.createdAt).toLocaleDateString()}
                readOnly
                style={readOnlyStyle}
              />
            </div>
          </div>

          {/* Form actions */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: "26px",
              paddingTop: "20px",
              borderTop: "1px solid #e8eee8",
            }}
          >
            <button
              type="submit"
              disabled={saving || fullName.trim() === profile.fullName}
              style={{
                minWidth: "150px",
                minHeight: "44px",
                padding: "11px 20px",
                background:
                  saving || fullName.trim() === profile.fullName
                    ? "#8da596"
                    : "#276749",
                color: "#ffffff",
                border: "none",
                borderRadius: "9px",
                cursor:
                  saving || fullName.trim() === profile.fullName
                    ? "not-allowed"
                    : "pointer",
                fontWeight: 650,
                fontSize: "14px",
              }}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </section>

      {/* Account information note */}
      <section
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: "12px",
          padding: "16px 18px",
          borderRadius: "12px",
          background: "#edf3ed",
          border: "1px solid #dce8dd",
        }}
      >
        <span style={{ color: "#276749", fontSize: "18px" }}>ⓘ</span>

        <div>
          <strong
            style={{
              display: "block",
              marginBottom: "4px",
              fontSize: "13px",
              color: "#28543b",
            }}
          >
            Account information
          </strong>

          <p
            style={{
              margin: 0,
              color: "#607164",
              fontSize: "12px",
              lineHeight: 1.6,
            }}
          >
            Your email address and account details are managed by FoodBridge.
            Contact support if you need to change information that cannot be
            edited here.
          </p>
        </div>
      </section>
    </div>
  );
}