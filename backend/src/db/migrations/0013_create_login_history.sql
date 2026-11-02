CREATE TABLE IF NOT EXISTS login_history (
    login_id        SERIAL PRIMARY KEY,
    user_id         UUID NOT NULL REFERENCES users(id),
    login_time      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    lat             INT,
    lng             INT
);

CREATE INDEX IF NOT EXISTS idx_login_history ON login_history(login_id);