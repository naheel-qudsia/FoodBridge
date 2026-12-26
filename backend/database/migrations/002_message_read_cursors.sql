CREATE TABLE IF NOT EXISTS conversation_read_cursors (
    request_id           INTEGER   NOT NULL,
    user_id              INTEGER   NOT NULL,
    last_read_message_id INTEGER   NOT NULL DEFAULT 0
        CHECK (last_read_message_id >= 0),
    updated_at           TIMESTAMP NOT NULL DEFAULT now(),

    PRIMARY KEY (request_id, user_id),
    FOREIGN KEY (request_id) REFERENCES donation_requests(request_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

CREATE INDEX IF NOT EXISTS messages_receiver_unread_idx
    ON messages (request_id, receiver_user_id, message_id)
    WHERE is_deleted = FALSE;
