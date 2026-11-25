import LoadingAnimation from "@/components/ui/LoadingAnimation";
import { navContext } from "@/context/NavigationProvider";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { NavigationContextType } from "@/types/NavigationContextType";
import { X } from "lucide-react";
import { Dispatch, SetStateAction, useContext, useEffect, useState } from "react";

type ChangePasswordProps = {
    isPassVerified: boolean,
    isChangingPassword: boolean,
    closeDialogBox: () => void;
}
function ChangePassword(props: ChangePasswordProps) {
    const { user } = useAuth();
    const { setNotifs } = useContext(navContext) as NavigationContextType;
    const [isPasswordUpdating, setIsPasswordUpdating] = useState<boolean>(false);
    const [newPass, setNewPass] = useState<string>("");
    const [confirmPass, setConfirmPass] = useState<string>("");

    async function updatePassword() {
        if (!user?.email) return;
        const isPasswordMatched = confirmPass == newPass;
        setIsPasswordUpdating(true);
        if (isPasswordMatched) {
            try {
                const res = (await api.put('/api/user-settings/change-password', { email: user?.email, password: newPass })).data.data;
                if (res.message) {
                    setNotifs(prev => [...prev, { notifMessage: res.message, id: crypto.randomUUID(), isError: false }]);
                    props.closeDialogBox();
                }
            } catch (error) {
                setNotifs(prev => [...prev, { notifMessage: "Password didn't match!", id: crypto.randomUUID(), isError: true }]);
            } finally {
                setIsPasswordUpdating(false);
            }
        }
    }

    return <>
        <div className={`${props.isPassVerified && props.isChangingPassword ? "opacity-100 " : "opacity-0 hidden"} bg-semi-transparent absolute z-5 top-0 left-0 w-full h-full flex justify-center items-center`}>
            <label htmlFor="close-button" className="absolute bg-semi-transparent w-full h-full" />
            <div className="relative w-fit h-fit">
                <LoadingAnimation condition={isPasswordUpdating}/>
                <div className="w-100 h-fit flex flex-col gap-2 px-5 py-5 bg-white rounded-md shadow-sm">
                    <div className="w-full h-fit flex justify-between items-center">
                        <h2 className="font-bold text-xl">
                            Create new password
                        </h2>
                        <button
                            className="w-7.5 h-7.5 flex justify-center items-center cursor-pointer transition rounded-md hover:opacity-70 hover:bg-gray-200 active:opacity-100 active:bg-gray-400"
                            id="close-button"
                            onClick={props.closeDialogBox}>
                            <X size={20} />
                        </button>
                    </div>
                    <div className="flex flex-col gap-2">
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
                                onKeyDown={(e) => { if (e.key == "Enter") updatePassword() }} />
                            <span className="text-sm text-red-600" id="password-check"></span>
                        </div>
                    </div>
                    <button className="btn justify-center w-full h-fit bg-accent-400 text-white" onClick={updatePassword}>
                        Change Password
                    </button>
                </div>
            </div>
        </div >
    </>
}

export default ChangePassword;