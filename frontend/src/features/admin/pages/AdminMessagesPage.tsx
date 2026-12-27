<<<<<<< ours

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  MessageSquare,
  RefreshCw,
  Search,
  Users,
} from "lucide-react";

import Button from "../../../components/common/Button";
import EmptyState from "../../../components/common/EmptyState";
import ErrorMessage from "../../../components/common/ErrorMessage";
import LoadingSpinner from "../../../components/common/LoadingSpinner";

import { listAdminMessagesApi } from "../api/admin.api";
import type { AdminMonitoredMessage } from "../admin.types";

import MonitoredMessageList from "../components/MonitoredMessageList";

import "../admin-messages.css";

type SenderFilter =
  | "all"
  | "business"
  | "receiving_organization";

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<
    AdminMonitoredMessage[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [senderFilter, setSenderFilter] =
    useState<SenderFilter>("all");

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await listAdminMessagesApi();
      setMessages(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load monitored messages."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMessages();
  }, [loadMessages]);

  const statistics = useMemo(() => {
    return {
      total: messages.length,

      businessMessages: messages.filter(
        (message) => message.senderRole === "business"
      ).length,

      organizationMessages: messages.filter(
        (message) =>
          message.senderRole === "receiving_organization"
      ).length,

      deleted: messages.filter(
        (message) => message.isDeleted
      ).length,
    };
  }, [messages]);

  const filteredMessages = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return messages.filter((message) => {
      const matchesSender =
        senderFilter === "all" ||
        message.senderRole === senderFilter;

      if (!matchesSender) return false;

      if (!normalizedSearch) return true;

      const searchableValues = [
        message.senderName,
        message.receiverName,
        message.body,
        String(message.requestId),
      ];

      return searchableValues.some((value) =>
        value?.toLowerCase().includes(normalizedSearch)
      );
    });
  }, [messages, search, senderFilter]);

  return (
    <div className="admin-messages-page">
      <header className="admin-messages-header">
        <div>
          <span className="admin-eyebrow">
            FOODBRIDGE ADMINISTRATION
          </span>

          <h1>Message Monitoring</h1>

          <p>
            Review communication between food businesses
            and receiving organizations.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadMessages()}
          disabled={loading}
        >
          <RefreshCw size={15} aria-hidden="true" />
          Refresh messages
        </Button>
      </header>

      <div className="admin-message-notice">
        <MessageSquare size={18} aria-hidden="true" />

        <div>
          <strong>Read-only monitoring</strong>
          <p>
            Administrators can review platform messages.
            Sending, editing, and deleting messages are not
            available from this section.
          </p>
        </div>
      </div>

      {error && (
        <ErrorMessage
          title="Unable to load messages"
          message={error}
        />
      )}

      <section
        className="admin-message-stats"
        aria-label="Message statistics"
      >
        <article className="admin-message-stat-card">
          <span>Total messages</span>
          <strong>{loading ? "—" : statistics.total}</strong>
        </article>

        <article className="admin-message-stat-card">
          <span>Business messages</span>
          <strong>{loading ? "—" : statistics.businessMessages}</strong>
        </article>

        <article className="admin-message-stat-card">
          <span>Organization messages</span>
          <strong>
            {loading ? "—" : statistics.organizationMessages}
          </strong>
        </article>

        <article className="admin-message-stat-card">
          <span>Marked as deleted</span>
          <strong>{loading ? "—" : statistics.deleted}</strong>
        </article>
      </section>

      <section className="admin-message-toolbar">
        <div className="admin-message-search">
          <Search size={17} aria-hidden="true" />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search messages, participants, or request ID..."
            aria-label="Search monitored messages"
          />
        </div>

        <div
          className="admin-message-filters"
          role="group"
          aria-label="Filter messages by sender role"
        >
          <button
            type="button"
            className={
              senderFilter === "all" ? "is-active" : ""
            }
            aria-pressed={senderFilter === "all"}
            onClick={() => setSenderFilter("all")}
          >
            All messages
          </button>

          <button
            type="button"
            className={
              senderFilter === "business" ? "is-active" : ""
            }
            aria-pressed={senderFilter === "business"}
            onClick={() => setSenderFilter("business")}
          >
            Businesses
          </button>

          <button
            type="button"
            className={
              senderFilter === "receiving_organization"
                ? "is-active"
                : ""
            }
            aria-pressed={
              senderFilter === "receiving_organization"
            }
            onClick={() =>
              setSenderFilter("receiving_organization")
            }
          >
            Organizations
          </button>
        </div>
      </section>

      <section className="admin-message-results">
        <div className="admin-message-results-header">
          <div>
            <h2>Platform conversations</h2>
            <p>
              {loading
                ? "Loading messages..."
                : `${filteredMessages.length} message${
                    filteredMessages.length === 1 ? "" : "s"
                  } found`}
            </p>
          </div>

          <span className="admin-message-readonly-label">
            <Users size={14} aria-hidden="true" />
            Read only
          </span>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading platform messages..." />
        ) : messages.length === 0 && !error ? (
          <EmptyState
            icon={<MessageSquare size={25} />}
            title="No messages yet"
            description="Messages between businesses and receiving organizations will appear here."
          />
        ) : (
          <MonitoredMessageList messages={filteredMessages} />
        )}
      </section>
    </div>
  );
=======
import { useState, type FormEvent } from 'react';
import { apiRequest } from '../../../lib/api/client';
import type { ApiSuccessPayload } from '../../../types/api.types';
type Result={messages:{message_id:number;sender_name:string;message_content:string;sent_at:string}[];hasMore:boolean};
export default function AdminMessagesPage(){
 const [requestId,setRequestId]=useState(''),[reason,setReason]=useState(''),[result,setResult]=useState<Result|null>(null),[page,setPage]=useState(1),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function review(next:number){setBusy(true);setError('');setResult(null);try{const r=await apiRequest<ApiSuccessPayload<Result>>('/admin/messages/review',{method:'POST',body:JSON.stringify({requestId:Number(requestId),reason,page:next})});setResult(r.data);setPage(next);}catch(e){setError(e instanceof Error?e.message:String(e));}finally{setBusy(false);}}
 function submit(e:FormEvent){e.preventDefault();void review(1);}
 return <section className="dash-card food-needs"><h2>Review conversation</h2><p>Access only for a specific moderation case. Every review is recorded.</p><form className="needs-form" onSubmit={submit}><label>Donation request ID<input type="number" min="1" max="2147483647" required value={requestId} disabled={busy} onChange={e=>{setRequestId(e.target.value);setResult(null);}}/></label><label>Moderation reason<textarea required minLength={5} maxLength={500} value={reason} disabled={busy} onChange={e=>{setReason(e.target.value);setResult(null);}}/></label><button disabled={busy||reason.trim().length<5}>Review messages</button></form>{busy&&<p role="status">Loading…</p>}{error&&<p role="alert">{error}</p>}{result&&<><p>Page {page} · Newest first</p>{!result.messages.length&&<p>No messages.</p>}{result.messages.map(m=><article className="needs-item" key={m.message_id}><strong>{m.sender_name}</strong><p>{m.message_content}</p><small>{new Date(m.sent_at).toLocaleString()}</small></article>)}<button disabled={page===1||busy} onClick={()=>void review(page-1)}>Previous</button> <button disabled={!result.hasMore||busy} onClick={()=>void review(page+1)}>Next</button></>}</section>;
>>>>>>> theirs
}
