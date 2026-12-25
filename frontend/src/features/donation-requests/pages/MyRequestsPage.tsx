
import {
  CheckCircle2,
  ClipboardList,
  Package,
  RefreshCw,
  Search,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import Button from "../../../components/common/Button";
import ConfirmDialog from "../../../components/common/ConfirmDialog";
import EmptyState from "../../../components/common/EmptyState";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";

import DashboardLayout from "../../../layouts/DashboardLayout";

import {
  cancelDonationRequestApi,
  listMyRequestsApi,
} from "../api/requests.api";

import DonationRequestCard from "../components/DonationRequestCard";

import type {
  DonationRequest,
  DonationRequestStatus,
} from "../requests.types";



interface MyRequestsPageProps {
  onNavigate: (path: string) => void;
}

type StatusFilter = "all" | DonationRequestStatus;

const FILTER_OPTIONS: {
  value: StatusFilter;
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
  { value: "collected", label: "Collected" },
  { value: "not_collected", label: "Not collected" },
];

export default function MyRequestsPage({
  onNavigate,
}: MyRequestsPageProps) {
  const [requests, setRequests] = useState<DonationRequest[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [requestToCancel, setRequestToCancel] =
    useState<DonationRequest | null>(null);

  const [cancelling, setCancelling] = useState(false);

  // Retrieve the authenticated organization's requests.
  const loadRequests = useCallback(async () => {
    setError("");
    setLoading(true);

    try {
      const items = await listMyRequestsApi();
      setRequests(items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load your donation requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Load requests when the page opens.
  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  // Calculate request statistics.
  const stats = useMemo(() => {
    const pending = requests.filter(
      (item) => item.status === "pending"
    ).length;

    const approved = requests.filter(
      (item) => item.status === "approved"
    ).length;

    const completed = requests.filter(
      (item) => item.status === "collected"
    ).length;

    return {
      total: requests.length,
      pending,
      approved,
      completed,
    };
  }, [requests]);

  // Search and filter requests.
  const filteredRequests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return requests.filter((request) => {
      if (
        statusFilter !== "all" &&
        request.status !== statusFilter
      ) {
        return false;
      }

      if (!query) return true;

      return (
        request.foodName.toLowerCase().includes(query) ||
        request.category.toLowerCase().includes(query) ||
        request.businessName.toLowerCase().includes(query)
      );
    });
  }, [requests, searchQuery, statusFilter]);

  // Open cancellation confirmation.
  function openCancelDialog(request: DonationRequest) {
    setError("");
    setSuccessMessage("");
    setRequestToCancel(request);
  }

  // Cancel a pending donation request.
  async function handleConfirmCancel() {
    if (!requestToCancel) return;

    setCancelling(true);
    setError("");
    setSuccessMessage("");

    try {
      const cancelled = await cancelDonationRequestApi(
        requestToCancel.id
      );

      setRequests((previous) =>
        previous.map((item) =>
          item.id === cancelled.id
            ? {
                ...item,
                status: cancelled.status,
                updatedAt: cancelled.updatedAt,
              }
            : item
        )
      );

      setSuccessMessage(
        `Your request for "${requestToCancel.foodName}" was cancelled.`
      );

      setRequestToCancel(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not cancel this donation request."
      );
    } finally {
      setCancelling(false);
    }
  }

  function clearFilters() {
    setSearchQuery("");
    setStatusFilter("all");
  }

  return (
    <DashboardLayout
      title="My Requests"
      activePath="/organization/requests"
      onNavigate={onNavigate}
    >
      <div className="listings-page requests-page">
        <section className="listings-hero requests-hero">
          <div>
            <h2>Manage your donation requests</h2>
            <p>
              Follow the status of your food donation requests
              and manage requests that are still pending.
            </p>
          </div>

          <div className="listings-hero-actions">
            <Button
              variant="outline"
              size="sm"
              disabled={loading}
              onClick={() => void loadRequests()}
            >
              <RefreshCw
                size={14}
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </Button>

            <Button
              variant="basil"
              onClick={() => onNavigate("/organization/browse")}
            >
              Browse food
            </Button>
          </div>
        </section>

        <section
          className="listings-stats"
          aria-label="Donation request summary"
        >
          <div className="stat-card">
            <span className="stat-label">Total requests</span>
            <strong className="stat-value">
              {stats.total}
            </strong>
          </div>

          <div className="stat-card">
            <span className="stat-label">Pending</span>
            <strong className="stat-value stat-value--amber">
              {stats.pending}
            </strong>
          </div>

          <div className="stat-card">
            <span className="stat-label">Approved</span>
            <strong className="stat-value stat-value--green">
              {stats.approved}
            </strong>
          </div>

          <div className="stat-card">
            <span className="stat-label">Collected</span>
            <strong className="stat-value stat-value--muted">
              {stats.completed}
            </strong>
          </div>
        </section>

        {successMessage && (
          <div className="alert alert--success" role="status">
            <CheckCircle2
              size={16}
              strokeWidth={2.2}
              aria-hidden="true"
            />
            <span>{successMessage}</span>
          </div>
        )}

        {error && (
          <ErrorMessage
            title="Could not complete request"
            message={error}
          />
        )}

        <section
          className="listings-toolbar"
          aria-label="Search and filter donation requests"
        >
          <div className="listings-search">
            <Search
              size={16}
              strokeWidth={2}
              aria-hidden="true"
            />

            <input
              type="search"
              placeholder="Search food, category, or business…"
              aria-label="Search donation requests"
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
            />
          </div>

          <div
            className="filter-pills"
            role="tablist"
            aria-label="Filter requests by status"
          >
            {FILTER_OPTIONS.map((option) => {
              const active = statusFilter === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`filter-pill ${
                    active ? "is-active" : ""
                  }`}
                  onClick={() =>
                    setStatusFilter(option.value)
                  }
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </section>

        {loading ? (
          <LoadingSpinner label="Loading your donation requests…" />
        ) : requests.length === 0 ? (
          <EmptyState
            icon={
              <ClipboardList
                size={24}
                strokeWidth={1.9}
              />
            }
            title="No donation requests yet"
            description="You haven't submitted any food donation requests. Browse available donations to find food for your organization."
            action={
              <Button
                variant="basil"
                onClick={() =>
                  onNavigate("/organization/browse")
                }
              >
                Browse available food
              </Button>
            }
          />
        ) : filteredRequests.length === 0 ? (
          <EmptyState
            icon={
              <Search size={22} strokeWidth={1.9} />
            }
            title="No matching requests"
            description="Try changing your search or selecting a different request status."
            action={
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <div className="listings-grid requests-grid">
            {filteredRequests.map((request) => (
              <DonationRequestCard
                key={request.id}
                request={request}
                onCancel={openCancelDialog}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(requestToCancel)}
        title="Cancel donation request?"
        message={
          requestToCancel
            ? `Are you sure you want to cancel your request for "${requestToCancel.foodName}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Cancel request"
        cancelLabel="Keep request"
        variant="danger"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => {
          if (!cancelling) {
            setRequestToCancel(null);
          }
        }}
      />
    </DashboardLayout>
  );
}
