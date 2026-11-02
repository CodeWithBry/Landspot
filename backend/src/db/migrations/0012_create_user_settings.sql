CREATE TABLE IF NOT EXISTS user_settings (
    setting_id              SERIAL PRIMARY KEY,
    user_id                 UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    profile_visibility      VARCHAR(20) 
                                NOT NULL DEFAULT 'public'
                                CHECK (
                                    profile_visibility IN (
                                        'public', 'followers only', 'private'
                                    )
                                ),
    show_email              BOOLEAN DEFAULT TRUE,
    show_phone_number       BOOLEAN DEFAULT TRUE,
    show_favorites          BOOLEAN DEFAULT TRUE,
    allow_following         BOOLEAN DEFAULT TRUE,
    active_status           VARCHAR(20)
                                NOT NULL DEFAULT 'Active'
                                CHECK(
                                    active_status IN (
                                        'Active', 'Not-active', 'Dont show'                                        
                                    )
                                )    
);