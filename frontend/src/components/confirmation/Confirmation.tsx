import { navContext } from "@/context/NavigationProvider";
import { NavigationContextType } from "@/types/NavigationContextType";
import { LogOut, X } from "lucide-react";
import { Dispatch, SetStateAction, useContext, useEffect, useState } from "react"

export type ConfirmationLog = {
    showConfirm: boolean,
    setShowConfirm: Dispatch<SetStateAction<boolean>>,
    fn: () => void;
    icon: React.ReactNode;
    confirmationDescription: string,
    confirmationTitle: string,
    confirmationButton: string,
    color_theme: string
}

function Confirmation(props: ConfirmationLog) {
    
    return (
        <div className={`${props.showConfirm ? "opacity-100 " : "opacity-0 hidden"} bg-semi-transparent absolute z-5 top-0 left-0 w-full h-full flex justify-center items-center`}>
            <label htmlFor="close-confirmation" className="absolute bg-semi-transparent w-full h-full" />
            <button className="hidden"
                id="close-confirmation"
                onClick={() => props.setShowConfirm(false)} />
            <div className="relative w-fit h-fit">
                <div className="w-100 h-fit flex flex-col gap-4 px-5 py-5 bg-white rounded-md shadow-sm">
                    <div className="flex flex-col gap-2 font-serif items-center">
                        {props.icon}
                        <h2 className={`text-xl font-bold text-center ${props.color_theme == "red" ? "text-red-500" : "text-red-500"}`}>{props.confirmationTitle}</h2>
                        <p className="text-md text-center">{props.confirmationDescription}</p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            className="w-full h-fit flex justify-center items-center py-3 cursor-pointer transition rounded-md hover:opacity-70 text-white bg-gray-400 hover:bg-gray-300 active:opacity-100 active:bg-gray-400"
                            onClick={() => props.setShowConfirm(false)}>
                            Cancel
                        </button>
                        <button
                            className={`w-full h-fit flex justify-center items-center py-3 cursor-pointer transition rounded-md text-white ${props.color_theme == "red" ? "bg-red-400" : "bg-orange-400"} hover:opacity-70 hover:${props.color_theme == "red" ? "bg-red-300" : "bg-orange-300"} active:opacity-100 active:${props.color_theme == "red" ? "bg-red-600" : "bg-orange-600"}`}
                            onClick={props.fn}>
                            {props.confirmationButton}
                        </button>
                    </div>
                </div>
            </div>
        </div >
    )
}

export default Confirmation