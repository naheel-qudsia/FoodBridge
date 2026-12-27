<<<<<<< ours

import { useEffect, useState } from "react";

import {
  getAdminDashboardSummaryApi,
} from "../api/admin.api";

import type {
  AdminDashboardSummary,
  AdminRecentActivity,
} from "../admin.types";

import "../admin.css";

interface Props {
  onNavigate: (path: string) => void;
}

function formatDate(value: string): string {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatActivityType(type: string): string {
  const labels: Record<string, string> = {
    account_registered: "Account registered",
    listing_created: "Food listing created",
    request_submitted: "Donation request submitted",
    pickup_scheduled: "Pickup scheduled",
    message_sent: "Message sent",
    collection_confirmed: "Collection confirmed",
  };

  return labels[type] ?? type.replaceAll("_", " ");
}

function getActivityInitial(type: string): string {
  switch (type) {
    case "account_registered":
      return "A";
    case "listing_created":
      return "L";
    case "request_submitted":
      return "R";
    case "pickup_scheduled":
      return "P";
    case "message_sent":
      return "M";
    case "collection_confirmed":
      return "C";
    default:
      return "•";
  }
}

interface StatCardProps {
  label: string;
  value: number;
  note: string;
}

function StatCard({ label, value, note }: StatCardProps) {
  return (
    <article className="admin-stat-card">
      <span className="admin-stat-label">{label}</span>
      <strong>{value}</strong>
      <span className="admin-stat-note">{note}</span>
    </article>
  );
}

interface BreakdownItemProps {
  label: string;
  value: number;
}

function BreakdownItem({ label, value }: BreakdownItemProps) {
  return (
    <div className="admin-breakdown-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function RecentActivityList({
  activities,
}: {
  activities: AdminRecentActivity[];
}) {
  if (activities.length === 0) {
    return (
      <div className="admin-empty-state">
        No recent platform activity found.
      </div>
    );
  }

  return (
    <div className="admin-recent-list">
      {activities.map((activity) => (
        <div className="admin-recent-item" key={activity.id}>
          <div className="admin-account-avatar">
            {getActivityInitial(activity.type)}
          </div>

          <div className="admin-recent-info">
            <strong>{formatActivityType(activity.type)}</strong>
            <span>{activity.description}</span>
          </div>

          <div className="admin-recent-meta">
            <time>{formatDate(activity.createdAt)}</time>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboardPage({ onNavigate }: Props) {
  const [dashboard, setDashboard] =
    useState<AdminDashboardSummary | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const result = await getAdminDashboardSummaryApi();

        if (!cancelled) {
          setDashboard(result);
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

  const summary = dashboard?.summary;

  return (
    <div className="admin-page">
      {/* ======================================
          PAGE HEADER
      ====================================== */}

      <div className="admin-page-header">
        <div>
          <span className="admin-eyebrow">
            FOODBRIDGE ADMINISTRATION
          </span>

          <h1>Platform overview</h1>

          <p>
            Monitor accounts, food donations, requests,
            pickups, and platform communication.
          </p>
        </div>

        <div className="admin-dashboard-actions">
          <button
            type="button"
            className="admin-primary-button"
            onClick={() => onNavigate("/admin/accounts")}
          >
            Manage accounts
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      {/* ======================================
          ERROR MESSAGE
      ====================================== */}

      {error && (
        <div
          className="admin-alert admin-alert-error"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* ======================================
          MAIN PLATFORM STATISTICS
      ====================================== */}

      <section
        className="admin-stat-grid admin-platform-stat-grid"
        aria-label="Platform statistics"
      >
        <StatCard
          label="Total accounts"
          value={summary?.accounts.total ?? 0}
          note="Businesses and organizations"
        />

        <StatCard
          label="Businesses"
          value={summary?.accounts.businesses ?? 0}
          note="Registered food providers"
        />

        <StatCard
          label="Organizations"
          value={summary?.accounts.organizations ?? 0}
          note="Registered food recipients"
        />

        <StatCard
          label="Food listings"
          value={summary?.listings.total ?? 0}
          note="All listing statuses"
        />

        <StatCard
          label="Donation requests"
          value={summary?.requests.total ?? 0}
          note="All request statuses"
        />

        <StatCard
          label="Platform messages"
          value={summary?.messages.total ?? 0}
          note="Messages recorded"
        />
      </section>

      {loading && (
        <div className="admin-empty-state">
          Loading platform statistics...
        </div>
      )}

      {/* ======================================
          ACCOUNT AND LISTING BREAKDOWNS
      ====================================== */}

      <section className="admin-dashboard-grid">
        <article className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <h2>Account status</h2>
              <p>Current Business and Organization accounts.</p>
            </div>

            <button
              type="button"
              className="admin-text-button"
              onClick={() => onNavigate("/admin/accounts")}
            >
              Manage
            </button>
          </div>

          <div className="admin-breakdown-list">
            <BreakdownItem
              label="Active accounts"
              value={summary?.accounts.active ?? 0}
            />

            <BreakdownItem
              label="Deactivated accounts"
              value={summary?.accounts.deactivated ?? 0}
            />

            <BreakdownItem
              label="Pending accounts"
              value={summary?.accounts.pending ?? 0}
            />
          </div>
        </article>

        <article className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <h2>Food listing status</h2>
              <p>Overview of all food donation listings.</p>
            </div>

            <button
              type="button"
              className="admin-text-button"
              onClick={() => onNavigate("/admin/listings")}
            >
              Monitor
            </button>
          </div>

          <div className="admin-breakdown-list">
            <BreakdownItem
              label="Available"
              value={summary?.listings.available ?? 0}
            />

            <BreakdownItem
              label="Fully reserved"
              value={summary?.listings.fullyReserved ?? 0}
            />

            <BreakdownItem
              label="Completed"
              value={summary?.listings.completed ?? 0}
            />

            <BreakdownItem
              label="Closed"
              value={summary?.listings.closed ?? 0}
            />

            <BreakdownItem
              label="Expired"
              value={summary?.listings.expired ?? 0}
            />
          </div>
        </article>
      </section>

      {/* ======================================
          REQUEST AND PICKUP BREAKDOWNS
      ====================================== */}

      <section className="admin-dashboard-grid">
        <article className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <h2>Donation requests</h2>
              <p>Request activity and current statuses.</p>
            </div>
          </div>

          <div className="admin-breakdown-list">
            <BreakdownItem
              label="Pending"
              value={summary?.requests.pending ?? 0}
            />

            <BreakdownItem
              label="Approved"
              value={summary?.requests.approved ?? 0}
            />

            <BreakdownItem
              label="Rejected"
              value={summary?.requests.rejected ?? 0}
            />

            <BreakdownItem
              label="Cancelled"
              value={summary?.requests.cancelled ?? 0}
            />

            <BreakdownItem
              label="Collected"
              value={summary?.requests.collected ?? 0}
            />

            <BreakdownItem
              label="Not collected"
              value={summary?.requests.notCollected ?? 0}
            />
          </div>
        </article>

        <article className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <h2>Pickup activity</h2>
              <p>Overview of scheduled food handovers.</p>
            </div>
          </div>

          <div className="admin-breakdown-list">
            <BreakdownItem
              label="Scheduled"
              value={summary?.pickups.scheduled ?? 0}
            />

            <BreakdownItem
              label="Completed"
              value={summary?.pickups.completed ?? 0}
            />

            <BreakdownItem
              label="Cancelled"
              value={summary?.pickups.cancelled ?? 0}
            />

            <BreakdownItem
              label="Missed"
              value={summary?.pickups.missed ?? 0}
            />
          </div>
        </article>
      </section>

      {/* ======================================
          RECENT ACTIVITY AND ADMINISTRATION
      ====================================== */}

      <section className="admin-dashboard-grid">
        <article className="admin-panel admin-recent-panel">
          <div className="admin-panel-header">
            <div>
              <h2>Recent platform activity</h2>
              <p>
                Latest registrations, listings, requests,
                pickups, messages, and collections.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="admin-empty-state">
              Loading recent activity...
            </div>
          ) : (
            <RecentActivityList
              activities={dashboard?.recentActivity ?? []}
            />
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
              <small>
                Review, activate, and deactivate accounts.
              </small>
            </span>

            <span className="admin-tool-arrow">→</span>
          </button>

          <button
            type="button"
            className="admin-tool-link"
            onClick={() => onNavigate("/admin/listings")}
          >
            <span className="admin-tool-icon">02</span>

            <span>
              <strong>Food listing moderation</strong>
              <small>
                Monitor donations and close inappropriate listings.
              </small>
            </span>

            <span className="admin-tool-arrow">→</span>
          </button>

          <button
            type="button"
            className="admin-tool-link"
            onClick={() => onNavigate("/admin/messages")}
          >
            <span className="admin-tool-icon">03</span>

            <span>
              <strong>Message monitoring</strong>
              <small>
                Review communication between platform participants.
              </small>
            </span>

            <span className="admin-tool-arrow">→</span>
          </button>
        </article>
      </section>

      <p className="admin-data-note">
        Dashboard statistics are retrieved from the FoodBridge
        database. Recent activity shows recorded platform events.
      </p>
    </div>
  );
}
=======
import { useEffect,useState } from 'react';
import { apiRequest } from '../../../lib/api/client';
import type { ApiSuccessPayload } from '../../../types/api.types';
export default function AdminDashboardPage({onNavigate}:{onNavigate:(path:string)=>void}){const [data,setData]=useState<Record<string,number>|null>(null),[error,setError]=useState('');useEffect(()=>{let active=true;apiRequest<ApiSuccessPayload<Record<string,number>>>('/admin/overview').then(r=>{if(active)setData(r.data);}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[]);return <div className="dash-card"><h2>Platform overview</h2>{error?<p role="alert">{error}</p>:!data?<p role="status">Loading…</p>:<div className="dash-grid">{Object.entries(data).map(([key,value])=><article className="dash-quick-card" key={key}><strong>{value}</strong><span>{key.replaceAll('_',' ')}</span></article>)}</div>}<button onClick={()=>onNavigate('/admin/accounts')}>Manage accounts</button></div>}
>>>>>>> theirs
