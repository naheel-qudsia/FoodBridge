import { Clock, MessageSquare, Package } from "lucide-react";
import { useMemo } from "react";
import EmptyState from "../../../components/common/EmptyState";
import StatusBadge from "../../../components/common/StatusBadge";
import { formatDateTime } from "../../../lib/utils";
import type { ConversationSummary } from "../messages.types";

interface ConversationInboxProps {
  conversations: ConversationSummary[];
  selectedRequestId: number | null;
  currentUserId: number;
  onSelect: (requestId: number) => void;
}

function getActivityTimestamp(conversation: ConversationSummary): number {
  const value =
    conversation.lastMessage?.sentAt ??
    conversation.lastMessageAt ??
    conversation.updatedAt ??
    conversation.submittedAt;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export default function ConversationInbox({
  conversations,
  selectedRequestId,
  currentUserId,
  onSelect,
}: ConversationInboxProps) {
  const sortedConversations = useMemo(() => {
    return [...conversations].sort(
      (a, b) => getActivityTimestamp(b) - getActivityTimestamp(a)
    );
  }, [conversations]);

  if (sortedConversations.length === 0) {
    return (
      <EmptyState
        icon={<MessageSquare size={22} strokeWidth={1.9} />}
        title="No conversations yet"
        description="Conversations will appear here once a donation request is submitted."
      />
    );
  }

  return (
    <div className="conv-inbox" role="list" aria-label="Conversations">
      {sortedConversations.map((conversation) => {
        const isSelected = conversation.requestId === selectedRequestId;
        const latestTimestamp =
          conversation.lastMessage?.sentAt ?? conversation.lastMessageAt;
        const isSentByMe =
          conversation.lastMessage?.senderUserId === currentUserId;

        return (
          <button
            key={conversation.requestId}
            type="button"
            role="listitem"
            aria-current={isSelected ? "true" : undefined}
            className={`conv-item ${isSelected ? "is-selected" : ""}`}
            onClick={() => onSelect(conversation.requestId)}
          >
            <div className="conv-item-top">
              <strong className="conv-item-name">
                {conversation.counterpart.name}
              </strong>
              <span className="conv-item-count" aria-label="Message count">
                <MessageSquare size={12} strokeWidth={2.2} aria-hidden="true" />
                <span>{conversation.messageCount}</span>
              </span>
            </div>

            <div className="conv-item-meta">
              <span className="conv-item-listing">
                <Package size={13} strokeWidth={2} aria-hidden="true" />
                <span>{conversation.foodName}</span>
              </span>
              <StatusBadge
                status={conversation.isClosed ? "closed" : conversation.requestStatus}
              />
            </div>

            <p className="conv-item-preview">
              {conversation.lastMessage ? (
                <>
                  {isSentByMe && <span className="conv-preview-you">You: </span>}
                  {conversation.lastMessage.content}
                </>
              ) : (
                <span className="conv-preview-empty">No messages yet</span>
              )}
            </p>

            <div className="conv-item-footer">
              <span className="conv-item-time">
                <Clock size={12} strokeWidth={2} aria-hidden="true" />
                <span>
                  {latestTimestamp
                    ? formatDateTime(latestTimestamp)
                    : `Requested ${formatDateTime(conversation.submittedAt)}`}
                </span>
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
