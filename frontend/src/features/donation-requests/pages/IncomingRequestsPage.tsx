import {
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Mail,
  MapPin,
  Phone,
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
  approveDonationRequestApi,
  listIncomingRequestsApi,
  rejectDonationRequestApi,
} from "../api/requests.api";

import type {
  IncomingDonationRequest,
  DonationRequestStatus,
} from "../requests.types";

interface IncomingRequestsPageProps {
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

function formatStatus(status: DonationRequestStatus): string {
  return status
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatDate(date: string): string {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function IncomingRequestsPage({
  onNavigate,
}: IncomingRequestsPageProps) {
  const [requests, setRequests] = useState<IncomingDonationRequest[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  // Approval confirmation state.
  const [approvalTarget, setApprovalTarget] =
    useState<IncomingDonationRequest | null>(null);

  // Rejection form state.
  const [rejectingRequestId, setRejectingRequestId] =
    useState<number | null>(null);

  const [decisionNote, setDecisionNote] = useState("");

  // Tracks which request is currently being processed.
  const [processingRequestId, setProcessingRequestId] =
    useState<number | null>(null);

  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Retrieve requests for the authenticated Business.
  const loadRequests = useCallback(async () => {
    setError("");
    setLoading(true);

    try {
      const items = await listIncomingRequestsApi();
      setRequests(items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load incoming donation requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Load incoming requests when the page opens.
  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  // Calculate request statistics.
  const stats = useMemo(() => {
    return {
      total: requests.length,

      pending: requests.filter(
        (request) => request.status === "pending"
      ).length,

      approved: requests.filter(
        (request) => request.status === "approved"
      ).length,

      completed: requests.filter(
        (request) => request.status === "collected"
      ).length,
    };
  }, [requests]);

  // Search and filter incoming requests.
  const filteredRequests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return requests.filter((request) => {
      if (
        statusFilter !== "all" &&
        request.status !== statusFilter
      ) {
        return false;
      }

      if (!query) {
        return true;
      }

      return (
        request.foodName.toLowerCase().includes(query) ||
        request.organization.name.toLowerCase().includes(query) ||
        request.category.toLowerCase().includes(query)
      );
    });
  }, [requests, searchQuery, statusFilter]);

  // Open approval confirmation.
  function openApproveDialog(request: IncomingDonationRequest) {
    setApprovalTarget(request);
    setActionError("");
    setSuccessMessage("");
  }

  // Approve a pending request and reserve its quantity.
  async function handleConfirmApprove() {
    if (!approvalTarget) {
      return;
    }

    const requestToApprove = approvalTarget;

    setProcessingRequestId(requestToApprove.id);
    setActionError("");
    setSuccessMessage("");

    try {
      const approved = await approveDonationRequestApi(
        requestToApprove.id
      );

      // Update the approved request and the stock information
      // shown by other requests belonging to the same listing.
      setRequests((previous) =>
        previous.map((request) => {
          if (request.listingId !== approved.listingId) {
            return request;
          }

          return {
            ...request,
            reservedQuantity: approved.reservedQuantity,
            availableQuantity: approved.availableQuantity,
            listingStatus: approved.listingStatus,
            ...(request.id === approved.requestId
              ? { status: approved.requestStatus }
              : {}),
          };
        })
      );

      setSuccessMessage(
        `Request #${approved.requestId} was approved successfully. ` +
        `${approved.quantity} units have been reserved.`
      );

      setApprovalTarget(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Could not approve this donation request."
      );
    } finally {
      setProcessingRequestId(null);
    }
  }

  // Open the rejection form for one request.
  function openRejectForm(requestId: number) {
    setRejectingRequestId(requestId);
    setDecisionNote("");
    setActionError("");
    setSuccessMessage("");
  }

  // Close the rejection form.
  function closeRejectForm() {
    setRejectingRequestId(null);
    setDecisionNote("");
    setActionError("");
  }

  // Reject a pending donation request.
  async function handleRejectRequest() {
    if (rejectingRequestId === null) {
      return;
    }

    const requestId = rejectingRequestId;

    setProcessingRequestId(requestId);
    setActionError("");
    setSuccessMessage("");

    try {
      const rejected = await rejectDonationRequestApi(
        requestId,
        {
          decisionNote: decisionNote.trim() || undefined,
        }
      );

      setRequests((previous) =>
        previous.map((request) =>
          request.id === rejected.id
            ? {
                ...request,
                status: rejected.status,
                decisionNote: rejected.decisionNote,
                reviewedByUserId: rejected.reviewedByUserId,
                reviewedAt: rejected.reviewedAt,
                updatedAt: rejected.updatedAt,
              }
            : request
        )
      );

      setSuccessMessage(
        "Donation request rejected successfully."
      );

      setRejectingRequestId(null);
      setDecisionNote("");
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Could not reject this donation request."
      );
    } finally {
      setProcessingRequestId(null);
    }
  }

  function clearFilters() {
    setSearchQuery("");
    setStatusFilter("all");
  }

  return (
    <DashboardLayout
      title="Incoming Requests"
      activePath="/business/requests"
      onNavigate={onNavigate}
    >
      <div className="listings-page requests-page">
        <section className="listings-hero requests-hero">
          <div>
            <h2>Manage incoming donation requests</h2>
            <p>
              Review requests from receiving organizations
              for the food listed by your business.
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
          </div>
        </section>

        <section
          className="listings-stats"
          aria-label="Incoming request summary"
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
              aria-hidden="true"
            />
            <span>{successMessage}</span>
          </div>
        )}

        {error && (
          <ErrorMessage
            title="Could not load incoming requests"
            message={error}
          />
        )}

        {actionError && (
          <ErrorMessage
            title="Request action failed"
            message={actionError}
          />
        )}

        <section
          className="listings-toolbar"
          aria-label="Search and filter incoming requests"
        >
          <div className="listings-search">
            <Search
              size={16}
              strokeWidth={2}
              aria-hidden="true"
            />

            <input
              type="search"
              placeholder="Search food or organization..."
              aria-label="Search incoming requests"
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
                  onClick={() => setStatusFilter(option.value)}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </section>

        {loading ? (
          <LoadingSpinner label="Loading incoming requests..." />
        ) : requests.length === 0 ? (
          <EmptyState
            icon={
              <ClipboardList
                size={24}
                strokeWidth={1.9}
              />
            }
            title="No incoming requests yet"
            description="When receiving organizations request food from your listings, their requests will appear here."
          />
        ) : filteredRequests.length === 0 ? (
          <EmptyState
            icon={<Search size={22} strokeWidth={1.9} />}
            title="No matching requests"
            description="Try changing your search or selecting a different request status."
            action={
              <Button
                variant="outline"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <div className="listings-grid requests-grid">
            {filteredRequests.map((request) => {
              const organization = request.organization;

              const isRejecting =
                rejectingRequestId === request.id;

              const isProcessing =
                processingRequestId === request.id;

              return (
                <article
                  key={request.id}
                  className="listing-card"
                >
                  <div className="listing-card-header">
                    <div>
                      <span className="listing-card-category">
                        {request.category}
                      </span>

                      <h3>{request.foodName}</h3>
                    </div>

                    <span
                      className={`request-status request-status--${request.status}`}
                    >
                      {formatStatus(request.status)}
                    </span>
                  </div>

                  <div className="listing-card-details">
                    <p>
                      <strong>Requested quantity:</strong>{" "}
                      {request.requestedQuantity} {request.unit}
                    </p>

                    <p>
                      <strong>Available quantity:</strong>{" "}
                      {request.availableQuantity} {request.unit}
                    </p>

                    <p>
                      <strong>Request date:</strong>{" "}
                      {formatDate(request.submittedAt)}
                    </p>
                  </div>

                  <div className="request-organization">
                    <h4>
                      <Building2
                        size={16}
                        aria-hidden="true"
                      />
                      Receiving organization
                    </h4>

                    <p>{organization.name}</p>

                    <p className="request-organization-type">
                      {organization.type.replace(/_/g, " ")}
                    </p>

                    {organization.contactPhone && (
                      <p>
                        <Phone
                          size={14}
                          aria-hidden="true"
                        />
                        {organization.contactPhone}
                      </p>
                    )}

                    {organization.contactEmail && (
                      <p>
                        <Mail
                          size={14}
                          aria-hidden="true"
                        />
                        {organization.contactEmail}
                      </p>
                    )}

                    <p>
                      <MapPin
                        size={14}
                        aria-hidden="true"
                      />
                      {[
                        organization.address,
                        organization.city,
                        organization.country,
                      ]
                        .filter(Boolean)
                        .join(", ") || "Address not provided"}
                    </p>
                  </div>

                  {request.requestMessage && (
                    <div className="request-message">
                      <strong>Message from organization</strong>
                      <p>{request.requestMessage}</p>
                    </div>
                  )}

                  {request.status === "rejected" &&
                    request.decisionNote && (
                      <div className="request-decision-note">
                        <strong>Rejection reason</strong>
                        <p>{request.decisionNote}</p>
                      </div>
                    )}

                  <div className="request-card-footer">
                    <span>
                      <CalendarDays
                        size={14}
                        aria-hidden="true"
                      />
                      Collection deadline:{" "}
                      {formatDate(request.collectionDeadline)}
                    </span>
                  </div>

                  {request.status === "pending" && (
                    <div className="request-card-actions">
                      {!isRejecting ? (
                        <>
                          <Button
                            variant="basil"
                            size="sm"
                            disabled={
                              processingRequestId !== null
                            }
                            onClick={() =>
                              openApproveDialog(request)
                            }
                          >
                            Approve request
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            disabled={
                              processingRequestId !== null
                            }
                            onClick={() =>
                              openRejectForm(request.id)
                            }
                          >
                            Reject request
                          </Button>
                        </>
                      ) : (
                        <div className="request-rejection-form">
                          <label
                            htmlFor={`decision-note-${request.id}`}
                          >
                            Rejection reason (optional)
                          </label>

                          <textarea
                            id={`decision-note-${request.id}`}
                            rows={3}
                            maxLength={1000}
                            placeholder="Explain why you are rejecting this request..."
                            value={decisionNote}
                            disabled={isProcessing}
                            onChange={(event) =>
                              setDecisionNote(event.target.value)
                            }
                          />

                          <div className="request-rejection-actions">
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={isProcessing}
                              onClick={closeRejectForm}
                            >
                              Cancel
                            </Button>

                            <Button
                              variant="basil"
                              size="sm"
                              disabled={isProcessing}
                              onClick={() =>
                                void handleRejectRequest()
                              }
                            >
                              {isProcessing
                                ? "Rejecting..."
                                : "Confirm rejection"}
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(approvalTarget)}
        title="Approve donation request?"
        message={
          approvalTarget
            ? `Approve request #${approvalTarget.id} for ${approvalTarget.requestedQuantity} ${approvalTarget.unit} of ${approvalTarget.foodName}? This will reserve the requested quantity from your listing.`
            : ""
        }
        confirmLabel="Approve request"
        cancelLabel="Go back"
        loading={
          approvalTarget !== null &&
          processingRequestId === approvalTarget.id
        }
        onConfirm={handleConfirmApprove}
        onCancel={() => {
          if (processingRequestId === null) {
            setApprovalTarget(null);
          }
        }}
      />
    </DashboardLayout>
  );
}