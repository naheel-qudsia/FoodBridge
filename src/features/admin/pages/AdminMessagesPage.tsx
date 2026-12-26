import { useEffect, useMemo, useState } from "react";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import { useAuth } from "../../../hooks/useAuth";
import { listRequestsApi } from "../../donation-requests/api/requests.api";
import type { DonationRequest } from "../../donation-requests/requests.types";
import { listAllMessagesAdminApi } from "../../messages/api/messages.api";
import type { ChatMessage } from "../../messages/messages.types";
import MonitoredMessageList from "../components/MonitoredMessageList";

export default function AdminMessagesPage() {
  const { storeVersion } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([listAllMessagesAdminApi(), listRequestsApi()])
      .then(([msgs, reqs]) => {
        if (!active) return;
        setMessages([...msgs]);
        setRequests([...reqs]);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load monitored messages.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [storeVersion]);

  const filteredMessages = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(
      (m) =>
        m.body.toLowerCase().includes(q) ||
        m.senderName.toLowerCase().includes(q)
    );
  }, [messages, search]);

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Message monitoring (read-only)</h2>
          <p>
            Inspect coordination logs between businesses and receiving organizations for safety and
            handoff dispute resolution.
          </p>
        </div>
      </div>

      {error && (
        <div style={{ marginBottom: 16 }}>
          <ErrorMessage message={error} />
        </div>
      )}

      <div className="toolbar">
        <div className="field toolbar-search">
          <label className="field-label" htmlFor="admin-msg-search">
            Filter monitored messages
          </label>
          <input
            id="admin-msg-search"
            className="field-control"
            placeholder="Search by sender or message text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading message audit log…" />
      ) : (
        <MonitoredMessageList messages={filteredMessages} requests={requests} />
      )}
    </section>
  );
}
