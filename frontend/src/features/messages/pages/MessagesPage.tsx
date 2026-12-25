import { MessageSquare, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import Button from "../../../components/common/Button";
import EmptyState from "../../../components/common/EmptyState";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import { useAuth } from "../../../hooks/useAuth";
import {
  getConversationHistoryApi,
  listConversationsApi,
} from "../api/messages.api";
import ConversationInbox from "../components/ConversationInbox";
import MessageComposer from "../components/MessageComposer";
import MessageList from "../components/MessageList";
import type {
  ConversationContext,
  ConversationSummary,
  MessageItem,
} from "../messages.types";

const POLL_INTERVAL_MS = 10_000;

export default function MessagesPage() {
  const { currentUser } = useAuth();

  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [loadingInbox, setLoadingInbox] = useState(true);
  const [inboxError, setInboxError] = useState("");

  const [selectedRequestId, setSelectedRequestId] = useState<number | null>(
    null
  );
  const [activeConversation, setActiveConversation] =
    useState<ConversationContext | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [loadingThread, setLoadingThread] = useState(false);
  const [threadError, setThreadError] = useState("");

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);

  const loadInbox = useCallback(async (silent = false) => {
    if (!silent) {
      setInboxError("");
      setLoadingInbox(true);
    }

    try {
      const items = await listConversationsApi();
      setConversations(items);
      setInboxError("");
      setSelectedRequestId((current) => {
        if (current && items.some((item) => item.requestId === current)) {
          return current;
        }
        return items[0]?.requestId ?? null;
      });
      setLastUpdatedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    } catch (err) {
      if (!silent) {
        setInboxError(
          err instanceof Error
            ? err.message
            : "Could not load your conversations."
        );
      }
    } finally {
      if (!silent) {
        setLoadingInbox(false);
      }
    }
  }, []);

  const loadThread = useCallback(async (requestId: number, silent = false) => {
    if (!silent) {
      setThreadError("");
      setLoadingThread(true);
    }

    try {
      const history = await getConversationHistoryApi(requestId);
      setActiveConversation(history.conversation);
      setMessages(history.messages);
      setThreadError("");
      setLastUpdatedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    } catch (err) {
      if (!silent) {
        setActiveConversation(null);
        setMessages([]);
        setThreadError(
          err instanceof Error
            ? err.message
            : "Could not load this conversation."
        );
      }
    } finally {
      if (!silent) {
        setLoadingThread(false);
      }
    }
  }, []);

  // Initial inbox load.
  useEffect(() => {
    let active = true;

    listConversationsApi()
      .then((items) => {
        if (!active) return;
        setConversations(items);
        setSelectedRequestId((current) => {
          if (current && items.some((item) => item.requestId === current)) {
            return current;
          }
          return items[0]?.requestId ?? null;
        });
        setLastUpdatedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      })
      .catch((err) => {
        if (!active) return;
        setInboxError(
          err instanceof Error
            ? err.message
            : "Could not load your conversations."
        );
      })
      .finally(() => {
        if (active) setLoadingInbox(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Load selected thread whenever selectedRequestId changes.
  useEffect(() => {
    if (selectedRequestId === null) {
      return;
    }

    let active = true;

    getConversationHistoryApi(selectedRequestId)
      .then((history) => {
        if (!active) return;
        setActiveConversation(history.conversation);
        setMessages(history.messages);
        setThreadError("");
        setLastUpdatedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      })
      .catch((err) => {
        if (!active) return;
        setActiveConversation(null);
        setMessages([]);
        setThreadError(
          err instanceof Error
            ? err.message
            : "Could not load this conversation."
        );
      })
      .finally(() => {
        if (active) setLoadingThread(false);
      });

    return () => {
      active = false;
    };
  }, [selectedRequestId]);

  // Periodic background polling (paused while tab is hidden).
  useEffect(() => {
    function poll() {
      if (document.hidden) return;
      void loadInbox(true);
      if (selectedRequestId !== null) {
        void loadThread(selectedRequestId, true);
      }
    }

    const timerId = window.setInterval(poll, POLL_INTERVAL_MS);

    function handleVisibilityChange() {
      if (!document.hidden) {
        poll();
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(timerId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [loadInbox, loadThread, selectedRequestId]);

  function handleSelectConversation(requestId: number) {
    if (requestId === selectedRequestId) return;
    setThreadError("");
    setLoadingThread(true);
    setSelectedRequestId(requestId);
  }

  async function handleRefresh() {
    setIsRefreshing(true);
    try {
      await loadInbox(false);
      if (selectedRequestId !== null) {
        await loadThread(selectedRequestId, false);
      }
    } finally {
      setIsRefreshing(false);
    }
  }

  function handleMessageSent(sent: MessageItem) {
    setMessages((prev) => [...prev, sent]);

    setActiveConversation((prev) =>
      prev && prev.requestId === sent.requestId
        ? {
            ...prev,
            messageCount: prev.messageCount + 1,
            lastMessageAt: sent.sentAt,
          }
        : prev
    );

    setConversations((prev) =>
      prev.map((item) =>
        item.requestId === sent.requestId
          ? {
              ...item,
              messageCount: item.messageCount + 1,
              lastMessageAt: sent.sentAt,
              lastMessage: {
                id: sent.id,
                senderUserId: sent.senderUserId,
                content: sent.content,
                sentAt: sent.sentAt,
              },
            }
          : item
      )
    );
  }

  if (!currentUser) {
    return null;
  }

  return (
    <div className="messages-page">
      <div className="messages-toolbar">
        <p className="messages-subtitle">
          Coordinate pickup details directly with the other participant on each
          donation request.
        </p>

        <div className="messages-toolbar-actions">
          {lastUpdatedAt && (
            <span className="messages-updated-at" aria-live="polite">
              Updated {lastUpdatedAt}
            </span>
          )}
          <Button
            variant="outline"
            size="sm"
            disabled={loadingInbox || loadingThread || isRefreshing}
            onClick={() => void handleRefresh()}
          >
            <RefreshCw size={14} strokeWidth={2.2} aria-hidden="true" />
            <span>{isRefreshing ? "Refreshing…" : "Refresh"}</span>
          </Button>
        </div>
      </div>

      {inboxError && <ErrorMessage message={inboxError} />}

      {loadingInbox ? (
        <LoadingSpinner label="Loading your conversations…" />
      ) : (
        <div className="messages-layout">
          <aside className="messages-sidebar" aria-label="Conversations inbox">
            <ConversationInbox
              conversations={conversations}
              selectedRequestId={selectedRequestId}
              currentUserId={currentUser.id}
              onSelect={handleSelectConversation}
            />
          </aside>

          <section className="messages-main" aria-label="Active conversation">
            {selectedRequestId === null ? (
              <div className="messages-empty-pane">
                <EmptyState
                  icon={<MessageSquare size={24} strokeWidth={1.9} />}
                  title="Select a conversation"
                  description="Choose a donation request from the inbox to view its message history and send replies."
                />
              </div>
            ) : loadingThread ? (
              <LoadingSpinner label="Loading conversation…" />
            ) : threadError ? (
              <ErrorMessage message={threadError} />
            ) : activeConversation ? (
              <div className="messages-thread-shell">
                <MessageList
                  conversation={activeConversation}
                  messages={messages}
                  currentUserId={currentUser.id}
                />
                <MessageComposer
                  requestId={activeConversation.requestId}
                  isClosed={activeConversation.isClosed}
                  onMessageSent={handleMessageSent}
                />
              </div>
            ) : null}
          </section>
        </div>
      )}
    </div>
  );
}
