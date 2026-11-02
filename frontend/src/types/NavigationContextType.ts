import { Dispatch, SetStateAction } from "react"

export type Notification = {
    isError: boolean,
    notifMessage: string,
    id: string,
    link?: string
}

export type NavigationContextType = {
    showMenu: boolean,
    setShowMenu: Dispatch<SetStateAction<boolean>>,
    unseenMailsLength: number,
    setUnseenMailsLength: Dispatch<SetStateAction<number>>,
    path: string,
    notifs: Notification[],
    setNotifs: Dispatch<SetStateAction<Notification[]>>
}