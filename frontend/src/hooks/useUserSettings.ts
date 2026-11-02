import { api } from "@/lib/api";
import { GetUserSettings, RestoreDefaultSettings, UpdateUserSettings, UserSettingsType, UseUserSettingsType } from "@/types/UserSettingsType";


export const useUserSettings: UseUserSettingsType = () => {

    const getUserSettings: GetUserSettings = async () => {
        try {
            const data = (await api.get('/api/user-settings/get-user-settings')).data.data as UserSettingsType;
            return data;
        } catch (error) {
            throw error;
        }
    }

    const updateUserSettings: UpdateUserSettings = async (userSettings: UserSettingsType) => {
        try {
            const data = (await api.put('/api/user-settings/update-user-settings', { userSettings })).data.data as { message: "Success" };
            if (data.message) {
                return data.message
            }
        } catch (error) {
            throw error;
        }
    }

    const restoreDefaultSettings: RestoreDefaultSettings = async () => {
        const data = (await api.put('/api/user-settings/restore-default-settings')).data.data as { message: "Success" };
        if (data.message) {
            return data.message
        }
    }

    return {
        getUserSettings,
        updateUserSettings,
        restoreDefaultSettings
    };
}