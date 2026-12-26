import { useState, type FormEvent } from "react";
import Button from "../../../components/common/Button";

interface MessageComposerProps {
  readOnly: boolean;
  onSend: (body: string) => Promise<void>;
}

export default function MessageComposer({ readOnly, onSend }: MessageComposerProps) {
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  if (readOnly) {
    return (
      <div className="chat-readonly-bar" role="status">
        Collection is completed or closed. This conversation is archived in read-only mode.
      </div>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const clean = body.trim();
    if (!clean) return;
    setSending(true);
    try {
      await onSend(clean);
      setBody("");
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="chat-compose" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="chat-message-input">
        Message text
      </label>
      <input
        id="chat-message-input"
        className="field-control"
        placeholder="Coordinate pickup time, vehicle details, or entrance…"
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <Button type="submit" variant="basil" size="sm" loading={sending}>
        Send
      </Button>
    </form>
  );
}
