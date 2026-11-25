export type UserSettingsType = {
    setting_id: string,
    user_id: string,
    profile_visibility: 'public' | 'followers only' | 'private',
    show_email: boolean,
    show_phone_number: boolean,
    show_favorites: boolean,
    allow_following: boolean,
    active_status: 'Active' | 'Not-active' | 'Dont show',
    is_already_linked?: boolean
}

export type GetUserSettings = () => Promise<UserSettingsType | undefined>;
export type UpdateUserSettings = (userSettings: UserSettingsType) => Promise<string | undefined>;
export type RestoreDefaultSettings = () => void;

export type UserSettingsReturnType = {
    getUserSettings: GetUserSettings,
    updateUserSettings: UpdateUserSettings,
    restoreDefaultSettings: RestoreDefaultSettings
}

export type UseUserSettingsType = () => UserSettingsReturnType;