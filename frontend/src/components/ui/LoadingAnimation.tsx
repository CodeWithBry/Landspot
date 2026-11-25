"use client"
import { useEffect, useState } from 'react'

type Props = { condition: boolean }

function LoadingAnimation({ condition }: Props) {
    const [showElements, setShowElements] = useState(false);
    const [loadingBar, setLoadingBar] = useState<number>(0);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        let timeout: NodeJS.Timeout;
        if (condition) {
            setShowElements(false);
            setLoadingBar(0);

            interval = setInterval(() => {
                setLoadingBar(prev => {
                    if (prev >= 95) {
                        return 95;
                    }

                    return prev + 0.5;
                });
            }, 50);
        } else {
            setLoadingBar(100);
            timeout = setTimeout(() => {
                setShowElements(true);
                setLoadingBar(0);
            }, 800);
        }

        return () => {
            if (interval) {
                clearInterval(interval);
            }

            if (timeout) {
                clearTimeout(timeout);
            }
        };
    }, [condition]);

    return (
        <div className={`absolute z-1 top-0 left-0 bg-semi-transparent w-full h-full ${(condition) || !showElements ? "block" : "hidden"}`} >
            <div className="h-1 absolute top-0 z-1 rounded-md bg-accent-600 transition-all" style={{ width: loadingBar + "%" }} />
        </div>
    )
}

export default LoadingAnimation