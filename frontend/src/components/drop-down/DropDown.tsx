'use client'
import { Actions } from '@/types/DropDownType';
import { RefObject } from 'react'

type Props = {
    menuRef: RefObject<HTMLDivElement>;
    isMenuVisible: boolean,
    menuPosition: { x: number, y: number },
    actions: Actions[],
    className?: string
}

function DropDown({
    menuRef,
    isMenuVisible,
    menuPosition,
    actions,
    className

}: Props) {
    return (
        <div
            ref={menuRef}
            className={className ?? `rounded-md shadow-md absolute bg-white z-1 ${isMenuVisible ? 'block' : 'hidden'}`}
            style={!className ? {
                left: menuPosition.x,
                top: menuPosition.y
            } : {}} >
            {
                actions.map((el) => {
                    const elClassName = "btn w-full px-2 py-2 flex items-center gap-2 hover:bg-gray-300"
                    const component = <>
                        {el.Icon}
                        {el.actionName}
                    </>

                    if(el.elementType == "btn") {
                        return <button className={elClassName} key={el.actionName} onClick={el.actionPerformed}>
                            {component}
                        </button>
                    }

                    return <label htmlFor={el.htmlFor} key={el.actionName} className={elClassName} onClick={el.actionPerformed}>
                        {component}
                    </label>
                })
            }

        </div>
    )
}

export default DropDown;