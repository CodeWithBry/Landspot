'use client'
import BreadToast from "@/components/bread-toast/BreadToast";
import { NavigationContextType, Notification } from "@/types/NavigationContextType";
import { usePathname } from "next/navigation";
import { createContext, ReactNode, useEffect, useState } from "react";

export const navContext = createContext<NavigationContextType | null>(null);
export function NavigationProvider({ children }: { children: ReactNode }) {
    const path = usePathname();
    const [showMenu, setShowMenu] = useState<boolean>(false);
    const [unseenMailsLength, setUnseenMailsLength] = useState<number>(0);
    const [notifs, setNotifs] = useState<Notification[]>([]);

    return <navContext.Provider value={{ showMenu, setShowMenu, unseenMailsLength, setUnseenMailsLength, path, notifs, setNotifs }}>

        <div className="flex flex-col w-fit h-fit absolute z-5 top-5 right-0 gap-2">
            {notifs.map((n) => {
                return <BreadToast notif={n} setNotif={setNotifs} key={n.id} />
            })}
        </div>
        {children}
    </navContext.Provider>
}
