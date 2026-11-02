'use client'

import { api } from "@/lib/api";
import { LoginHistoryType } from "@/types/LoginHistoryType";
import { X } from "lucide-react";
import { Dispatch, SetStateAction, useEffect, useState } from "react";

export type Props = {
    showLoginHistory: boolean,
    setShowLoginHistory: Dispatch<SetStateAction<boolean>>
}

function LoginHistory(props: Props) {
    const [loginHistory, setLoginHistory] = useState<LoginHistoryType[]>([]);

    function closeLoginHistory () {
        props.setShowLoginHistory(false);
    }

    async function saveLoginHistory() {
        try {
            const res = (await api.get("/api/user-settings/update-history"));
        } catch (error) {
            console.log(error);
        }
    }

    async function getLoginHistory (): Promise<LoginHistoryType[] | undefined> {
        try {
            const res = (await api.get("/api/user-settings/get-history")).data.data;
            return {...res} as LoginHistoryType[];
        } catch (err) {
            throw err
        }
    }

    useEffect(() => {
        getLoginHistory()
            .then((r) => {
                if(r) setLoginHistory([...r]);
            });
    }, [])

    return (
        <div className={`${props.showLoginHistory ? "opacity-100 " : "opacity-0 hidden"} bg-semi-transparent absolute z-5 top-0 left-0 w-full h-full flex justify-center items-center`}>
            <label htmlFor="close-button-login-history" className="absolute bg-semi-transparent w-full h-full" />
            <div className="relative w-fit h-fit">
                {/* <div className={`absolute z-1 bg-semi-transparent w-full h-full ${(isPassConfirming || isPasswordUpdating) || !showElements ? "block" : "hidden"}`} >
                    <div className="h-1 absolute top-0 z-1 rounded-md bg-accent-600 transition-all" style={{ width: loadingBar + "%" }} />
                </div> */}
                <div className="w-100 h-fit flex flex-col gap-2 px-5 py-5 bg-white rounded-md shadow-sm">
                    <div className="w-full h-fit flex justify-between items-center">
                        <h2 className="font-bold text-xl">
                            Login History
                        </h2>
                        <button
                            className="w-7.5 h-7.5 flex justify-center items-center cursor-pointer transition rounded-md hover:opacity-70 hover:bg-gray-200 active:opacity-100 active:bg-gray-400"
                            id="close-button-login-history"
                            onClick={closeLoginHistory}>
                            <X size={20} />
                        </button>
                    </div>
                    <div className="flex flex-col gap-2 mx-px my-2 bg-gray-200 min-h-10 max-h-40 overflow-y-auto rounded-md">
                        {loginHistory.map(ls => {
                            return <div className="flex justify-between gap-2 px-2 py-2 font-serif font-semibold">
                                
                            </div>
                        })}
                    </div>
                    <button className="btn justify-center w-full h-fit bg-accent-400 text-white" onClick={saveLoginHistory}>
                        Save
                    </button>
                </div>
            </div>
        </div >
    )
}

export default LoginHistory