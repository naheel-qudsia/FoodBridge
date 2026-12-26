import { useEffect, useMemo, useState } from "react";
import Button from "../../../components/common/Button";
import EmptyState from "../../../components/common/EmptyState";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import { useAuth } from "../../../hooks/useAuth";
import { cancelRequestApi, listRequestsApi } from "../api/requests.api";
import DonationRequestCard from "../components/DonationRequestCard";
import type { DonationRequest, RequestStatus } from "../requests.types";

interface MyRequestsPageProps {
  onNavigate: (path: string) => void;
  onOpenChat: (requestId: number) => void;
}

export default function MyRequestsPage({
  onNavigate,
  onOpenChat,
}: MyRequestsPageProps) {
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
        setRequests(data.filter((r) => r.organizationId === currentUser.id));
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load your requests.");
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

  async function handleCancel(requestId: number) {
    setError("");
    await cancelRequestApi(requestId);
    setNotice("Donation request cancelled.");
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>My donation requests</h2>
          <p>
            Track reservations submitted by {currentUser?.profile.name}, coordinate pickup in chat,
            and confirm receipt once collected.
          </p>
        </div>
        <Button variant="basil" size="sm" onClick={() => onNavigate("/browse")}>
          Browse more food
        </Button>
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
          <label className="field-label" htmlFor="my-requests-filter">
            Status filter
          </label>
          <select
            id="my-requests-filter"
            className="field-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | RequestStatus)}
          >
            <option value="all">All requests</option>
            <option value="pending">Pending approval</option>
            <option value="approved">Approved / awaiting collection</option>
            <option value="collected">Collected</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your requests…" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No requests yet"
          description="Browse tonight’s surplus donations and reserve the quantity your community needs."
          actionLabel="Browse surplus food"
          onAction={() => onNavigate("/browse")}
        />
      ) : (
        <div className="request-list">
          {filtered.map((req) => (
            <DonationRequestCard
              key={req.id}
              request={req}
              viewerRole="receiving_organization"
              onCancel={handleCancel}
              onOpenChat={onOpenChat}
              onUpdated={(msg) => setNotice(msg)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
