import { User } from "@/types/AuthContextType";
import { UserSettingsType } from "@/types/UserSettingsType";
import { Dispatch, SetStateAction } from "react";

type AccountProps = {
    settings: UserSettingsType,
    setSettings: Dispatch<SetStateAction<UserSettingsType>>,
    setShowSave: Dispatch<SetStateAction<boolean>>,
    isLoading: boolean,
    user: User | null
}

function Account(props: AccountProps) {
    const { settings, user, setSettings, setShowSave } = props;
    const getDate = user ? new Date(user.created_at) : null;
    const formatDate = getDate ? getDate.toLocaleString('default', { month: 'long', day: "2-digit", year: "numeric" }) : null;

    return (
        <>
            <div className="flex flex-col gap-4 w-full shadow-sm rounded-md px-4 py-4">
                <h2 className="font-serif font-bold sm:text-2xl text-xl leading-7">Account</h2>

                <div className="flex flex-col gap-2">
                    <h5 className="text-md font-serif font-bold">Active status?</h5>
                    <label htmlFor="everyone" className="flex justify-baseline items-center ml-3 gap-2">
                        <input
                            type="radio"
                            id="everyone"
                            className="w-4.5 h-4.5"
                            name="profile-visibility"
                            checked={settings.active_status == 'Active'}
                            onChange={() => {
                                setShowSave(true);
                                setSettings(prev => ({ ...prev, active_status: "Active" }))
                            }} />
                        <span>Active</span>
                    </label>
                    <label htmlFor="followers" className="flex justify-baseline items-center ml-3 gap-2">
                        <input
                            type="radio"
                            id="followers"
                            className="w-4.5 h-4.5"
                            name="profile-visibility"
                            checked={settings.active_status == 'Not-active'}
                            onChange={() => {
                                setShowSave(true);
                                setSettings(prev => ({ ...prev, active_status: "Not-active" }))
                            }} />
                        <span>Not-active</span>
                    </label>
                    <label htmlFor="only-me" className="flex justify-baseline items-center ml-3 gap-2">
                        <input
                            type="radio"
                            id="only-me"
                            className="w-4.5 h-4.5"
                            name="profile-visibility"
                            checked={settings.active_status == 'Dont show'}
                            onChange={() => {
                                setShowSave(true);
                                setSettings(prev => ({ ...prev, active_status: "Dont show" }))
                            }} />
                        <span>Don't show</span>
                    </label>
                </div>

                <div className="flex flex-col gap-2">
                    <h5 className="text-md font-serif font-bold">Account ID</h5>
                    <p className="font-serif flex justify-between items-start mx-3">
                        <span className="text-gray-600">
                            {props.user?.id ?? "xxxx-xxxx-xxxx-xxxx"}
                        </span>
                    </p>
                </div>

                <div className="flex flex-col gap-2">
                    <h5 className="text-md font-serif font-bold">Account Type</h5>
                    <span>{props.user?.role == "buyer" ? "Regular user" : "Agent user"}</span>
                </div>
                <div className="flex flex-col gap-2">
                    <h5 className="text-md font-serif font-bold">Created At</h5>
                    <span>{formatDate}</span>
                </div>
            </div>
        </>
    )
}

export default Account;