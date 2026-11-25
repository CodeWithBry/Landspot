CREATE TABLE IF NOT EXISTS google_oauth_pending (
    token_hash          TEXT PRIMARY KEY,
    user_id             UUID NOT NULL REFERENCES users(id),
    provider_user_id    TEXT NOT NULL,
    provider_mail       TEXT NOT NULL,
    purpose             VARCHAR(20) NOT NULL DEFAULT 'login' CHECK (purpose IN ('login', 'change-link', 'link')),
    expires_at          TIMESTAMP WITH TIME ZONE NOT NULL
);