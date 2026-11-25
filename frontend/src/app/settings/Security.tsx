import Confirmation from "@/components/confirmation/Confirmation";
import { UserSettingsType } from "@/types/UserSettingsType";
import { Link2 } from "lucide-react";
import { Dispatch, SetStateAction, useContext, useState } from "react";

type SecurityProps = {
    settings: UserSettingsType,
    setSettings: Dispatch<SetStateAction<UserSettingsType>>,
    setShowVerifyPass: Dispatch<SetStateAction<boolean>>,
    setIsChangingPassword: Dispatch<SetStateAction<boolean>>,
    showLoginHistory: boolean,
    setShowLoginHistory: Dispatch<SetStateAction<boolean>>,
    setShowConfirm: Dispatch<SetStateAction<boolean>>
    setForDeleteAcc: Dispatch<SetStateAction<boolean>>
}


function Security(props: SecurityProps) {
    const { settings, setSettings, setShowVerifyPass, setIsChangingPassword, setShowConfirm, setShowLoginHistory, setForDeleteAcc } = props;
    const [showChangeEmail, setShowChangeEmail] = useState<boolean>(false);
    const [showLinkGoogle, setShowLinkGoogle] = useState<boolean>(false);
    const linkGoogleConfirmation = {
        showConfirm: showLinkGoogle,
        setShowConfirm: setShowLinkGoogle,
        fn: () => {
            window.location.href = `${process.env.NEXT_PUBLIC_API_URL}api/auth/google/link-with-google/link`;
        },
        deny: () => { setShowLinkGoogle(false) },
        icon: <Link2 size={60} className="text-orange-400" />,
        confirmationDescription: "Do you want to link this email to your existing account?",
        confirmationTitle: "Link to Google Account",
        confirmationButton: "Yes",
        color_theme: "orange"
    }
    const changeGoogleConfirmation = {
        showConfirm: showChangeEmail,
        setShowConfirm: setShowChangeEmail,
        fn: () => {
            window.location.href = `${process.env.NEXT_PUBLIC_API_URL}api/auth/google/link-with-google/change-link`;
        },
        deny: () => { setShowChangeEmail(false) },
        icon: <Link2 size={60} className="text-orange-400" />,
        confirmationDescription: "Do you want to delete this gmail and change it with another google account?",
        confirmationTitle: "Change Google Account",
        confirmationButton: "Yes",
        color_theme: "orange"
    }

    return (
        <>
            <Confirmation {...linkGoogleConfirmation} /> {/* link google */}
            <Confirmation {...changeGoogleConfirmation}/> {/* change google */}
            <div className="flex flex-col gap-4 w-full shadow-sm rounded-md px-4 py-4">
                <h2 className="font-serif font-bold sm:text-2xl text-xl leading-7">Security</h2>

                <div className="flex flex-col gap-2">
                    <h5 className="text-md font-serif font-bold">Password</h5>
                    <p className="font-serif flex justify-between items-start mx-3">
                        <span className="text-gray-600">
                            Change your Lanspot account password.
                        </span>
                        <button className="btn bg-accent-400 text-white hover:bg-accent-600" onClick={() => {
                            setIsChangingPassword(true);
                            setShowVerifyPass(true);
                        }}>Change Password</button>
                    </p>
                </div>
                <div className="flex flex-col gap-2">
                    <h5 className="text-md font-serif font-bold">Login Activity</h5>
                    <p className="font-serif flex justify-between items-start mx-3">
                        <span className="text-gray-600">
                            View recent account login activity.
                        </span>
                        <button className="btn bg-accent-400 text-white hover:bg-accent-600" onClick={() => setShowLoginHistory(true)}>View Acivity</button>
                    </p>
                </div>
                {
                    !settings.is_already_linked ? <div className="flex flex-col gap-2">
                        <h5 className="text-md font-serif font-bold text-orange-800">Link to Google Account</h5>
                        <p className="font-serif flex justify-between items-start mx-3">
                            <span className="text-orange-600">
                                Verify existing email using google account.
                            </span>
                            <button className="btn bg-orange-400 text-white hover:bg-orange-600" onClick={() => setShowLinkGoogle(true)}>Link Account</button>
                        </p>
                    </div> : <div className="flex flex-col gap-2">
                        <h5 className="text-md font-serif font-bold text-orange-800">Change Google Account</h5>
                        <p className="font-serif flex justify-between items-start mx-3">
                            <span className="text-orange-600">
                                Change existing google account using another google account.
                            </span>
                            <button className="btn bg-orange-400 text-white hover:bg-orange-600" onClick={() => setShowChangeEmail(true)}>Change</button>
                        </p>
                    </div>
                }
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
                        <button className="btn bg-red-600 text-white hover:bg-red-800" onClick={() => {
                            setShowConfirm(true);
                            setForDeleteAcc(true);
                        }}>Delete Account</button>
                    </p>
                </div>
            </div>
        </>
    )
}

export default Security;