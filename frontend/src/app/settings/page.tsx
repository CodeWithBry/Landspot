'use client'
import DropDown from "@/components/drop-down/DropDown";
import { navContext } from "@/context/NavigationProvider";
import { useAuth } from "@/hooks/useAuth";
import { useUserSettings } from "@/hooks/useUserSettings";
import { Actions } from "@/types/DropDownType";
import { NavigationContextType } from "@/types/NavigationContextType";
import { UserSettingsType } from "@/types/UserSettingsType";
import { ChevronDown, ChevronUp, Delete, LockKeyhole, LogOutIcon, Menu, ShieldCheck, UserRound, X } from "lucide-react";
import { MouseEvent, useContext, useEffect, useRef, useState } from "react";
import ChangePassword from "./ChangePassword";
import Privacy from "./Privacy";
import Security from "./Security";
import Account from "./Account";
import BreadToast from "@/components/bread-toast/BreadToast";
import LoginHistory from "./LoginHistory";
import { api } from "@/lib/api";
import Confirmation from "@/components/confirmation/Confirmation";
import { useRouter } from "next/navigation";
import LoadingAnimation from "@/components/ui/LoadingAnimation";

type SettingsAction = Omit<Actions, "actionName"> & {
    actionName: "Privacy" | "Security" | "Account";
};

function ContentLoading() {
    return <>
        <div className="flex flex-col gap-4 w-full shadow-sm rounded-md px-4 py-4 loading-component">
            <h2 className="font-serif font-bold sm:text-2xl text-xl loading-component w-1/2 rounded-md h-7 shadow-sm"></h2>

            <div className="flex flex-col gap-6">
                <h5 className="text-md font-serif font-bold loading-component w-1/2 rounded-md h-5 shadow-sm"></h5>
                <label htmlFor="everyone" className="flex justify-baseline items-center ml-3 gap-2">
                    <div className="w-3 h-3 loading-component shadow-sm"></div>
                    <span className="loading-component w-full h-4 shadow-sm"></span>
                </label>
                <label htmlFor="followers" className="flex justify-baseline items-center ml-3 gap-2">
                    <div className="w-3 h-3 loading-component shadow-sm"></div>
                    <span className="loading-component w-full h-4 shadow-sm"></span>
                </label>
                <label htmlFor="only-me" className="flex justify-baseline items-center ml-3 gap-2">
                    <div className="w-3 h-3 loading-component shadow-sm"></div>
                    <span className="loading-component w-full h-4 shadow-sm"></span>
                    <span></span>
                </label>
            </div>

            <div className="flex flex-col gap-6">
                <h5 className="text-md font-serif font-bold loading-component w-1/2 rounded-md h-5 shadow-sm"></h5>
                <label htmlFor="email-addess" className="flex justify-baseline items-center ml-3 gap-2">
                    <div className="w-3 h-3 loading-component shadow-sm"></div>
                    <span className="loading-component w-full h-4 shadow-sm"></span>
                </label>
                <label htmlFor="phone-number" className="flex justify-baseline items-center ml-3 gap-2">
                    <div className="w-3 h-3 loading-component shadow-sm"></div>
                    <span className="loading-component w-full h-4 shadow-sm"></span>
                </label>
            </div>

            <div className="flex flex-col gap-6">
                <h5 className="text-md font-serif font-bold loading-component w-1/2 rounded-md h-5 shadow-sm"></h5>
                <label htmlFor="online-status" className="flex justify-baseline items-center ml-3 gap-2">
                    <div className="w-3 h-3 loading-component shadow-sm"></div>
                    <span className="loading-component w-full h-4 shadow-sm"></span>
                </label>
                <label htmlFor="user-follow" className="flex justify-baseline items-center ml-3 gap-2">
                    <div className="w-3 h-3 loading-component shadow-sm"></div>
                    <span className="loading-component w-full h-4 shadow-sm"></span>
                </label>
            </div>
        </div>
    </>
}

export default function Settings() {
    const { showMenu, setShowMenu, notifs, setNotifs } = useContext(navContext) as NavigationContextType;
    const { user, logout } = useAuth();
    const userSettings = useUserSettings();
    const router = useRouter();
    const menuRef = useRef<HTMLDivElement | null>(null);
    const [showActions, setShowActions] = useState<boolean>(false);
    const [showSave, setShowSave] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [showLoginHistory, setShowLoginHistory] = useState(false);
    const [showConfirm, setShowConfirm] = useState<boolean>(false);
    const [isConfirming, setIsConfirming] = useState<boolean>(false);
    const [showElements, setShowElements] = useState(false);
    const [loadingBar, setLoadingBar] = useState<number>(0);
    const [settingTab, setSettingTab] = useState<"Privacy" | "Security" | "Account">("Privacy");
    const [settings, setSettings] = useState<UserSettingsType>({
        setting_id: "",
        user_id: "",
        profile_visibility: "public",
        show_email: true,
        show_phone_number: true,
        show_favorites: true,
        allow_following: true,
        active_status: "Active"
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
        setIsChangingPassword,
        setSettings,
        setShowSave,
        isLoading
    }

    function handleShowMenu(e: MouseEvent<HTMLButtonElement>) {
        if (menuRef.current && menuRef.current.contains(e.target as Node)) return;
        setShowActions(prev => !prev);
    };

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
        <LoadingAnimation condition={isConfirming}/>
        <section className="w-full h-full relative flex justify-center overflow-x-hidden overflow-y-scroll z-0">
            <ChangePassword isChangingPassword={isChangingPassword} setIsChangingPassword={setIsChangingPassword} user={user} />
            <LoginHistory showLoginHistory={showLoginHistory} setShowLoginHistory={setShowLoginHistory} />
            <Confirmation showConfirm={showConfirm} setShowConfirm={setShowConfirm} fn={proceedToLogOut} confirmationButton="Log out" confirmationDescription="Are you sure you want to log out of your account?" confirmationTitle="Confirm Logout" color_theme="orange" icon={<LogOutIcon size={50} className="text-orange-500" />}/>
            <div className="flex flex-col w-fit h-fit absolute z-5 top-5 right-0 gap-2">
                {notifs.map((n) => {
                    return <BreadToast notif={n} setNotif={setNotifs} key={n.id} />
                })}
            </div>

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
                            return <label htmlFor={"setting-tab" + idx} className={`font-serif ${tab.actionName == settingTab ? "text-gray-900 bg-gray-200 font-bold" : "text-gray-500"} px-2 py-2 text-md cursor-pointer`}>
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
                                        <Security {...props} showLoginHistory={showLoginHistory} setShowLoginHistory={setShowLoginHistory} setShowConfirm={setShowConfirm} /> :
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
