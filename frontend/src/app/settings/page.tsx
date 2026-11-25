'use client'
import DropDown from "@/components/drop-down/DropDown";
import { navContext } from "@/context/NavigationProvider";
import { useAuth } from "@/hooks/useAuth";
import { useUserSettings } from "@/hooks/useUserSettings";
import { Actions } from "@/types/DropDownType";
import { NavigationContextType } from "@/types/NavigationContextType";
import { UserSettingsType } from "@/types/UserSettingsType";
import { ChevronDown, ChevronUp, LockKeyhole, LogOutIcon, Menu, ShieldCheck, Trash, UserRound, X } from "lucide-react";
import { MouseEvent, useContext, useEffect, useRef, useState } from "react";
import ChangePassword from "./ChangePassword";
import Privacy from "./Privacy";
import Security from "./Security";
import Account from "./Account";
import LoginHistory from "./LoginHistory";
import { api } from "@/lib/api";
import Confirmation from "@/components/confirmation/Confirmation";
import { useRouter, useSearchParams } from "next/navigation";
import LoadingAnimation from "@/components/ui/LoadingAnimation";
import VerifyPassword from "./VerifyPassword";
import ContentLoading from "./ContentLoading";

type SettingsAction = Omit<Actions, "actionName"> & {
    actionName: "Privacy" | "Security" | "Account";
};

export default function Settings() {
    const { showMenu, setShowMenu, setNotifs } = useContext(navContext) as NavigationContextType;
    const { user, logout, sendOTPToMail } = useAuth();
    const userSettings = useUserSettings();
    const router = useRouter();
    const menuRef = useRef<HTMLDivElement | null>(null);
    const path = useSearchParams();
    const googleLinkPending = path.get("googleLink");
    const error = path.get("error");
    const tab = path.get("tab") as "Privacy" | "Security" | "Account" | null;
    const [showActions, setShowActions] = useState<boolean>(false);
    const [showSave, setShowSave] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [showLoginHistory, setShowLoginHistory] = useState(false);
    const [showConfirm, setShowConfirm] = useState<boolean>(false);
    const [isConfirming, setIsConfirming] = useState<boolean>(false);
    const [isChangingPassword, setIsChangingPassword] = useState<boolean>(false);
    const [showVerifyPass, setShowVerifyPass] = useState(false);
    const [isPassVerified, setIsPassVerified] = useState(false);
    const [forDeleteAcc, setForDeleteAcc] = useState(false);
    const [settingTab, setSettingTab] = useState<"Privacy" | "Security" | "Account">("Privacy");
    const [settings, setSettings] = useState<UserSettingsType>({
        setting_id: "",
        user_id: "",
        profile_visibility: "public",
        show_email: true,
        show_phone_number: true,
        show_favorites: true,
        allow_following: true,
        active_status: "Active",
    });
    const style = `rounded-md shadow-md absolute top-full right-0 bg-white z-1 ${showActions ? 'block' : 'hidden'}`
    const actions: SettingsAction[] | { actionName: "Privacy" | "Security" | "Account" } = [
        {
            elementType: "btn",
            htmlFor: undefined,
            Icon: <ShieldCheck size={17} />,
            actionName: "Privacy",
            actionPerformed: () => {
                setSettingTab("Privacy");
                setShowActions(false);
            }
        },
        {
            elementType: "btn",
            htmlFor: undefined,
            Icon: <LockKeyhole size={17} />,
            actionName: "Security",
            actionPerformed: () => {
                setSettingTab("Security");
                setShowActions(false);
            }
        },
        {
            elementType: "btn",
            htmlFor: undefined,
            Icon: <UserRound size={17} />,
            actionName: "Account",
            actionPerformed: () => {
                setSettingTab("Account");
                setShowActions(false);
            }
        }
    ]
    const props = {
        userSettings,
        settings,
        setSettings,
        forDeleteAcc,
        showVerifyPass,
        setShowVerifyPass,
        isPassVerified,
        setIsPassVerified,
        setIsChangingPassword,
        setShowSave,

        // functions
        closeDialogBox
    }
    const confirmationProps = {
        showConfirm,
        setShowConfirm,
        fn: forDeleteAcc ? handleShowVerify : proceedToLogOut,
        icon: forDeleteAcc ? <Trash size={50} className="text-red-500" /> : <LogOutIcon size={50} className="text-orange-500" />,
        confirmationDescription: forDeleteAcc ? "Are you sure you want to delete your account?" : "Are you sure you want to log out of your account?",
        confirmationTitle: forDeleteAcc ? "Delete Account" : "Log Out",
        confirmationButton: forDeleteAcc ? "Delete account" : "Log Out",
        color_theme: forDeleteAcc ? "red" : "orange",
    }

    function handleShowMenu(e: MouseEvent<HTMLButtonElement>) {
        if (menuRef.current && menuRef.current.contains(e.target as Node)) return;
        setShowActions(prev => !prev);
    };

    function handleShowVerify() {
        setShowVerifyPass(prev => !prev);
        setShowConfirm(false);
    }

    function closeDialogBox() {
        setShowVerifyPass(false);
        setIsPassVerified(false);
        setIsChangingPassword(false);
        setForDeleteAcc(false);
    }

    async function saveChanges() {
        try {
            const args = {
                setting_id: settings.setting_id,
                user_id: settings.user_id,
                profile_visibility: settings.profile_visibility,
                show_email: settings.show_email,
                show_phone_number: settings.show_phone_number,
                show_favorites: settings.show_favorites,
                allow_following: settings.allow_following,
                active_status: settings.active_status
            }
            const res = (await api.put("/api/user-settings/update-user-settings", {
                ...args
            })).data.data;
            if (res.message) {
                setNotifs(prev => [...prev, { notifMessage: "Changes saved successfully!", id: crypto.randomUUID(), isError: false }]);
                setShowSave(false);
            }
        } catch (error) {
            console.log(error);
            setNotifs(prev => [...prev, { notifMessage: "Changes unsaved!", id: crypto.randomUUID(), isError: true }]);
        }
    }

    async function proceedToLogOut() {
        setIsConfirming(true);
        try {
            await logout(false);
        } catch (error) {
            console.log(error)
        } finally {
            setTimeout(() => {
                setIsConfirming(false);
                router.push('/login');
            }, 600);
        }
    }

    useEffect(() => {
        userSettings.getUserSettings()
            .then(res => {
                if (res) setSettings({ ...res })
            })
            .catch(e => console.log(e))
            .finally(() => {
                setIsLoading(false);
            })
    }, [])

    useEffect(() => {
        if (googleLinkPending) {
            const email = path.get("googleMail") as string;
            setIsConfirming(true);
            sendOTPToMail(email).then((res: boolean | Error | undefined) => {
                setIsConfirming(false);
                if(typeof res == "boolean" && res == true) {
                    window.location.href = `${process.env.NEXT_PUBLIC_FRONTEND_URL}otp?purpose=${googleLinkPending}`
                }
            })
        }
    }, [googleLinkPending]);

    useEffect(() => { 
        if (tab) setSettingTab(tab);
        if(error) setNotifs(prev => [...prev, { notifMessage: error, id: crypto.randomUUID(), isError: true }])
    }, [tab, error])

    useEffect(() => {
        if (menuRef.current) {
            function profileClickOutside(event: globalThis.MouseEvent) {
                if (menuRef.current && (!menuRef.current.contains(event.target as Node))) {
                    setShowActions(false);
                }
            }

            document.addEventListener("mouseup", profileClickOutside);
            return () => {
                document.removeEventListener("mouseup", profileClickOutside);
            }
        }
    }, [menuRef.current]);

    return (<>
        <LoadingAnimation condition={isConfirming} />
        <section className="w-full h-full relative flex justify-center overflow-x-hidden overflow-y-scroll z-0">
            <VerifyPassword {...props} />
            <ChangePassword {...props} isChangingPassword={isChangingPassword} />
            <LoginHistory showLoginHistory={showLoginHistory} setShowLoginHistory={setShowLoginHistory} />
            <Confirmation {...confirmationProps} />

            <div
                className="min-w-70 max-w-300 w-full h-full flex flex-col mx-5 mt-5 ">
                <header className="flex w-full justify-between">
                    <h2 className="text-black font-serif sm:text-2xl text-lg font-bold flex gap-2 place-items-center sticky top-0 z-1 bg-white py-2">
                        <button
                            onClick={() => setShowMenu(prev => !prev)}
                            className='sm:p-3 p-1 rounded-full transition cursor-pointer hover:bg-accent-400 hover:text-white'>
                            {
                                !showMenu ? <Menu size={18} /> : <X size={18} />
                            }
                        </button>
                        <span>Settings</span>
                    </h2>

                    <div className="ml-auto relative h-fit sm:hidden">
                        <button
                            className="w-fit h-fit gap-2 px-2 py-2 mx-2 flex items-center text-sm font-bold cursor-pointer "
                            onClick={(e) => handleShowMenu(e)}>
                            {settingTab}
                            {!showActions ? <ChevronDown /> : <ChevronUp />}
                        </button>

                        <DropDown menuRef={menuRef} actions={actions} menuPosition={{ x: 0, y: 0 }} isMenuVisible={showActions} className={style} />
                    </div>
                </header>

                <div className="flex gap-4 w-full px py-3">
                    {/* Tabs */}
                    <div className="flex-col min-w-40 h-fit shadow-sm px py overflow-hidden rounded-md sm:flex hidden">
                        <h5 className="font-serif font-bold px-2 py-2 border-b-2 border-b-gray-400 text-gray-400 text-xs">Menu</h5>
                        {actions.map((tab, idx) => {
                            return <label htmlFor={"setting-tab" + idx} key={"setting-tab" + idx} className={`font-serif ${tab.actionName == settingTab ? "text-gray-900 bg-gray-200 font-bold" : "text-gray-500"} px-2 py-2 text-md cursor-pointer`}>
                                <input className="hidden" type="radio" name="setting-tab" id={"setting-tab" + idx} onChange={(e) => e.target.checked && setSettingTab(tab.actionName)} />
                                <span>
                                    {tab.actionName}
                                </span>
                            </label>
                        })}
                    </div>
                    {/* Setting Content */}
                    <div className="w-full flex flex-col mx-2">
                        {
                            isLoading ? <ContentLoading /> :
                                settingTab == "Privacy" ?
                                    <Privacy {...props} /> :
                                    settingTab == "Security" ?
                                        <Security {...props} showLoginHistory={showLoginHistory} setShowLoginHistory={setShowLoginHistory} setShowConfirm={setShowConfirm} setIsChangingPassword={setIsChangingPassword} setForDeleteAcc={setForDeleteAcc} /> :
                                        <Account {...props} user={user ?? null} />
                        }

                        {
                            showSave &&
                            <button
                                className="btn ml-auto mt-3 px-2 py-2 bg-accent-400 hover:bg-accent-600 text-white"
                                onClick={saveChanges}>
                                Save Changes
                            </button>
                        }
                    </div>
                </div>
            </div>
        </section>
    </>);
}
