import { useEffect, useState } from "react";

import { listAdminAccountsApi } from "../api/admin.api";
import type { AdminAccount } from "../admin.types";

import "../admin.css";

interface Props {
  onNavigate: (path: string) => void;
}

function formatDate(value: string | null): string {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getAccountName(account: AdminAccount): string {
  return account.accountName || account.fullName;
}

export default function AdminDashboardPage({
  onNavigate,
}: Props) {
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const result = await listAdminAccountsApi();

        if (!cancelled) {
          setAccounts(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load dashboard information."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  const businesses = accounts.filter(
    (account) => account.role === "business"
  );

  const organizations = accounts.filter(
    (account) => account.role === "receiving_organization"
  );

  const activeAccounts = accounts.filter(
    (account) => account.accountStatus === "active"
  );

  const deactivatedAccounts = accounts.filter(
    (account) => account.accountStatus === "deactivated"
  );

  const recentAccounts = [...accounts]
    .sort(
      (a, b) =>
        new Date(b.createdAt ?? 0).getTime() -
        new Date(a.createdAt ?? 0).getTime()
    )
    .slice(0, 5);

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <span className="admin-eyebrow">FOODBRIDGE ADMINISTRATION</span>
          <h1>Platform overview</h1>
          <p>
            Monitor registered businesses and receiving organizations
            across FoodBridge.
          </p>
        </div>

        <button
          type="button"
          className="admin-primary-button"
          onClick={() => onNavigate("/admin/accounts")}
        >
          Manage accounts
          <span aria-hidden="true">→</span>
        </button>
      </div>

      {error && (
        <div className="admin-alert admin-alert-error" role="alert">
          {error}
        </div>
      )}

      <section className="admin-stat-grid" aria-label="Account statistics">
        <article className="admin-stat-card">
          <span className="admin-stat-label">Total accounts</span>
          <strong>
            {loading ? "—" : accounts.length}
          </strong>
          <span className="admin-stat-note">
            Businesses and organizations
          </span>
        </article>

        <article className="admin-stat-card">
          <span className="admin-stat-label">Businesses</span>
          <strong>
            {loading ? "—" : businesses.length}
          </strong>
          <span className="admin-stat-note">
            Registered food providers
          </span>
        </article>

        <article className="admin-stat-card">
          <span className="admin-stat-label">Organizations</span>
          <strong>
            {loading ? "—" : organizations.length}
          </strong>
          <span className="admin-stat-note">
            Registered food recipients
          </span>
        </article>

        <article className="admin-stat-card">
          <span className="admin-stat-label">Active accounts</span>
          <strong>
            {loading ? "—" : activeAccounts.length}
          </strong>
          <span className="admin-stat-note">
            Currently active
          </span>
        </article>

        <article className="admin-stat-card">
          <span className="admin-stat-label">Deactivated</span>
          <strong>
            {loading ? "—" : deactivatedAccounts.length}
          </strong>
          <span className="admin-stat-note">
            Accounts not currently active
          </span>
        </article>
      </section>

      <section className="admin-dashboard-grid">
        <article className="admin-panel admin-recent-panel">
          <div className="admin-panel-header">
            <div>
              <h2>Recently registered accounts</h2>
              <p>Most recently created business and organization accounts.</p>
            </div>

            <button
              type="button"
              className="admin-text-button"
              onClick={() => onNavigate("/admin/accounts")}
            >
              View all
            </button>
          </div>

          {loading ? (
            <div className="admin-empty-state">Loading accounts...</div>
          ) : recentAccounts.length === 0 ? (
            <div className="admin-empty-state">
              No registered accounts found.
            </div>
          ) : (
            <div className="admin-recent-list">
              {recentAccounts.map((account) => (
                <div
                  className="admin-recent-item"
                  key={account.userId}
                >
                  <div className="admin-account-avatar">
                    {getAccountName(account).charAt(0).toUpperCase()}
                  </div>

                  <div className="admin-recent-info">
                    <strong>{getAccountName(account)}</strong>
                    <span>{account.email}</span>
                  </div>

                  <div className="admin-recent-meta">
                    <span
                      className={`admin-status admin-status-${account.accountStatus}`}
                    >
                      {account.accountStatus.replace("_", " ")}
                    </span>
                    <time>{formatDate(account.createdAt)}</time>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>

        <article className="admin-panel admin-tools-panel">
          <div className="admin-panel-header">
            <div>
              <h2>Administration</h2>
              <p>Available platform management areas.</p>
            </div>
          </div>

          <button
            type="button"
            className="admin-tool-link"
            onClick={() => onNavigate("/admin/accounts")}
          >
            <span className="admin-tool-icon">01</span>
            <span>
              <strong>Account management</strong>
              <small>Review, activate, and deactivate accounts.</small>
            </span>
            <span className="admin-tool-arrow">→</span>
          </button>

          <div className="admin-tool-link admin-tool-disabled">
            <span className="admin-tool-icon">02</span>
            <span>
              <strong>Food listing moderation</strong>
              <small>Listing moderation API is not connected yet.</small>
            </span>
            <span className="admin-tool-label">In progress</span>
          </div>

          <button
            type="button"
            className="admin-tool-link"
            onClick={() => onNavigate("/admin/messages")}
          >
            <span className="admin-tool-icon">03</span>
            <span>
              <strong>Message monitoring</strong>
              <small>Open the communication monitoring section.</small>
            </span>
            <span className="admin-tool-arrow">→</span>
          </button>
        </article>
      </section>

      <p className="admin-data-note">
        Account statistics are loaded from the admin accounts API.
        Listing and platform activity statistics will be added when
        their backend endpoints are available.
      </p>
    </div>
  );
}