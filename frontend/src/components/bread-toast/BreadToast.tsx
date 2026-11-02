'use client';
import { Notification } from '@/types/NavigationContextType';
import { Check, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Dispatch, SetStateAction, useEffect, useRef, useState } from 'react'

type Props = {
    notif: Notification,
    setNotif: Dispatch<SetStateAction<Notification[]>>
}

function BreadToast({ notif, setNotif }: Props) {
    const nav = useRouter();
    const [unshowNotif, setUnshowNotif] = useState(false);
    const [loadingBar, setLoadingBar] = useState<number>(0);
    const [dragX, setDragX] = useState(0);

    const startX = useRef<number | null>(null);

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        e.currentTarget.style.cursor = "grabbing"
        startX.current = e.clientX;
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (startX.current === null) return;

        const distance = e.clientX - startX.current;
        if (distance > -80) setDragX(distance);
    };

    const handlePointerUp = () => {
        const dismissDistance = 50;

        if (Math.abs(dragX) < dismissDistance) {
            setDragX(0);
        }

        startX.current = null;
    };

    useEffect(() => {
        let interval: NodeJS.Timeout;
        let timeout: NodeJS.Timeout;
        if (dragX >= 100 && dragX <= 500) {
            interval = setInterval(() => {
                setDragX(prev => prev + 100)
            }, 100);


        } else if(dragX >= 100) {
            timeout = setTimeout(() => {
                setNotif(prev => {
                    const result = prev.filter((n) => n.id != notif.id);
                    return result;
                });
            }, 100);
        }

        return () => {
            clearInterval(interval);
            clearTimeout(timeout);
        }
    }, [dragX])

    useEffect(() => {
        let interval: NodeJS.Timeout;
        let timeout: NodeJS.Timeout;
        let counter = 0;
        setLoadingBar(0);

        interval = setInterval(() => {
            if (counter == 100) {
                setUnshowNotif(true);
                timeout = setTimeout(() => {
                    setNotif(prev => {
                        const result = prev.filter((n) => n.id != notif.id);
                        return result;
                    });
                }, 200);
                return;
            };
            counter += 2;
            setLoadingBar(counter);
        }, 50);


        return () => {
            clearInterval(interval);
            clearTimeout(timeout);
        };
    }, []);

    return (
        <div className={`w-75 h-fit px-2 py-2 flex items-center gap-2 bg-white rounded-md mr-2 border-px relative
                ${notif.isError
                ? 'border-red-500 text-red-500'
                : 'border-green-500 text-green-500'}
                shadow-sm font-serif font-bold
                ${unshowNotif ? 'animate-slide-hide' : ''}
                ${notif.link ? 'cursor-pointer' : 'cursor-default'}
                select-none touch-none`}
            style={{
                transform: `translateX(${dragX}px)`,
                transition: startX.current === null
                    ? 'transform 0.2s ease'
                    : 'none'
            }}

            onClick={() => {
                if (notif?.link) {
                    nav.push(notif?.link);
                    setNotif([]);
                }
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}>
            <span className='text-xl'>{notif.isError ? <X /> : <Check />}</span>
            <p>{notif.notifMessage}</p>
            <div className={`h-1 absolute top-0 left-0 z-1 rounded-xl transition-all ${notif.isError ? "bg-red-500" : "bg-green-500"}`} style={{ width: loadingBar + "%" }} />
        </div>
    )
}

export default BreadToast