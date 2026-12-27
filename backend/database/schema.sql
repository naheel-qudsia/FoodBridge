CREATE TABLE users (
    user_id           INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name         TEXT      NOT NULL,
    email             TEXT      NOT NULL UNIQUE,
    password_hash     TEXT,
    google_sub        TEXT      UNIQUE,
    role              TEXT      NOT NULL
                                CHECK (role IN ('admin', 'user', 'business', 'receiving_organization')),
    profile_completed BOOLEAN   NOT NULL DEFAULT TRUE,
    account_status    TEXT      NOT NULL DEFAULT 'active'
                                CHECK (account_status IN ('pending', 'active', 'deactivated')),
    email_verified_at TIMESTAMP,
    last_login_at     TIMESTAMP,
    created_at        TIMESTAMP NOT NULL DEFAULT now(),
    updated_at        TIMESTAMP NOT NULL DEFAULT now(),

    CHECK (password_hash IS NOT NULL OR google_sub IS NOT NULL)
);

CREATE TABLE refresh_tokens (
    refresh_token_id     INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id              INTEGER   NOT NULL,
    token_hash           TEXT      NOT NULL UNIQUE,
    expires_at           TIMESTAMP NOT NULL,
    created_at           TIMESTAMP NOT NULL DEFAULT now(),
    revoked_at           TIMESTAMP,
    replaced_by_token_id INTEGER   UNIQUE,

    FOREIGN KEY (user_id)              REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (replaced_by_token_id) REFERENCES refresh_tokens(refresh_token_id)
);

CREATE TABLE businesses (
    business_id   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id       INTEGER   NOT NULL UNIQUE,
    business_name TEXT      NOT NULL,
    business_type TEXT      NOT NULL
                            CHECK (business_type IN ('restaurant', 'bakery', 'supermarket', 'other')),
    contact_phone TEXT,
    contact_email TEXT,
    address       TEXT      NOT NULL,
    city          TEXT,
    country       TEXT,
    website_url   TEXT,
    description   TEXT,
    created_at    TIMESTAMP NOT NULL DEFAULT now(),
    updated_at    TIMESTAMP NOT NULL DEFAULT now(),

    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

CREATE TABLE receiving_organizations (
    receiving_organization_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id                   INTEGER   NOT NULL UNIQUE,
    organization_name         TEXT      NOT NULL,
    organization_type         TEXT      NOT NULL
                                        CHECK (organization_type IN ('NGO', 'orphanage', 'elderly_care_home')),
    contact_phone             TEXT,
    contact_email             TEXT,
    address                   TEXT      NOT NULL,
    city                      TEXT,
    country                   TEXT,
    website_url               TEXT,
    description               TEXT,
    created_at                TIMESTAMP NOT NULL DEFAULT now(),
    updated_at                TIMESTAMP NOT NULL DEFAULT now(),

    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

CREATE TABLE food_categories (
    category_id   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category_name TEXT      NOT NULL UNIQUE,
    description   TEXT,
    created_at    TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE measurement_units (
    unit_id     INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    unit_name   TEXT NOT NULL,
    unit_symbol TEXT NOT NULL UNIQUE,
    description TEXT
);

CREATE TABLE food_listings (
    listing_id           INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    business_id          INTEGER       NOT NULL,
    category_id          INTEGER       NOT NULL,
    unit_id              INTEGER       NOT NULL,

    food_name            TEXT          NOT NULL CHECK (length(trim(food_name)) >= 2),
    description          TEXT,

    total_quantity       DECIMAL(12,2) NOT NULL CHECK (total_quantity > 0),
    reserved_quantity    DECIMAL(12,2) NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
    collected_quantity   DECIMAL(12,2) NOT NULL DEFAULT 0 CHECK (collected_quantity >= 0),

    food_condition       TEXT,
    storage_information  TEXT,
    allergen_information TEXT,

    expiry_date          DATE,
    collection_deadline  TIMESTAMP     NOT NULL,

    pickup_address       TEXT          NOT NULL CHECK (length(trim(pickup_address)) >= 3),
    pickup_instructions  TEXT,

    listing_status       TEXT          NOT NULL DEFAULT 'available'
        CHECK (listing_status IN (
            'available',
            'fully_reserved',
            'completed',
            'closed',
            'expired'
        )),

    created_at           TIMESTAMP     NOT NULL DEFAULT now(),
    updated_at           TIMESTAMP     NOT NULL DEFAULT now(),

    CONSTRAINT food_listings_quantity_check
        CHECK (reserved_quantity + collected_quantity <= total_quantity),

    CONSTRAINT food_listings_expiry_check
        CHECK (expiry_date IS NULL OR expiry_date >= created_at::date),

    CONSTRAINT food_listings_deadline_check
        CHECK (collection_deadline > created_at),

    CONSTRAINT food_listings_business_fk
        FOREIGN KEY (business_id) REFERENCES businesses(business_id),

    CONSTRAINT food_listings_category_fk
        FOREIGN KEY (category_id) REFERENCES food_categories(category_id),

    CONSTRAINT food_listings_unit_fk
        FOREIGN KEY (unit_id) REFERENCES measurement_units(unit_id)
);

CREATE TABLE donation_requests (
    request_id                INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    listing_id                INTEGER       NOT NULL,
    receiving_organization_id INTEGER       NOT NULL,
    requested_quantity        DECIMAL(12,2) NOT NULL CHECK (requested_quantity > 0),
    request_message           TEXT,
    request_status            TEXT          NOT NULL DEFAULT 'pending'
                                            CHECK (request_status IN ('pending', 'approved', 'rejected', 'cancelled', 'collected', 'not_collected')),
    reviewed_by_user_id       INTEGER,
    decision_note             TEXT,
    submitted_at              TIMESTAMP     NOT NULL DEFAULT now(),
    reviewed_at               TIMESTAMP,
    updated_at                TIMESTAMP     NOT NULL DEFAULT now(),

    FOREIGN KEY (listing_id)                REFERENCES food_listings(listing_id),
    FOREIGN KEY (receiving_organization_id) REFERENCES receiving_organizations(receiving_organization_id),
    FOREIGN KEY (reviewed_by_user_id)       REFERENCES users(user_id)
);

CREATE TABLE listing_quantity_transactions (
    transaction_id       INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    listing_id           INTEGER       NOT NULL,
    request_id           INTEGER,
    transaction_type     TEXT          NOT NULL
                                       CHECK (transaction_type IN ('reservation', 'release', 'collection', 'adjustment')),
    quantity             DECIMAL(12,2) NOT NULL,
    performed_by_user_id INTEGER,
    notes                TEXT,
    created_at           TIMESTAMP     NOT NULL DEFAULT now(),

    CHECK ((transaction_type = 'adjustment' AND quantity <> 0) OR quantity > 0),

    FOREIGN KEY (listing_id)           REFERENCES food_listings(listing_id),
    FOREIGN KEY (request_id)           REFERENCES donation_requests(request_id),
    FOREIGN KEY (performed_by_user_id) REFERENCES users(user_id)
);

CREATE TABLE pickup_schedules (
    schedule_id        INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    request_id         INTEGER   NOT NULL UNIQUE,
    pickup_date        DATE      NOT NULL,
    pickup_start_time  TIME      NOT NULL,
    pickup_end_time    TIME      NOT NULL,
    pickup_address     TEXT      NOT NULL,
    schedule_status    TEXT      NOT NULL DEFAULT 'scheduled'
                                 CHECK (schedule_status IN ('scheduled', 'completed', 'cancelled', 'missed')),
    created_by_user_id INTEGER   NOT NULL,
    notes              TEXT,
    created_at         TIMESTAMP NOT NULL DEFAULT now(),
    updated_at         TIMESTAMP NOT NULL DEFAULT now(),

    CHECK (pickup_end_time > pickup_start_time),

    FOREIGN KEY (request_id)         REFERENCES donation_requests(request_id),
    FOREIGN KEY (created_by_user_id) REFERENCES users(user_id)
);

CREATE TABLE collection_confirmations (
    confirmation_id      INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    request_id           INTEGER   NOT NULL,
    confirmation_type    TEXT      NOT NULL
                                   CHECK (confirmation_type IN ('business_handover', 'recipient_receipt')),
    confirmed_by_user_id INTEGER   NOT NULL,
    note                 TEXT,
    confirmed_at         TIMESTAMP NOT NULL DEFAULT now(),

    CONSTRAINT one_confirmation_per_type UNIQUE (request_id, confirmation_type),

    FOREIGN KEY (request_id)           REFERENCES donation_requests(request_id),
    FOREIGN KEY (confirmed_by_user_id) REFERENCES users(user_id)
);

CREATE TABLE messages (
    message_id       INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    request_id       INTEGER   NOT NULL,
    sender_user_id   INTEGER   NOT NULL,
    receiver_user_id INTEGER   NOT NULL,
    message_content  TEXT      NOT NULL CHECK (length(btrim(message_content)) > 0),
    sent_at          TIMESTAMP NOT NULL DEFAULT now(),
    is_deleted       BOOLEAN   NOT NULL DEFAULT FALSE,

    CHECK (sender_user_id <> receiver_user_id),

    FOREIGN KEY (request_id)       REFERENCES donation_requests(request_id),
    FOREIGN KEY (sender_user_id)   REFERENCES users(user_id),
    FOREIGN KEY (receiver_user_id) REFERENCES users(user_id)
);

CREATE TABLE conversation_read_cursors (
    request_id           INTEGER   NOT NULL,
    user_id              INTEGER   NOT NULL,
    last_read_message_id INTEGER   NOT NULL DEFAULT 0
        CHECK (last_read_message_id >= 0),
    updated_at           TIMESTAMP NOT NULL DEFAULT now(),

    PRIMARY KEY (request_id, user_id),
    FOREIGN KEY (request_id) REFERENCES donation_requests(request_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Indexes
CREATE INDEX users_role_status_idx        ON users (role, account_status);
CREATE INDEX refresh_tokens_user_idx      ON refresh_tokens (user_id);
CREATE INDEX food_listings_business_idx   ON food_listings (business_id);
CREATE INDEX food_listings_category_idx   ON food_listings (category_id);
CREATE INDEX food_listings_status_idx     ON food_listings (listing_status, collection_deadline);
CREATE INDEX donation_requests_listing_idx ON donation_requests (listing_id);
CREATE INDEX donation_requests_org_idx    ON donation_requests (receiving_organization_id);
CREATE INDEX donation_requests_status_idx ON donation_requests (request_status);
CREATE INDEX quantity_tx_listing_idx      ON listing_quantity_transactions (listing_id);
CREATE INDEX quantity_tx_request_idx      ON listing_quantity_transactions (request_id);
CREATE INDEX messages_request_sent_idx    ON messages (request_id, sent_at);
CREATE INDEX messages_receiver_unread_idx ON messages (request_id, receiver_user_id, message_id)
    WHERE is_deleted = FALSE;

-- One pending request per organization per listing
CREATE UNIQUE INDEX donation_requests_one_pending_idx
    ON donation_requests (listing_id, receiving_organization_id)
    WHERE request_status = 'pending';

-- Case-insensitive unique email
CREATE UNIQUE INDEX users_email_lower_idx ON users (LOWER(email));
