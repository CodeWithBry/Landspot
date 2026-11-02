import { UserSettingsType } from "@/types/UserSettingsType";
import { Dispatch, SetStateAction } from "react";

export type PrivacyProps = {
    settings: UserSettingsType,
    setSettings: Dispatch<SetStateAction<UserSettingsType>>,
    setShowSave: Dispatch<SetStateAction<boolean>>,
    isLoading: boolean,
}

function Privacy(props: PrivacyProps) {
    const { settings, setSettings, setShowSave } = props;

    return (
        <>
            <div className="flex flex-col gap-4 w-full shadow-sm rounded-md px-4 py-4">
                <h2 className="font-serif font-bold sm:text-2xl text-xl leading-7">Privacy</h2>

                <div className="flex flex-col gap-2">
                    <h5 className="text-md font-serif font-bold">Who can view my profile?</h5>
                    <label htmlFor="everyone" className="flex justify-baseline items-center ml-3 gap-2">
                        <input
                            type="radio"
                            id="everyone"
                            className="w-4.5 h-4.5"
                            name="profile-visibility"
                            checked={settings.profile_visibility == "public"}
                            onChange={() => {
                                setShowSave(true);
                                setSettings(prev => ({ ...prev, profile_visibility: "public" }));
                            }}
                        />
                        <span>Public</span>
                    </label>
                    <label htmlFor="followers" className="flex justify-baseline items-center ml-3 gap-2">
                        <input
                            type="radio"
                            id="followers"
                            className="w-4.5 h-4.5"
                            name="profile-visibility"
                            checked={settings.profile_visibility == "followers only"}
                            onChange={() => {
                                setShowSave(true);
                                setSettings(prev => ({ ...prev, profile_visibility: "followers only" }))
                            }} />
                        <span>Followers</span>
                    </label>
                    <label htmlFor="only-me" className="flex justify-baseline items-center ml-3 gap-2">
                        <input
                            type="radio"
                            id="only-me"
                            className="w-4.5 h-4.5"
                            name="profile-visibility"
                            checked={settings.profile_visibility == "private"}
                            onChange={() => {
                                setShowSave(true);
                                setSettings(prev => ({ ...prev, profile_visibility: "private" }));
                            }} />
                        <span>Private</span>
                    </label>
                </div>

                <div className="flex flex-col gap-2">
                    <h5 className="text-md font-serif font-bold">Contact Information</h5>
                    <label htmlFor="email-address" className="flex justify-baseline items-center ml-3 gap-2">
                        <input type="checkbox" id="email-address" className="w-4.5 h-4.5" checked={settings.show_email} onChange={e => {
                            setShowSave(true);
                            setSettings(prev => ({ ...prev, show_email: e.target.checked }));
                        }} />
                        <span>Show my email address</span>
                    </label>
                    <label htmlFor="phone-number" className="flex justify-baseline items-center ml-3 gap-2">
                        <input type="checkbox" id="phone-number" className="w-4.5 h-4.5" checked={settings.show_phone_number} onChange={e => {
                            setShowSave(true);
                            setSettings(prev => ({ ...prev, show_phone_number: e.target.checked }));
                        }} />
                        <span>Show my phone number</span>
                    </label>
                </div>

                <div className="flex flex-col gap-2">
                    <h5 className="text-md font-serif font-bold">Activity</h5>
                    <label htmlFor="online-status" className="flex justify-baseline items-center ml-3 gap-2">
                        <input type="checkbox" id="online-status" className="w-4.5 h-4.5" checked={settings.show_favorites} onChange={e => {
                            setShowSave(true);
                            setSettings(prev => ({ ...prev, show_favorites: e.target.checked }));
                        }} />
                        <span>Show my favorite listings </span>
                    </label>
                    <label htmlFor="user-follow" className="flex justify-baseline items-center ml-3 gap-2">
                        <input type="checkbox" id="user-follow" className="w-4.5 h-4.5" checked={settings.allow_following} onChange={e => {
                            setShowSave(true);
                            setSettings(prev => ({ ...prev, allow_following: e.target.checked }));
                        }}  />
                        <span>Allow other users to follow me</span>
                    </label>
                </div>
            </div>
        </>
    )
}

export default Privacy;