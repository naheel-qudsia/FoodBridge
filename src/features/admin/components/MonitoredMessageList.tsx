import EmptyState from "../../../components/common/EmptyState";
import StatusBadge from "../../../components/common/StatusBadge";
import { formatDateTime } from "../../../lib/utils";
import type { DonationRequest } from "../../donation-requests/requests.types";
import type { ChatMessage } from "../../messages/messages.types";

interface MonitoredMessageListProps {
  messages: ChatMessage[];
  requests: DonationRequest[];
}

export default function MonitoredMessageList({
  messages,
  requests,
}: MonitoredMessageListProps) {
  if (messages.length === 0) {
    return (
      <EmptyState
        title="No messages match this filter"
        description="Messages exchanged between food businesses and receiving organizations appear here in read-only audit mode."
      />
    );
  }

  return (
    <div className="table-wrap" role="region" aria-label="Monitored messages table (scroll horizontally if needed)" tabIndex={0}>
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Request context</th>
            <th scope="col">Sender</th>
            <th scope="col">Message</th>
            <th scope="col">Status</th>
            <th scope="col">Sent at</th>
          </tr>
        </thead>
        <tbody>
          {messages.map((msg) => {
            const req = requests.find((r) => r.id === msg.requestId);
            return (
              <tr key={msg.id}>
                <td>
                  <strong>{req ? req.foodName : `Request #${msg.requestId}`}</strong>
                  {req && (
                    <div style={{ fontSize: "var(--text-xs)", color: "var(--color-basil-muted)" }}>
                      {req.businessName} / {req.organizationName}
                    </div>
                  )}
                </td>
                <td>{msg.senderName}</td>
                <td style={{ maxWidth: 380 }}>{msg.body}</td>
                <td>{req ? <StatusBadge status={req.status} /> : "—"}</td>
                <td className="tabular-nums">{formatDateTime(msg.createdAt)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
