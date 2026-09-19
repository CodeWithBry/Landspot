export type Actions = {
    elementType: "btn" | "lbl",
    htmlFor?: string
    Icon: JSX.Element,
    actionName: string,
    actionPerformed?: () => void;
}