
import { ArrowRight, CalendarDays, MessageSquare } from "lucide-react";

import type { AdminMonitoredMessage } from "../admin.types";

interface MonitoredMessageListProps {
  messages: AdminMonitoredMessage[];
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatRole(role: string): string {
  if (role === "business") return "Business";
  if (role === "receiving_organization") return "Receiving Organization";

  return role.replaceAll("_", " ");
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export default function MonitoredMessageList({
  messages,
}: MonitoredMessageListProps) {
  if (messages.length === 0) {
    return (
      <div className="admin-message-empty">
        <MessageSquare size={30} aria-hidden="true" />
        <h3>No messages found</h3>
        <p>There are no messages matching your current filters.</p>
      </div>
    );
  }

  return (
    <div className="admin-message-list">
      {messages.map((message) => (
        <article
          className="admin-message-card"
          key={message.id}
        >
          <div className="admin-message-card-header">
            <div className="admin-message-request">
              <MessageSquare size={15} aria-hidden="true" />
              <span>Request #{message.requestId}</span>
            </div>

            <div className="admin-message-date">
              <CalendarDays size={14} aria-hidden="true" />
              <time dateTime={message.createdAt}>
                {formatDate(message.createdAt)}
              </time>
            </div>
          </div>

          <div className="admin-message-participants">
            <div className="admin-message-participant">
              <div className="admin-message-avatar">
                {getInitials(message.senderName)}
              </div>

              <div className="admin-message-participant-info">
                <strong>{message.senderName}</strong>
                <span className="admin-message-role">
                  {formatRole(message.senderRole)}
                </span>
                <span className="admin-message-direction">
                  Sender
                </span>
              </div>
            </div>

            <ArrowRight
              className="admin-message-direction-icon"
              size={20}
              aria-hidden="true"
            />

            <div className="admin-message-participant">
              <div className="admin-message-avatar admin-message-avatar-receiver">
                {getInitials(message.receiverName)}
              </div>

              <div className="admin-message-participant-info">
                <strong>{message.receiverName}</strong>
                <span>Receiving participant</span>
                <span className="admin-message-direction">
                  Receiver
                </span>
              </div>
            </div>
          </div>

          <div className="admin-message-content">
            <div className="admin-message-content-header">
              <strong>Message</strong>

              {message.isDeleted && (
                <span className="admin-message-deleted">
                  Marked as deleted
                </span>
              )}
            </div>

            <p>{message.body}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
