import { formatDateTime } from "../../../lib/utils";
import type { ChatMessage } from "../messages.types";

interface MessageListProps {
  messages: ChatMessage[];
  currentUserId: number;
}

export default function MessageList({ messages, currentUserId }: MessageListProps) {
  return (
    <div className="chat-messages" role="log" aria-label="Conversation messages" tabIndex={0}>
      {messages.length === 0 ? (
        <p style={{ fontSize: "var(--text-sm)", color: "var(--color-basil-muted)" }}>
          No messages yet. Send pickup timing or loading dock instructions below.
        </p>
      ) : (
        messages.map((msg) => {
          const isMine = msg.senderId === currentUserId;
          return (
            <div key={msg.id} className={`chat-bubble ${isMine ? "is-mine" : ""}`}>
              <div className="chat-bubble-meta">
                <strong>{msg.senderName}</strong>
                <span className="tabular-nums">{formatDateTime(msg.createdAt)}</span>
              </div>
              <p style={{ fontSize: "var(--text-sm)" }}>{msg.body}</p>
            </div>
          );
        })
      )}
    </div>
  );
}
