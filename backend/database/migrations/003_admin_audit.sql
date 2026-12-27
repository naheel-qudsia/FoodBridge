CREATE TABLE IF NOT EXISTS admin_audit_events (
  event_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  admin_user_id INTEGER NOT NULL REFERENCES users(user_id),
  action TEXT NOT NULL CHECK (action IN ('account_status_change','message_review')),
  target TEXT NOT NULL,
  reason TEXT NOT NULL CHECK (length(btrim(reason)) BETWEEN 5 AND 500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admin_audit_events_created_idx ON admin_audit_events(created_at DESC);
