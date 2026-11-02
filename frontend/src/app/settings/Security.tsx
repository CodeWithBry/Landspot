import { UserSettingsType } from "@/types/UserSettingsType";
import { Dispatch, SetStateAction } from "react";

type SecurityProps = {
    settings: UserSettingsType,
    setSettings: Dispatch<SetStateAction<UserSettingsType>>,
    setIsChangingPassword: Dispatch<SetStateAction<boolean>>,
    showLoginHistory: boolean,
    setShowLoginHistory: Dispatch<SetStateAction<boolean>>,
    setShowConfirm: Dispatch<SetStateAction<boolean>>
}


function Security(props: SecurityProps) {
    const {setIsChangingPassword, setShowConfirm, setShowLoginHistory} = props;

    return (
        <>
            <div className="flex flex-col gap-4 w-full shadow-sm rounded-md px-4 py-4">
                <h2 className="font-serif font-bold sm:text-2xl text-xl leading-7">Security</h2>

                <div className="flex flex-col gap-2">
                    <h5 className="text-md font-serif font-bold">Password</h5>
                    <p className="font-serif flex justify-between items-start mx-3">
                        <span className="text-gray-600">
                            Change your Lanspot account password.
                        </span>
                        <button className="btn bg-accent-400 text-white hover:bg-accent-600" onClick={() => setIsChangingPassword(prev => !prev)}>Change Password</button>
                    </p>
                </div>
                <div className="flex flex-col gap-2">
                    <h5 className="text-md font-serif font-bold">Login Activity</h5>
                    <p className="font-serif flex justify-between items-start mx-3">
                        <span className="text-gray-600">
                            View recent account login activity.
                        </span>
                        <button className="btn bg-accent-400 text-white hover:bg-accent-600" onClick={() => setShowLoginHistory(prev => !prev)}>View Acivity</button>
                    </p>
                </div>
                <div className="flex flex-col gap-2">
                    <h5 className="text-md font-serif font-bold text-orange-800">Sign Out</h5>
                    <p className="font-serif flex justify-between items-start mx-3">
                        <span className="text-orange-600">
                            Sign out from this device.
                        </span>
                        <button className="btn bg-orange-400 text-white hover:bg-orange-600" onClick={() => setShowConfirm(prev => !prev)}>Log out</button>
                    </p>
                </div>
                <div className="flex flex-col gap-2">
                    <h5 className="text-md font-serif font-bold text-red-800">Delete Account</h5>
                    <p className="font-serif flex justify-between items-start mx-3">
                        <span className="text-red-600">
                            Permanently delete your Landspot account and associated data.
                        </span>
                        <button className="btn bg-red-600 text-white hover:bg-red-800">Delete Account</button>
                    </p>
                </div>
            </div>
        </>
    )
}

export default Security;