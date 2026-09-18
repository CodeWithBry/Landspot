CREATE TABLE IF NOT EXISTS banner_images (
    id              UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id      UUID NOT NULL REFERENCES profiles(profile_id) ON DELETE CASCADE,
    public_id       TEXT NOT NULL,
    banner_url       TEXT NOT NULL,
    created_at      DATE NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_banner_profile_id ON profiles(profile_id);