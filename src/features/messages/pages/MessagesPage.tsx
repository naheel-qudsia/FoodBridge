import { useEffect, useMemo, useState } from "react";
import EmptyState from "../../../components/common/EmptyState";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import StatusBadge from "../../../components/common/StatusBadge";
import { useAuth } from "../../../hooks/useAuth";
import { listRequestsApi } from "../../donation-requests/api/requests.api";
import type { DonationRequest } from "../../donation-requests/requests.types";
import { listMessagesByRequestApi, sendMessageApi } from "../api/messages.api";
import MessageComposer from "../components/MessageComposer";
import MessageList from "../components/MessageList";
import type { ChatMessage } from "../messages.types";

interface MessagesPageProps {
  initialRequestId?: number | null;
}

export default function MessagesPage({ initialRequestId }: MessagesPageProps) {
  const { currentUser, storeVersion } = useAuth();
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [selectedRequestId, setSelectedRequestId] = useState<number | null>(
    initialRequestId ?? null
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialRequestId) {
      setSelectedRequestId(initialRequestId);
    }
  }, [initialRequestId]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    listRequestsApi()
      .then((allReqs) => {
        if (!active || !currentUser) return;
        const mine = allReqs.filter((r) =>
          currentUser.role === "business"
            ? r.businessId === currentUser.id
            : r.organizationId === currentUser.id
        );
        setRequests(mine);
        setSelectedRequestId((prev) => {
          if (prev && mine.some((r) => r.id === prev)) return prev;
          return mine[0]?.id ?? null;
        });
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load chat threads.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser, storeVersion]);

  useEffect(() => {
    if (!selectedRequestId) {
      setMessages([]);
      return;
    }
    let active = true;
    const load = () => {
      listMessagesByRequestApi(selectedRequestId)
        .then((list) => {
          if (active) setMessages([...list]);
        })
        .catch(() => {});
    };
    load();
    const interval = window.setInterval(load, 8000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [selectedRequestId, storeVersion]);

  const activeThread = useMemo(
    () => requests.find((r) => r.id === selectedRequestId) ?? null,
    [requests, selectedRequestId]
  );

  if (!currentUser) return null;

  async function handleSend(body: string) {
    if (!currentUser || !activeThread) return;
    await sendMessageApi(currentUser, { requestId: activeThread.id, body });
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Request coordination chat</h2>
          <p>
            One thread per donation request so pickup details stay tied to stock quantities and
            deadlines.
          </p>
        </div>
      </div>

      {error && (
        <div style={{ marginBottom: 16 }}>
          <ErrorMessage message={error} />
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading message threads…" />
      ) : requests.length === 0 ? (
        <EmptyState
          title="No request threads yet"
          description="Threads open automatically once a receiving organization submits a donation request."
        />
      ) : (
        <div className="chat-layout">
          <div className="chat-thread-list" role="group" aria-label="Donation request threads">
            {requests.map((req) => (
              <button
                key={req.id}
                type="button"
                className={`chat-thread-btn ${req.id === selectedRequestId ? "is-selected" : ""}`}
                aria-pressed={req.id === selectedRequestId}
                onClick={() => setSelectedRequestId(req.id)}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <strong>{req.foodName}</strong>
                  <StatusBadge status={req.status} />
                </div>
                <span style={{ fontSize: "var(--text-xs)", color: "var(--color-basil-muted)" }}>
                  {currentUser.role === "business" ? req.organizationName : req.businessName} ·{" "}
                  {req.requestedQuantity} {req.unit}
                </span>
              </button>
            ))}
          </div>

          {activeThread && (
            <div className="chat-panel">
              <div className="chat-panel-header">
                <div>
                  <strong>
                    {activeThread.foodName} ({activeThread.requestedQuantity} {activeThread.unit})
                  </strong>
                  <div style={{ fontSize: "var(--text-xs)", color: "var(--color-basil-muted)" }}>
                    {activeThread.businessName} / {activeThread.organizationName} · Pickup:{" "}
                    {activeThread.pickupAddress}
                  </div>
                </div>
                <StatusBadge status={activeThread.status} />
              </div>

              <MessageList messages={messages} currentUserId={currentUser.id} />

              <MessageComposer
                readOnly={
                  activeThread.status === "collected" ||
                  activeThread.status === "rejected" ||
                  activeThread.status === "cancelled" ||
                  activeThread.status === "not_collected"
                }
                onSend={handleSend}
              />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
