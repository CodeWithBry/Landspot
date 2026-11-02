import { navContext } from "@/context/NavigationProvider";
import { api } from "@/lib/api";
import { User } from "@/types/AuthContextType";
import { NavigationContextType } from "@/types/NavigationContextType";
import { X } from "lucide-react";
import { Dispatch, SetStateAction, useContext, useEffect, useState } from "react";

type ChangePasswordProps = {
    isChangingPassword: boolean,
    setIsChangingPassword: Dispatch<SetStateAction<boolean>>,
    user: User | null;
}
function ChangePassword(props: ChangePasswordProps) {
    const { user, setIsChangingPassword, isChangingPassword } = props;
    const { setNotifs } = useContext(navContext) as NavigationContextType;
    const [correct, setCorrect] = useState<boolean>(false);
    const [isPassConfirming, setIsPassConfirming] = useState(false);
    const [isPasswordUpdating, setIsPasswordUpdating] = useState<boolean>(false);
    const [showElements, setShowElements] = useState(false);
    const [loadingBar, setLoadingBar] = useState<number>(0);
    const [pass, setPass] = useState<string>("");
    const [newPass, setNewPass] = useState<string>("");
    const [confirmPass, setConfirmPass] = useState<string>("");

    function closeChangePassword() {
        setCorrect(false);
        setIsChangingPassword(prev => !prev);
    }

    async function checkPassword() {
        if (!user?.id || !pass) return;
        setIsPassConfirming(true);
        setShowElements(false);
        try {
            const check = (await api.post("/api/user-settings/check-password", { email: user.email, password: pass })).data.data as boolean;
            if (check) {
                setCorrect(true);
            }
        } catch (error) {
            const passCheck = document.getElementById('password-check')!;
            passCheck.innerText = "Password Incorrect!";
            setNotifs(prev => [...prev, { notifMessage: "Password didn't match!", id: crypto.randomUUID(), isError: true }]);
        } finally {
            setIsPassConfirming(false);
        }
    }

    async function updatePassword() {
        if (!user?.email) return;
        const isPasswordMatched = confirmPass == newPass;
        setIsPasswordUpdating(true);
        setShowElements(false);
        if (isPasswordMatched) {
            try {
                const res = (await api.put('/api/user-settings/change-password', { email: user?.email, password: newPass })).data.data;
                if (res.message) {
                    setNotifs(prev => [...prev, { notifMessage: res.message, id: crypto.randomUUID(), isError: false }]);
                    setIsChangingPassword(false);
                    setCorrect(false);
                }
            } catch (error) {
                setNotifs(prev => [...prev, { notifMessage: "Password didn't match!", id: crypto.randomUUID(), isError: true }]);
            } finally {
                setIsPasswordUpdating(false);
            }
        }
    }

    useEffect(() => {
        if (isChangingPassword) setLoadingBar(0);
    }, [isChangingPassword])

    useEffect(() => {
        let interval: NodeJS.Timeout;
        let timeout: NodeJS.Timeout;
        if (isPassConfirming || isPasswordUpdating) {
            // Start from 0 when a new transaction begins
            setLoadingBar(0);

            interval = setInterval(() => {
                setLoadingBar(prev => {
                    // Prevent the loading bar from reaching 100%
                    // until the transaction is actually complete
                    if (prev >= 95) {
                        return 95;
                    }

                    return prev + 0.5;
                });
            }, 50);
        } else {
            // Transaction is complete
            setLoadingBar(100);
            timeout = setTimeout(() => {
                setShowElements(prev => !prev);
                setLoadingBar(0);
            }, 500);
        }

        return () => {
            if (interval) {
                clearInterval(interval);
            }

            if (timeout) {
                clearTimeout(timeout);
            }
        };
    }, [isPassConfirming, isPasswordUpdating]);


    return <>
        <div className={`${props.isChangingPassword ? "opacity-100 " : "opacity-0 hidden"} bg-semi-transparent absolute z-5 top-0 left-0 w-full h-full flex justify-center items-center`}>
            <label htmlFor="close-button" className="absolute bg-semi-transparent w-full h-full" />
            <div className="relative w-fit h-fit">
                <div className={`absolute z-1 bg-semi-transparent w-full h-full ${(isPassConfirming || isPasswordUpdating) || !showElements ? "block" : "hidden"}`} >
                    <div className="h-1 absolute top-0 z-1 rounded-md bg-accent-600 transition-all" style={{ width: loadingBar + "%" }} />
                </div>
                <div className="w-100 h-fit flex flex-col gap-2 px-5 py-5 bg-white rounded-md shadow-sm">
                    <div className="w-full h-fit flex justify-between items-center">
                        <h2 className="font-bold text-xl">
                            {correct ? "Create new password" : "Verify Password"}
                        </h2>
                        <button
                            className="w-7.5 h-7.5 flex justify-center items-center cursor-pointer transition rounded-md hover:opacity-70 hover:bg-gray-200 active:opacity-100 active:bg-gray-400"
                            id="close-button"
                            onClick={closeChangePassword}>
                            <X size={20} />
                        </button>
                    </div>
                    <div className="flex flex-col gap-2">
                        {!correct ? <>
                            <span className="text-nowrap">Enter Password: </span>
                            <input type="text" className="w-full h-fit px-2 py-1 border-2 border-gray-500 rounded-md"
                                onChange={(e) => {
                                    setPass(e.currentTarget.value);
                                    const passCheck = document.getElementById('password-check')!;
                                    passCheck.innerText = "";
                                }}
                                onKeyDown={(e) => { if (e.key == "Enter") checkPassword() }} />
                            <span className="text-sm text-red-600" id="password-check"></span>
                        </> : <>
                            <div className="w-full flex flex-col gap-2">
                                <span className="text-nowrap">New Password: </span>
                                <input type="text" className="w-full h-fit px-2 py-1 border-2 border-gray-500 rounded-md" onChange={(e) => {
                                    setNewPass(e.target.value);
                                    const passCheck = document.getElementById('password-check')!;
                                    passCheck.innerText = "";
                                }} />
                                <span className="text-sm text-red-600" id="password-check"></span>
                            </div>
                            <div className="w-full flex flex-col gap-2">
                                <span className="text-nowrap">Confirm Password: </span>
                                <input type="text" className="w-full h-fit px-2 py-1 border-2 border-gray-500 rounded-md"
                                    onChange={(e) => {
                                        setConfirmPass(e.currentTarget.value);
                                        const passCheck = document.getElementById('password-check')!;
                                        passCheck.innerText = "";
                                    }}
                                    onKeyDown={(e) => { if (e.key == "Enter") updatePassword()}} />
                                <span className="text-sm text-red-600" id="password-check"></span>
                            </div>
                        </>}
                    </div>
                    <button className="btn justify-center w-full h-fit bg-accent-400 text-white" onClick={correct ? updatePassword : checkPassword}>
                        {correct ? "Change Password" : "Confirm Password"}
                    </button>
                </div>
            </div>
        </div >
    </>
}

export default ChangePassword;