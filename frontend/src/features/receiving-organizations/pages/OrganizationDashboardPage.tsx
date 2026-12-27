import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Inbox,
  Package,
  RefreshCw,
} from "lucide-react";
import { useEffect, useState } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import StatusBadge from "../../../components/common/StatusBadge";
import { useAuth } from "../../../hooks/useAuth";
import { formatDateTime } from "../../../lib/utils";
import { listMyRequestsApi } from "../../donation-requests/api/requests.api";
import type { DonationRequest } from "../../donation-requests/requests.types";
import { listListingsApi } from "../../food-listings/api/listings.api";
import { getListingQuantities } from "../../food-listings/listing-quantities";
import type { FoodListing } from "../../food-listings/listings.types";
import { listConversationsApi } from "../../messages/api/messages.api";
import type { ConversationSummary } from "../../messages/messages.types";
import { listMyPickupSchedulesApi } from "../../pickup-schedules/api/pickups.api";
import type { PickupSchedule } from "../../pickup-schedules/pickups.types";

interface OrganizationDashboardPageProps {
  onNavigate: (path: string) => void;
}

interface OrganizationDashboardData {
  listings: FoodListing[];
  requests: DonationRequest[];
  schedules: PickupSchedule[];
  conversations: ConversationSummary[];
}

export default function OrganizationDashboardPage({
  onNavigate,
}: OrganizationDashboardPageProps) {
  const { currentUser } = useAuth();
  const [data, setData] = useState<OrganizationDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchOverview() {
      setLoading(true);
      setError("");
      try {
        const [listings, requests, schedules, conversations] =
          await Promise.all([
            listListingsApi(),
            listMyRequestsApi(),
            listMyPickupSchedulesApi(),
            listConversationsApi(),
          ]);

        if (!active) return;
        setData({ listings, requests, schedules, conversations });
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not load your organization dashboard."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchOverview();
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const orgName =
    currentUser?.profile?.name ??
    currentUser?.fullName ??
    "Receiving Organization";

  if (loading && !data) {
    return (
      <div className="ov-loading">
        <LoadingSpinner label="Loading your organization overview…" />
      </div>
    );
  }

  const listings = data?.listings ?? [];
  const requests = data?.requests ?? [];
  const schedules = data?.schedules ?? [];
  const conversations = data?.conversations ?? [];

  const availableListings = listings.filter(
    (item) =>
      item.status === "available" && getListingQuantities(item).available > 0
  );
  const pendingRequests = requests.filter((item) => item.status === "pending");
  const approvedRequests = requests.filter((item) => item.status === "approved");
  const collectedCount = requests.filter((item) => item.status === "collected").length;
  const scheduledPickups = schedules.filter(
    (item) => item.scheduleStatus === "scheduled"
  );
  const unreadMessages = conversations.reduce(
    (sum, item) => sum + item.unreadMessageCount,
    0
  );

  return (
    <div className="ov-page">
      {/* Contextual Welcome Section */}
      <section className="ov-welcome">
        <div className="ov-header-copy">
          <p className="ov-eyebrow">Welcome back</p>
          <h2 className="ov-title">{orgName}</h2>
          <p className="ov-subtitle">
            {availableListings.length > 0
              ? `${availableListings.length} active food listing${availableListings.length === 1 ? "" : "s"} available to browse, with ${scheduledPickups.length} upcoming pickup${scheduledPickups.length === 1 ? "" : "s"} scheduled.`
              : "Check back soon for fresh surplus food listings from partner businesses."}
          </p>
        </div>

        <div className="ov-header-actions">
          <Button
            variant="outline"
            size="sm"
            loading={loading}
            onClick={() => setReloadTick((tick) => tick + 1)}
          >
            <RefreshCw size={14} strokeWidth={2.2} aria-hidden="true" />
            <span>Refresh</span>
          </Button>
          <Button
            variant="basil"
            size="sm"
            onClick={() => onNavigate("/organization/browse")}
          >
            <span>Browse available food</span>
            <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />
          </Button>
        </div>
      </section>

      {error && (
        <ErrorMessage title="Dashboard refresh failed" message={error} />
      )}

      {/* 4 Summary Statistics Cards */}
      <section className="ov-kpi-strip" aria-label="Organization summary statistics">
        <button
          type="button"
          className="ov-kpi-cell"
          onClick={() => onNavigate("/organization/browse")}
        >
          <div className="ov-kpi-top">
            <span className="ov-kpi-label">Available food</span>
            <span className="ov-kpi-icon ov-kpi-icon--emerald" aria-hidden="true">
              <Package size={16} strokeWidth={2.2} />
            </span>
          </div>
          <span className="ov-kpi-value">{availableListings.length}</span>
          <span className="ov-kpi-meta">Eligible surplus listings</span>
        </button>

        <button
          type="button"
          className="ov-kpi-cell"
          onClick={() => onNavigate("/organization/requests")}
        >
          <div className="ov-kpi-top">
            <span className="ov-kpi-label">Pending requests</span>
            <span className="ov-kpi-icon" aria-hidden="true">
              <Inbox size={16} strokeWidth={2.2} />
            </span>
          </div>
          <span className="ov-kpi-value">{pendingRequests.length}</span>
          <span className="ov-kpi-meta">{approvedRequests.length} approved</span>
        </button>

        <button
          type="button"
          className="ov-kpi-cell"
          onClick={() => onNavigate("/organization/pickups")}
        >
          <div className="ov-kpi-top">
            <span className="ov-kpi-label">Upcoming pickups</span>
            <span
              className={`ov-kpi-icon ${scheduledPickups.length > 0 ? "ov-kpi-icon--amber" : ""}`}
              aria-hidden="true"
            >
              <CalendarClock size={16} strokeWidth={2.2} />
            </span>
          </div>
          <span className={`ov-kpi-value ${scheduledPickups.length > 0 ? "ov-kpi-value--urgent" : ""}`}>
            {scheduledPickups.length}
          </span>
          <span className="ov-kpi-meta">
            {unreadMessages > 0
              ? `${unreadMessages} unread message${unreadMessages === 1 ? "" : "s"}`
              : "No unread messages"}
          </span>
        </button>

        <button
          type="button"
          className="ov-kpi-cell"
          onClick={() => onNavigate("/organization/history")}
        >
          <div className="ov-kpi-top">
            <span className="ov-kpi-label">Collected</span>
            <span className="ov-kpi-icon ov-kpi-icon--emerald" aria-hidden="true">
              <CheckCircle2 size={16} strokeWidth={2.2} />
            </span>
          </div>
          <span className="ov-kpi-value">{collectedCount}</span>
          <span className="ov-kpi-meta">Completed donations</span>
        </button>
      </section>

      {/* 2-Column Workspace */}
      <div className="ov-workspace">
        {/* Left Primary Column */}
        <div className="ov-col">
          {/* Suitable Available Food */}
          <section className="ov-panel" aria-label="Available surplus food">
            <div className="ov-panel-head">
              <div>
                <h2>Available surplus food</h2>
                <p className="ov-panel-sub">
                  Verified donations ready for requests before deadline
                </p>
              </div>
              <button
                type="button"
                className="ov-panel-link"
                onClick={() => onNavigate("/organization/browse")}
              >
                <span>Browse all</span>
                <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            {availableListings.length === 0 ? (
              <div className="ov-empty">
                <p>No active surplus listings are available at the moment.</p>
              </div>
            ) : (
              <div className="ov-table-wrap">
                <table className="ov-table">
                  <thead>
                    <tr>
                      <th>Donation</th>
                      <th>Remaining</th>
                      <th>Deadline</th>
                      <th aria-label="Action" />
                    </tr>
                  </thead>
                  <tbody>
                    {availableListings.slice(0, 5).map((listing) => {
                      const q = getListingQuantities(listing);
                      const pct =
                        listing.totalQuantity > 0
                          ? Math.round((q.available / listing.totalQuantity) * 100)
                          : 0;
                      return (
                        <tr key={listing.id}>
                          <td>
                            <span className="ov-table-title">{listing.foodName}</span>
                            <span className="ov-table-sub">
                              {listing.businessName} · {listing.category}
                            </span>
                          </td>
                          <td>
                            <div className="ov-qty-cell">
                              <span className="ov-qty-text">
                                {q.available} {listing.unit}
                              </span>
                              <div className="ov-progress-track" aria-hidden="true">
                                <div
                                  className="ov-progress-fill"
                                  style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td>{formatDateTime(listing.collectionDeadline)}</td>
                          <td>
                            <button
                              type="button"
                              className="ov-panel-link"
                              onClick={() => onNavigate("/organization/browse")}
                            >
                              Request
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* My Requests Table */}
          <section className="ov-panel" aria-label="Recent donation requests">
            <div className="ov-panel-head">
              <div>
                <h2>My requests</h2>
                <p className="ov-panel-sub">
                  Latest status across your submitted requests
                </p>
              </div>
              <button
                type="button"
                className="ov-panel-link"
                onClick={() => onNavigate("/organization/requests")}
              >
                <span>View all</span>
                <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            {requests.length === 0 ? (
              <div className="ov-empty">
                <p>You have not submitted any requests yet.</p>
                <Button
                  variant="basil"
                  size="sm"
                  onClick={() => onNavigate("/organization/browse")}
                >
                  Browse listings
                </Button>
              </div>
            ) : (
              <div className="ov-table-wrap">
                <table className="ov-table">
                  <thead>
                    <tr>
                      <th>Food item</th>
                      <th>Quantity</th>
                      <th>Submitted</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.slice(0, 5).map((req) => (
                      <tr key={req.id}>
                        <td>
                          <span className="ov-table-title">{req.foodName}</span>
                          <span className="ov-table-sub">{req.businessName}</span>
                        </td>
                        <td className="ov-row-qty">
                          {req.requestedQuantity} {req.unit}
                        </td>
                        <td>{formatDateTime(req.submittedAt)}</td>
                        <td>
                          <StatusBadge status={req.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* Right Secondary Column */}
        <div className="ov-col">
          {/* Upcoming Pickups */}
          <section className="ov-panel" aria-label="Upcoming pickups">
            <div className="ov-panel-head">
              <h2>Upcoming pickups</h2>
              <button
                type="button"
                className="ov-panel-link"
                onClick={() => onNavigate("/organization/pickups")}
              >
                <span>Open</span>
                <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
            {scheduledPickups.length === 0 ? (
              <div className="ov-empty">
                <p>No active pickup windows scheduled.</p>
              </div>
            ) : (
              <ul className="ov-list">
                {scheduledPickups.slice(0, 4).map((pickup) => {
                  const receiptDone = pickup.confirmations.recipientReceipt !== null;
                  return (
                    <li key={pickup.id} className="ov-row">
                      <div className="ov-row-main">
                        <p className="ov-row-title">{pickup.foodName}</p>
                        <p className="ov-row-meta">
                          {pickup.businessName} · {pickup.pickupDate}{" "}
                          {pickup.pickupStartTime}–{pickup.pickupEndTime}
                        </p>
                      </div>
                      <span
                        className={`ov-row-status ${receiptDone ? "" : "ov-row-status--urgent"}`}
                      >
                        {receiptDone ? "Confirmed" : "Confirm"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Quick Actions */}
          <section className="ov-panel" aria-label="Quick actions">
            <div className="ov-panel-head">
              <h2>Quick actions</h2>
            </div>
            <div className="ov-actions-list">
              <button
                type="button"
                className="ov-action-btn"
                onClick={() => onNavigate("/organization/browse")}
              >
                <div>
                  <strong>Browse surplus listings</strong>
                  <span>Filter available food by category</span>
                </div>
                <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ov-action-btn"
                onClick={() => onNavigate("/organization/history")}
              >
                <div>
                  <strong>Collection history</strong>
                  <span>View completed and past donations</span>
                </div>
                <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ov-action-btn"
                onClick={() => onNavigate("/organization/messages")}
              >
                <div>
                  <strong>Messages</strong>
                  <span>Chat with donors about active pickups</span>
                </div>
                <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ov-action-btn"
                onClick={() => onNavigate("/organization/profile")}
              >
                <div>
                  <strong>Organization profile</strong>
                  <span>Update contact info and address</span>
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
