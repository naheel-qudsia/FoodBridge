import { useEffect, useMemo, useState } from "react";
import EmptyState from "../../../components/common/EmptyState";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import { useAuth } from "../../../hooks/useAuth";
import {
  approveRequestApi,
  listRequestsApi,
  rejectRequestApi,
} from "../api/requests.api";
import DonationRequestCard from "../components/DonationRequestCard";
import type { DonationRequest, RequestStatus } from "../requests.types";

interface IncomingRequestsPageProps {
  onOpenChat: (requestId: number) => void;
}

export default function IncomingRequestsPage({ onOpenChat }: IncomingRequestsPageProps) {
  const { currentUser, storeVersion } = useAuth();
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | RequestStatus>("all");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    listRequestsApi()
      .then((data) => {
        if (!active || !currentUser) return;
        setRequests(data.filter((r) => r.businessId === currentUser.id));
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load incoming requests.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser, storeVersion]);

  const filtered = useMemo(() => {
    if (statusFilter === "all") return requests;
    return requests.filter((r) => r.status === statusFilter);
  }, [requests, statusFilter]);

  async function handleApprove(requestId: number) {
    setError("");
    try {
      await approveRequestApi(requestId);
      setNotice("Request approved and stock reserved. Pickup schedule added.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not approve request.");
    }
  }

  async function handleReject(requestId: number, reason?: string) {
    setError("");
    await rejectRequestApi(requestId, reason);
    setNotice("Donation request rejected.");
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Incoming donation requests</h2>
          <p>
            Approve reservations to lock quantities, message receiving organizations, and confirm
            handovers.
          </p>
        </div>
      </div>

      {notice && (
        <div className="alert alert--success" style={{ marginBottom: 16 }} role="status">
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div style={{ marginBottom: 16 }}>
          <ErrorMessage message={error} />
        </div>
      )}

      <div className="toolbar">
        <div className="field toolbar-filter">
          <label className="field-label" htmlFor="incoming-status-filter">
            Status filter
          </label>
          <select
            id="incoming-status-filter"
            className="field-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | RequestStatus)}
          >
            <option value="all">All requests</option>
            <option value="pending">Pending approval</option>
            <option value="approved">Approved / awaiting pickup</option>
            <option value="collected">Collected</option>
            <option value="not_collected">Not collected</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading incoming requests…" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No incoming requests in this view"
          description="Requests submitted by receiving organizations appear here when they reserve part of your surplus listings."
        />
      ) : (
        <div className="request-list">
          {filtered.map((req) => (
            <DonationRequestCard
              key={req.id}
              request={req}
              viewerRole="business"
              onApprove={handleApprove}
              onReject={handleReject}
              onOpenChat={onOpenChat}
              onUpdated={(msg) => setNotice(msg)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
