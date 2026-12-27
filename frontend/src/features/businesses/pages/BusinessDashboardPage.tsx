import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Inbox,
  MessageSquare,
  Package,
  RefreshCw,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import StatusBadge from "../../../components/common/StatusBadge";
import { useAuth } from "../../../hooks/useAuth";
import { formatDateTime } from "../../../lib/utils";
import { listIncomingRequestsApi } from "../../donation-requests/api/requests.api";
import type { IncomingDonationRequest } from "../../donation-requests/requests.types";
import { listMyListingsApi } from "../../food-listings/api/listings.api";
import { getListingQuantities } from "../../food-listings/listing-quantities";
import type { FoodListing } from "../../food-listings/listings.types";
import { listConversationsApi } from "../../messages/api/messages.api";
import type { ConversationSummary } from "../../messages/messages.types";
import {
  listMyPickupSchedulesApi,
  listSchedulableRequestsApi,
} from "../../pickup-schedules/api/pickups.api";
import type {
  ApprovedRequestWithoutSchedule,
  PickupSchedule,
} from "../../pickup-schedules/pickups.types";

interface BusinessDashboardPageProps {
  onNavigate: (path: string) => void;
}

interface BusinessDashboardData {
  listings: FoodListing[];
  incomingRequests: IncomingDonationRequest[];
  schedules: PickupSchedule[];
  schedulable: ApprovedRequestWithoutSchedule[];
  conversations: ConversationSummary[];
}

interface ActivityEntry {
  id: string;
  title: string;
  timestamp: string;
  urgent: boolean;
}

export default function BusinessDashboardPage({
  onNavigate,
}: BusinessDashboardPageProps) {
  const { currentUser } = useAuth();
  const [data, setData] = useState<BusinessDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchOverview() {
      setLoading(true);
      setError("");
      try {
        const [
          listings,
          incomingRequests,
          schedules,
          schedulable,
          conversations,
        ] = await Promise.all([
          listMyListingsApi(),
          listIncomingRequestsApi(),
          listMyPickupSchedulesApi(),
          listSchedulableRequestsApi(),
          listConversationsApi(),
        ]);

        if (!active) return;
        setData({
          listings,
          incomingRequests,
          schedules,
          schedulable,
          conversations,
        });
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not load your business dashboard."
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

  const recentActivity = useMemo<ActivityEntry[]>(() => {
    if (!data) return [];
    const items: ActivityEntry[] = [];

    for (const req of data.incomingRequests.slice(0, 4)) {
      const label =
        req.status === "pending"
          ? `${req.organization.name} requested ${req.requestedQuantity} ${req.unit} of ${req.foodName}`
          : req.status === "approved"
          ? `Approved request from ${req.organization.name} for ${req.foodName}`
          : req.status === "collected"
          ? `Completed collection of ${req.foodName}`
          : `${req.status} request for ${req.foodName}`;

      items.push({
        id: `req-${req.id}`,
        title: label,
        timestamp: req.reviewedAt ?? req.submittedAt,
        urgent: req.status === "pending",
      });
    }

    for (const pickup of data.schedules.slice(0, 2)) {
      items.push({
        id: `pk-${pickup.id}`,
        title: `Pickup scheduled with ${pickup.organizationName} (${pickup.pickupDate})`,
        timestamp: pickup.updatedAt,
        urgent: pickup.scheduleStatus === "scheduled" && !pickup.confirmations.businessHandover,
      });
    }

    return items
      .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
      .slice(0, 5);
  }, [data]);

  const businessName =
    currentUser?.profile?.name ?? currentUser?.fullName ?? "Business";

  if (loading && !data) {
    return (
      <div className="ov-loading">
        <LoadingSpinner label="Loading your business overview…" />
      </div>
    );
  }

  const listings = data?.listings ?? [];
  const incomingRequests = data?.incomingRequests ?? [];
  const schedules = data?.schedules ?? [];
  const schedulable = data?.schedulable ?? [];
  const conversations = data?.conversations ?? [];

  const availableListings = listings.filter((item) => item.status === "available");
  const pendingRequests = incomingRequests.filter((item) => item.status === "pending");
  const approvedCount = incomingRequests.filter((item) => item.status === "approved").length;
  const rejectedCount = incomingRequests.filter((item) => item.status === "rejected").length;
  const scheduledPickups = schedules.filter((item) => item.scheduleStatus === "scheduled");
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
          <h2 className="ov-title">{businessName}</h2>
          <p className="ov-subtitle">
            {pendingRequests.length > 0 || schedulable.length > 0
              ? `You have ${pendingRequests.length} pending request${pendingRequests.length === 1 ? "" : "s"} and ${schedulable.length} approved request${schedulable.length === 1 ? "" : "s"} awaiting pickup scheduling.`
              : "All incoming requests are reviewed and your surplus donations are up to date."}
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
            variant="outline"
            size="sm"
            onClick={() => onNavigate("/business/requests")}
          >
            Review requests
          </Button>
          <Button
            variant="basil"
            size="sm"
            onClick={() => onNavigate("/business/listings")}
          >
            <span>Manage listings</span>
            <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />
          </Button>
        </div>
      </section>

      {error && (
        <ErrorMessage title="Dashboard refresh failed" message={error} />
      )}

      {/* 4 Summary Statistics Cards */}
      <section className="ov-kpi-strip" aria-label="Business summary statistics">
        <button
          type="button"
          className="ov-kpi-cell"
          onClick={() => onNavigate("/business/listings")}
        >
          <div className="ov-kpi-top">
            <span className="ov-kpi-label">Food listings</span>
            <span className="ov-kpi-icon ov-kpi-icon--emerald" aria-hidden="true">
              <Package size={16} strokeWidth={2.2} />
            </span>
          </div>
          <span className="ov-kpi-value">{listings.length}</span>
          <span className="ov-kpi-meta">
            {availableListings.length} available right now
          </span>
        </button>

        <button
          type="button"
          className="ov-kpi-cell"
          onClick={() => onNavigate("/business/requests")}
        >
          <div className="ov-kpi-top">
            <span className="ov-kpi-label">Pending requests</span>
            <span
              className={`ov-kpi-icon ${pendingRequests.length > 0 ? "ov-kpi-icon--amber" : ""}`}
              aria-hidden="true"
            >
              <Inbox size={16} strokeWidth={2.2} />
            </span>
          </div>
          <span className={`ov-kpi-value ${pendingRequests.length > 0 ? "ov-kpi-value--urgent" : ""}`}>
            {pendingRequests.length}
          </span>
          <span className="ov-kpi-meta">
            {approvedCount} approved · {rejectedCount} rejected
          </span>
        </button>

        <button
          type="button"
          className="ov-kpi-cell"
          onClick={() => onNavigate("/business/pickups")}
        >
          <div className="ov-kpi-top">
            <span className="ov-kpi-label">Upcoming pickups</span>
            <span className="ov-kpi-icon ov-kpi-icon--emerald" aria-hidden="true">
              <CalendarClock size={16} strokeWidth={2.2} />
            </span>
          </div>
          <span className="ov-kpi-value">{scheduledPickups.length}</span>
          <span className="ov-kpi-meta">
            {schedulable.length > 0
              ? `${schedulable.length} need scheduling`
              : "All approved scheduled"}
          </span>
        </button>

        <button
          type="button"
          className="ov-kpi-cell"
          onClick={() => onNavigate("/business/messages")}
        >
          <div className="ov-kpi-top">
            <span className="ov-kpi-label">Unread messages</span>
            <span
              className={`ov-kpi-icon ${unreadMessages > 0 ? "ov-kpi-icon--amber" : ""}`}
              aria-hidden="true"
            >
              <MessageSquare size={16} strokeWidth={2.2} />
            </span>
          </div>
          <span className={`ov-kpi-value ${unreadMessages > 0 ? "ov-kpi-value--urgent" : ""}`}>
            {unreadMessages}
          </span>
          <span className="ov-kpi-meta">
            {conversations.length} active conversation
            {conversations.length === 1 ? "" : "s"}
          </span>
        </button>
      </section>

      {/* 2-Column Operational Workspace */}
      <div className="ov-workspace">
        {/* Left Primary Column */}
        <div className="ov-col">
          {/* Pending Requests & Scheduling Queue */}
          <section className="ov-panel" aria-label="Pending requests queue">
            <div className="ov-panel-head">
              <div>
                <h2>Action required</h2>
                <p className="ov-panel-sub">
                  Requests awaiting approval or a pickup window
                </p>
              </div>
              <button
                type="button"
                className="ov-panel-link"
                onClick={() => onNavigate("/business/requests")}
              >
                <span>All requests</span>
                <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            {pendingRequests.length === 0 && schedulable.length === 0 ? (
              <div className="ov-empty">
                <p>No requests need action right now.</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onNavigate("/business/listings")}
                >
                  Publish surplus food
                </Button>
              </div>
            ) : (
              <ul className="ov-list">
                {pendingRequests.slice(0, 4).map((req) => (
                  <li key={`req-${req.id}`} className="ov-row">
                    <div className="ov-row-main">
                      <p className="ov-row-title">{req.foodName}</p>
                      <p className="ov-row-meta">
                        {req.organization.name} · Requested{" "}
                        {formatDateTime(req.submittedAt)}
                      </p>
                    </div>
                    <div className="ov-row-side">
                      <span className="ov-row-qty">
                        {req.requestedQuantity} {req.unit}
                      </span>
                      <StatusBadge status="pending" label="Needs review" />
                      <button
                        type="button"
                        className="ov-panel-link"
                        onClick={() => onNavigate("/business/requests")}
                      >
                        Review
                      </button>
                    </div>
                  </li>
                ))}
                {schedulable.slice(0, 3).map((item) => (
                  <li key={`sched-${item.requestId}`} className="ov-row">
                    <div className="ov-row-main">
                      <p className="ov-row-title">{item.foodName}</p>
                      <p className="ov-row-meta">
                        {item.organizationName} · Approved, assign pickup window
                      </p>
                    </div>
                    <div className="ov-row-side">
                      <span className="ov-row-qty">
                        {item.requestedQuantity} {item.unit}
                      </span>
                      <button
                        type="button"
                        className="ov-panel-link"
                        onClick={() => onNavigate("/business/pickups")}
                      >
                        Schedule
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Food Listings Summary Table */}
          <section className="ov-panel" aria-label="Food listings summary">
            <div className="ov-panel-head">
              <div>
                <h2>Food listings summary</h2>
                <p className="ov-panel-sub">
                  Current stock availability across your recent donations
                </p>
              </div>
              <button
                type="button"
                className="ov-panel-link"
                onClick={() => onNavigate("/business/listings")}
              >
                <span>Manage all</span>
                <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            {listings.length === 0 ? (
              <div className="ov-empty">
                <p>You have not published any surplus food listings yet.</p>
                <Button
                  variant="basil"
                  size="sm"
                  onClick={() => onNavigate("/business/listings")}
                >
                  Create your first listing
                </Button>
              </div>
            ) : (
              <div className="ov-table-wrap">
                <table className="ov-table">
                  <thead>
                    <tr>
                      <th>Food item</th>
                      <th>Availability</th>
                      <th>Deadline</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listings.slice(0, 5).map((listing) => {
                      const q = getListingQuantities(listing);
                      const pct =
                        listing.totalQuantity > 0
                          ? Math.round((q.available / listing.totalQuantity) * 100)
                          : 0;
                      return (
                        <tr key={listing.id}>
                          <td>
                            <span className="ov-table-title">{listing.foodName}</span>
                            <span className="ov-table-sub">{listing.category}</span>
                          </td>
                          <td>
                            <div className="ov-qty-cell">
                              <span className="ov-qty-text">
                                {q.available} / {listing.totalQuantity} {listing.unit}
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
                            <StatusBadge status={listing.status} />
                          </td>
                        </tr>
                      );
                    })}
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
                onClick={() => onNavigate("/business/pickups")}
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
                  const handoverDone = pickup.confirmations.businessHandover !== null;
                  return (
                    <li key={pickup.id} className="ov-row">
                      <div className="ov-row-main">
                        <p className="ov-row-title">{pickup.foodName}</p>
                        <p className="ov-row-meta">
                          {pickup.organizationName} · {pickup.pickupDate}{" "}
                          {pickup.pickupStartTime}–{pickup.pickupEndTime}
                        </p>
                      </div>
                      <span
                        className={`ov-row-status ${handoverDone ? "" : "ov-row-status--urgent"}`}
                      >
                        {handoverDone ? "Handed over" : "Pending"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Recent Activity Feed */}
          <section className="ov-panel" aria-label="Recent activity">
            <div className="ov-panel-head">
              <h2>Recent activity</h2>
            </div>
            {recentActivity.length === 0 ? (
              <div className="ov-empty">
                <p>Activity from requests and pickups will appear here.</p>
              </div>
            ) : (
              <ul className="ov-list">
                {recentActivity.map((entry) => (
                  <li key={entry.id} className="ov-activity-item">
                    <span
                      className={`ov-activity-icon ${entry.urgent ? "ov-activity-icon--accent" : ""}`}
                      aria-hidden="true"
                    >
                      <CheckCircle2 size={14} strokeWidth={2.2} />
                    </span>
                    <div className="ov-activity-body">
                      <p className="ov-activity-title">{entry.title}</p>
                      <p className="ov-activity-time">
                        {formatDateTime(entry.timestamp)}
                      </p>
                    </div>
                  </li>
                ))}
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
                onClick={() => onNavigate("/business/history")}
              >
                <div>
                  <strong>Collection history</strong>
                  <span>Review completed donation records</span>
                </div>
                <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ov-action-btn"
                onClick={() => onNavigate("/business/messages")}
              >
                <div>
                  <strong>Messages</strong>
                  <span>Coordinate pickup timing with partners</span>
                </div>
                <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ov-action-btn"
                onClick={() => onNavigate("/business/profile")}
              >
                <div>
                  <strong>Business profile</strong>
                  <span>Keep address and contact info current</span>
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
