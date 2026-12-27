import {
  Activity,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Inbox,
  MessageSquare,
  Package,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import { getAdminDashboardSummaryApi } from "../api/admin.api";
import type { AdminDashboardSummary, AdminRecentActivity } from "../admin.types";
import "../admin.css";

interface AdminDashboardPageProps {
  onNavigate: (path: string) => void;
}

function getErrMessage(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback;
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Just now";
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getPercent(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((part / total) * 100));
}

function ActivityIcon({ type }: { type: AdminRecentActivity["type"] }) {
  switch (type) {
    case "account_registered":
      return <Users size={14} strokeWidth={2} aria-hidden="true" />;
    case "listing_created":
      return <Package size={14} strokeWidth={2} aria-hidden="true" />;
    case "request_submitted":
      return <Inbox size={14} strokeWidth={2} aria-hidden="true" />;
    case "pickup_scheduled":
      return <CalendarClock size={14} strokeWidth={2} aria-hidden="true" />;
    case "message_sent":
      return <MessageSquare size={14} strokeWidth={2} aria-hidden="true" />;
    case "collection_confirmed":
      return <CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" />;
    default:
      return <Activity size={14} strokeWidth={2} aria-hidden="true" />;
  }
}

export default function AdminDashboardPage({
  onNavigate,
}: AdminDashboardPageProps) {
  const [data, setData] = useState<AdminDashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await getAdminDashboardSummaryApi();
      setData(result);
    } catch (err) {
      setError(getErrMessage(err, "Unable to load admin summary."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    getAdminDashboardSummaryApi()
      .then((result) => {
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(getErrMessage(err, "Unable to load admin summary."));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (isLoading) {
    return (
      <div className="ov-loading">
        <LoadingSpinner label="Loading platform overview..." />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="ov-page">
        <ErrorMessage message={error ?? "Unable to load dashboard data."} />
        <div>
          <Button variant="outline" onClick={() => void loadSummary()}>
            <RefreshCw size={15} strokeWidth={2} aria-hidden="true" />
            <span>Try again</span>
          </Button>
        </div>
      </div>
    );
  }

  const { summary, recentActivity } = data;
  const activeListings =
    summary.listings.available + summary.listings.fullyReserved;

  return (
    <div className="ov-page">
      <section className="ov-welcome">
        <div className="ov-header-copy">
          <p className="ov-eyebrow">Platform Administration</p>
          <h1 className="ov-title">FoodBridge Oversight</h1>
          <p className="ov-subtitle">
            Monitor partner accounts, surplus food listings, donation flow, and
            read-only coordination messages from one place.
          </p>
        </div>
        <div className="ov-header-actions">
          <Button variant="outline" onClick={() => void loadSummary()}>
            <RefreshCw size={15} strokeWidth={2} aria-hidden="true" />
            <span>Refresh</span>
          </Button>
          <Button variant="basil" onClick={() => onNavigate("/admin/accounts")}>
            <ShieldCheck size={15} strokeWidth={2} aria-hidden="true" />
            <span>Manage Accounts</span>
          </Button>
        </div>
      </section>

      <section className="ov-kpi-strip" aria-label="Platform metrics">
        <button
          type="button"
          className="ov-kpi-cell"
          onClick={() => onNavigate("/admin/accounts")}
        >
          <div className="ov-kpi-top">
            <span className="ov-kpi-label">Managed Accounts</span>
            <span className="ov-kpi-icon ov-kpi-icon--emerald">
              <Users size={17} strokeWidth={2} aria-hidden="true" />
            </span>
          </div>
          <span className="ov-kpi-value">{summary.accounts.total}</span>
          <span className="ov-kpi-meta">
            {summary.accounts.businesses} businesses ·{" "}
            {summary.accounts.organizations} orgs
          </span>
        </button>

        <button
          type="button"
          className="ov-kpi-cell"
          onClick={() => onNavigate("/admin/listings")}
        >
          <div className="ov-kpi-top">
            <span className="ov-kpi-label">Active Listings</span>
            <span className="ov-kpi-icon ov-kpi-icon--emerald">
              <Package size={17} strokeWidth={2} aria-hidden="true" />
            </span>
          </div>
          <span className="ov-kpi-value">{activeListings}</span>
          <span className="ov-kpi-meta">
            {summary.listings.total} total · {summary.listings.completed}{" "}
            completed
          </span>
        </button>

        <div className="ov-kpi-cell ov-kpi-cell--static">
          <div className="ov-kpi-top">
            <span className="ov-kpi-label">Donation Requests</span>
            <span className="ov-kpi-icon ov-kpi-icon--amber">
              <Inbox size={17} strokeWidth={2} aria-hidden="true" />
            </span>
          </div>
          <span className="ov-kpi-value">{summary.requests.total}</span>
          <span className="ov-kpi-meta">
            {summary.requests.pending} pending · {summary.requests.collected}{" "}
            collected
          </span>
        </div>

        <button
          type="button"
          className="ov-kpi-cell"
          onClick={() => onNavigate("/admin/messages")}
        >
          <div className="ov-kpi-top">
            <span className="ov-kpi-label">Pickups &amp; Messages</span>
            <span className="ov-kpi-icon">
              <CalendarClock size={17} strokeWidth={2} aria-hidden="true" />
            </span>
          </div>
          <span className="ov-kpi-value">{summary.pickups.scheduled}</span>
          <span className="ov-kpi-meta">
            scheduled pickups · {summary.messages.total} messages
          </span>
        </button>
      </section>

      <div className="ov-workspace">
        <div className="ov-col">
          <section className="ov-panel">
            <header className="ov-panel-head">
              <div>
                <h2>Food Listings Breakdown</h2>
                <p className="ov-panel-sub">
                  Current lifecycle distribution across {summary.listings.total}{" "}
                  listings
                </p>
              </div>
              <button
                type="button"
                className="ov-panel-link"
                onClick={() => onNavigate("/admin/listings")}
              >
                <span>Open monitor</span>
                <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
              </button>
            </header>
            <div style={{ padding: "18px 20px" }}>
              <div className="adm-breakdown-list">
                <div className="adm-breakdown-row">
                  <div className="adm-breakdown-meta">
                    <span>Available</span>
                    <strong>{summary.listings.available}</strong>
                  </div>
                  <div className="adm-bar-track">
                    <div
                      className="adm-bar-fill"
                      style={{
                        width: `${getPercent(summary.listings.available, summary.listings.total)}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="adm-breakdown-row">
                  <div className="adm-breakdown-meta">
                    <span>Fully reserved</span>
                    <strong>{summary.listings.fullyReserved}</strong>
                  </div>
                  <div className="adm-bar-track">
                    <div
                      className="adm-bar-fill adm-bar-fill--accent"
                      style={{
                        width: `${getPercent(summary.listings.fullyReserved, summary.listings.total)}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="adm-breakdown-row">
                  <div className="adm-breakdown-meta">
                    <span>Completed</span>
                    <strong>{summary.listings.completed}</strong>
                  </div>
                  <div className="adm-bar-track">
                    <div
                      className="adm-bar-fill"
                      style={{
                        width: `${getPercent(summary.listings.completed, summary.listings.total)}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="adm-breakdown-row">
                  <div className="adm-breakdown-meta">
                    <span>Closed</span>
                    <strong>{summary.listings.closed}</strong>
                  </div>
                  <div className="adm-bar-track">
                    <div
                      className="adm-bar-fill adm-bar-fill--muted"
                      style={{
                        width: `${getPercent(summary.listings.closed, summary.listings.total)}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="adm-breakdown-row">
                  <div className="adm-breakdown-meta">
                    <span>Expired</span>
                    <strong>{summary.listings.expired}</strong>
                  </div>
                  <div className="adm-bar-track">
                    <div
                      className="adm-bar-fill adm-bar-fill--danger"
                      style={{
                        width: `${getPercent(summary.listings.expired, summary.listings.total)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="ov-panel">
            <header className="ov-panel-head">
              <div>
                <h2>Recent Platform Activity</h2>
                <p className="ov-panel-sub">
                  Latest account, listing, request, pickup, and confirmation
                  events
                </p>
              </div>
            </header>
            {recentActivity.length === 0 ? (
              <div className="ov-empty">
                <p>No recent activity has been recorded yet.</p>
              </div>
            ) : (
              <ul className="ov-list">
                {recentActivity.map((item) => (
                  <li key={item.id} className="ov-activity-item">
                    <span
                      className={`ov-activity-icon ${
                        item.type === "request_submitted"
                          ? "ov-activity-icon--accent"
                          : ""
                      }`}
                    >
                      <ActivityIcon type={item.type} />
                    </span>
                    <div className="ov-activity-body">
                      <p className="ov-activity-title">{item.description}</p>
                      <p className="ov-activity-time">
                        {formatDateTime(item.createdAt)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="ov-col">
          <section className="ov-panel">
            <header className="ov-panel-head">
              <div>
                <h2>Account Health</h2>
                <p className="ov-panel-sub">
                  Businesses and receiving organizations
                </p>
              </div>
              <button
                type="button"
                className="ov-panel-link"
                onClick={() => onNavigate("/admin/accounts")}
              >
                <span>View all</span>
                <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
              </button>
            </header>
            <div style={{ padding: "18px 20px" }}>
              <div className="adm-breakdown-list">
                <div className="adm-breakdown-row">
                  <div className="adm-breakdown-meta">
                    <span>Active accounts</span>
                    <strong>{summary.accounts.active}</strong>
                  </div>
                  <div className="adm-bar-track">
                    <div
                      className="adm-bar-fill"
                      style={{
                        width: `${getPercent(summary.accounts.active, summary.accounts.total)}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="adm-breakdown-row">
                  <div className="adm-breakdown-meta">
                    <span>Pending onboarding</span>
                    <strong>{summary.accounts.pending}</strong>
                  </div>
                  <div className="adm-bar-track">
                    <div
                      className="adm-bar-fill adm-bar-fill--accent"
                      style={{
                        width: `${getPercent(summary.accounts.pending, summary.accounts.total)}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="adm-breakdown-row">
                  <div className="adm-breakdown-meta">
                    <span>Deactivated</span>
                    <strong>{summary.accounts.deactivated}</strong>
                  </div>
                  <div className="adm-bar-track">
                    <div
                      className="adm-bar-fill adm-bar-fill--danger"
                      style={{
                        width: `${getPercent(summary.accounts.deactivated, summary.accounts.total)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="ov-panel">
            <header className="ov-panel-head">
              <div>
                <h2>Request &amp; Pickup Outcomes</h2>
                <p className="ov-panel-sub">Live coordination summary</p>
              </div>
            </header>
            <div className="ov-table-wrap">
              <table className="ov-table">
                <tbody>
                  <tr>
                    <td>Approved requests</td>
                    <td style={{ textAlign: "right", fontWeight: 700 }} className="tabular-nums">
                      {summary.requests.approved}
                    </td>
                  </tr>
                  <tr>
                    <td>Collected requests</td>
                    <td style={{ textAlign: "right", fontWeight: 700 }} className="tabular-nums">
                      {summary.requests.collected}
                    </td>
                  </tr>
                  <tr>
                    <td>Completed pickups</td>
                    <td style={{ textAlign: "right", fontWeight: 700 }} className="tabular-nums">
                      {summary.pickups.completed}
                    </td>
                  </tr>
                  <tr>
                    <td>Missed or cancelled pickups</td>
                    <td style={{ textAlign: "right", fontWeight: 700 }} className="tabular-nums">
                      {summary.pickups.missed + summary.pickups.cancelled}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="ov-panel">
            <header className="ov-panel-head">
              <div>
                <h2>Moderation Tools</h2>
                <p className="ov-panel-sub">Direct oversight actions</p>
              </div>
            </header>
            <div className="ov-actions-list">
              <button
                type="button"
                className="ov-action-btn"
                onClick={() => onNavigate("/admin/accounts")}
              >
                <div>
                  <strong>Manage Accounts</strong>
                  <span>Search, inspect, activate, or deactivate partners</span>
                </div>
                <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ov-action-btn"
                onClick={() => onNavigate("/admin/listings")}
              >
                <div>
                  <strong>Food Listing Monitor</strong>
                  <span>Audit all listings and close unsafe or expired entries</span>
                </div>
                <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ov-action-btn"
                onClick={() => onNavigate("/admin/messages")}
              >
                <div>
                  <strong>Monitored Messages</strong>
                  <span>Read-only audit log of request conversations</span>
                </div>
                <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
