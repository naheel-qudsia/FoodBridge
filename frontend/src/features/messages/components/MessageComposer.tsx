import { Lock, Send } from "lucide-react";
import { useState, type FormEvent, type KeyboardEvent } from "react";
import Button from "../../../components/common/Button";
import ErrorMessage from "../../../components/common/ErrorMessage";
import { sendMessageApi } from "../api/messages.api";
import type { MessageItem } from "../messages.types";

const MAX_MESSAGE_LENGTH = 2000;

interface MessageComposerProps {
  requestId: number;
  isClosed: boolean;
  closedReason?: string;
  onMessageSent: (message: MessageItem) => void;
}

export default function MessageComposer({
  requestId,
  isClosed,
  closedReason,
  onMessageSent,
}: MessageComposerProps) {
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function submitMessage() {
    setError("");
    const trimmed = content.trim();

    if (!trimmed) {
      setError("Please enter a message before sending.");
      return;
    }

    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      setError(
        `Message content must be at most ${MAX_MESSAGE_LENGTH} characters.`
      );
      return;
    }

    setSending(true);
    try {
      const sent = await sendMessageApi(requestId, {
        messageContent: trimmed,
      });
      setContent("");
      onMessageSent(sent);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not send message. Please try again."
      );
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitMessage();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      if (!sending && !isClosed) {
        void submitMessage();
      }
    }
  }

  if (isClosed) {
    return (
      <div className="msg-composer msg-composer--closed" role="status">
        <Lock size={15} strokeWidth={2.2} aria-hidden="true" />
        <span>
          {closedReason ??
            "This conversation is closed. You can still view the message history above."}
        </span>
      </div>
    );
  }

  const remaining = MAX_MESSAGE_LENGTH - content.length;

  return (
    <form className="msg-composer" onSubmit={handleSubmit} noValidate>
      {error && <ErrorMessage message={error} />}

      <div className="msg-composer-row">
        <textarea
          className="msg-composer-input"
          placeholder="Write a message about this donation request…"
          aria-label="Message content"
          rows={2}
          maxLength={MAX_MESSAGE_LENGTH}
          disabled={sending}
          value={content}
          onChange={(event) => {
            setContent(event.target.value);
            if (error) setError("");
          }}
          onKeyDown={handleKeyDown}
        />

        <Button
          type="submit"
          variant="basil"
          loading={sending}
          disabled={sending || !content.trim()}
          className="msg-composer-send"
        >
          <Send size={15} strokeWidth={2.2} aria-hidden="true" />
          <span>Send</span>
        </Button>
      </div>

      <div className="msg-composer-footer">
        <span className="msg-composer-hint">Press Ctrl+Enter to send</span>
        <span
          className={`msg-composer-count ${
            remaining < 100 ? "is-low" : ""
          }`}
        >
          {content.length} / {MAX_MESSAGE_LENGTH}
        </span>
      </div>
    </form>
  );
}
