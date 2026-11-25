import LoadingAnimation from "@/components/ui/LoadingAnimation";
import { navContext } from "@/context/NavigationProvider";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { NavigationContextType } from "@/types/NavigationContextType";
import { X } from "lucide-react";
import { Dispatch, SetStateAction, useContext, useEffect, useState } from "react";

export type VerifyPasswordProps = {
    showVerifyPass: boolean,
    forDeleteAcc: boolean;
    setShowVerifyPass: Dispatch<SetStateAction<boolean>>,
    setIsChangingPassword: Dispatch<SetStateAction<boolean>>,
    setIsPassVerified: Dispatch<SetStateAction<boolean>>,
    closeDialogBox: () => void;
}

export default function VerifyPassword(props: VerifyPasswordProps) {
    const { setNotifs } = useContext(navContext) as NavigationContextType;
    const { user, logout } = useAuth();
    const [isPassConfirming, setIsPassConfirming] = useState(false);
    const [pass, setPass] = useState<string>("");

    async function checkPassword() {
        if (!user?.id || !pass) return;
        setIsPassConfirming(true);
        try {
            (await api.post("/api/user-settings/check-password", { email: user.email, password: pass })).data.data as boolean;
            setTimeout(() => {
                props.setIsPassVerified(true);
            }, 500);
            if (props.forDeleteAcc) {
                logout(true);
                (await api.delete("/api/user-settings/delete-account"));
            }
        } catch (error) {
            const passCheck = document.getElementById('password-check')!;
            passCheck.innerText = "Password Incorrect!";
            setNotifs(prev => [...prev, { notifMessage: "Password didn't match!", id: crypto.randomUUID(), isError: true }]);
        } finally {
            setIsPassConfirming(false);
        }
    }

    return <>
        <div className={`${props.showVerifyPass ? "opacity-100 " : "opacity-0 hidden"} bg-semi-transparent absolute z-5 top-0 left-0 w-full h-full flex justify-center items-center`}>
            <label htmlFor="close-button" className="absolute bg-semi-transparent w-full h-full" />
            <div className="relative w-fit h-fit">
                <LoadingAnimation condition={isPassConfirming} />
                <div className="w-100 h-fit flex flex-col gap-2 px-5 py-5 bg-white rounded-md shadow-sm">
                    <div className="w-full h-fit flex justify-between items-center">
                        <h2 className="font-bold text-xl">
                            Verify Password
                        </h2>
                        <button
                            className="w-7.5 h-7.5 flex justify-center items-center cursor-pointer transition rounded-md hover:opacity-70 hover:bg-gray-200 active:opacity-100 active:bg-gray-400"
                            id="close-button"
                            onClick={props.closeDialogBox}>
                            <X size={20} />
                        </button>
                    </div>
                    <div className="flex flex-col gap-2">
                        <span className="text-nowrap">Enter Password: </span>
                        <input type="text" className="w-full h-fit px-2 py-1 border-2 border-gray-500 rounded-md"
                            onChange={(e) => {
                                setPass(e.currentTarget.value);
                                const passCheck = document.getElementById('password-check')!;
                                passCheck.innerText = "";
                            }}
                            onKeyDown={(e) => { if (e.key == "Enter") checkPassword() }} />
                        <span className="text-sm text-red-600" id="password-check"></span>
                    </div>
                    <button className={`btn justify-center w-full h-fit ${props.forDeleteAcc ? "bg-red-600" : "bg-accent-400"} text-white`} onClick={checkPassword}>
                        {props.forDeleteAcc ? "Verify and Delete Account" : "Verify Password"}
                    </button>
                </div>
            </div>
        </div >
    </>
}