import { Lock, MessageSquare, Package } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import EmptyState from "../../../components/common/EmptyState";
import StatusBadge from "../../../components/common/StatusBadge";
import { formatDateTime } from "../../../lib/utils";
import type { ConversationContext, MessageItem } from "../messages.types";

interface MessageListProps {
  conversation: ConversationContext;
  messages: MessageItem[];
  currentUserId: number;
}

export default function MessageList({
  conversation,
  messages,
  currentUserId,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const orderedMessages = useMemo(() => {
    return [...messages].sort((a, b) => {
      const diff = Date.parse(a.sentAt) - Date.parse(b.sentAt);
      if (!Number.isNaN(diff) && diff !== 0) return diff;
      return a.id - b.id;
    });
  }, [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [conversation.requestId, orderedMessages.length]);

  return (
    <div className="msg-thread">
      <div className="msg-thread-header">
        <div className="msg-thread-info">
          <h3 className="msg-thread-title">{conversation.counterpart.name}</h3>
          <div className="msg-thread-meta">
            <span className="msg-thread-listing">
              <Package size={14} strokeWidth={2} aria-hidden="true" />
              <span>
                {conversation.foodName} · {conversation.requestedQuantity}{" "}
                {conversation.unit}
              </span>
            </span>
            <span className="msg-thread-ref">
              Request #{conversation.requestId}
            </span>
          </div>
        </div>

        <div className="msg-thread-badges">
          <StatusBadge status={conversation.requestStatus} />
          {conversation.isClosed && (
            <span className="msg-closed-badge">
              <Lock size={12} strokeWidth={2.2} aria-hidden="true" />
              <span>Closed</span>
            </span>
          )}
        </div>
      </div>

      <div
        className="msg-history"
        role="log"
        aria-live="polite"
        aria-label="Conversation messages"
      >
        {orderedMessages.length === 0 ? (
          <EmptyState
            icon={<MessageSquare size={22} strokeWidth={1.9} />}
            title="No messages yet"
            description="Messages for this donation request will appear here in chronological order."
          />
        ) : (
          orderedMessages.map((message) => {
            const isSent = message.senderUserId === currentUserId;

            return (
              <div
                key={message.id}
                className={`msg-row ${isSent ? "msg-row--sent" : "msg-row--received"}`}
              >
                <div
                  className={`msg-bubble ${
                    isSent ? "msg-bubble--sent" : "msg-bubble--received"
                  }`}
                >
                  <div className="msg-bubble-meta">
                    <span className="msg-bubble-sender">
                      {isSent ? "You" : conversation.counterpart.name}
                    </span>
                    <time className="msg-bubble-time" dateTime={message.sentAt}>
                      {formatDateTime(message.sentAt)}
                    </time>
                  </div>
                  <p className="msg-bubble-content">{message.content}</p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
