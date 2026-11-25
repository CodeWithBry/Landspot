'use client'
import LoadingAnimation from '@/components/ui/LoadingAnimation';
import { navContext } from '@/context/NavigationProvider';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/lib/api';
import { NavigationContextType } from '@/types/NavigationContextType';
import { useSearchParams, useRouter } from 'next/navigation';
import { ChangeEvent, useContext, useEffect, useState } from 'react'

function OTPPageConfirmation() {
    const {setNotifs} = useContext(navContext) as NavigationContextType;
    const {sendOTPToMail, confirmOTP} = useAuth();
    const router =  useRouter();
    const purpose = useSearchParams().get("purpose");
    const [isProcessing, setIsProcessing] = useState<boolean>(false);
    const [otpNumber, setOtpNumber] = useState<string>("");
    const [resendCooldown, setResendCooldown] = useState<number>(60);
    const [timer, setTimer] = useState<number>(600); // 10 minutes
    const timerWidth = (timer / 600) * 100;
    const minutes = Math.floor(timer / 60);
    const seconds = timer % 60;

    function handleOnOTPChange(e: ChangeEvent<HTMLInputElement>) {
        const value = (e.target.value);
        setOtpNumber(value.slice(0, 6));
    }

    async function resendOTP() {
        if(resendCooldown > 0) return;
        setIsProcessing(true);
        try {
            const res = await sendOTPToMail();
            if(res) {
                setResendCooldown(60);
                setTimer(600);
                setNotifs(prev => [...prev, { notifMessage: "OTP sent! Check your gmail.", id: crypto.randomUUID(), isError: false }])
            }
        } catch (error) {
            console.log(error);
            setNotifs(prev => [...prev, { notifMessage: "Can't send OTP. Please try again", id: crypto.randomUUID(), isError: true }])
        } finally {
            setIsProcessing(false);
        }
    }

    async function handleConfirmOTP() {
        setIsProcessing(true);
        try {
            if(purpose) await confirmOTP(otpNumber, purpose);
        } catch (error) {
            console.log(error);
            setNotifs(prev => [...prev, { notifMessage: "OTP Not Match!. Please try again", id: crypto.randomUUID(), isError: true }])
        } finally {
            setIsProcessing(false);
        }
    }

    async function handleCancelGoogleConfirmation () {
        try {
            const result = await api.delete("/api/auth/google/cancel-confirmation");
            if(result.data.data) {
                if(purpose == "change-link") router.push("/");
                else router.push("/login");
            } 
        } catch (error) {
            console.log(error);
        }
    }

    useEffect(() => {
        if (timer <= 0) return;

        const interval = setInterval(() => {
            setTimer(prev => Math.max(0, prev - 1));
        }, 1000);

        return () => clearInterval(interval);
    }, [timer]);

    useEffect(() => {
        if(resendCooldown <= 0) return;

        const timer = setInterval(() => setResendCooldown(prev => prev - 1), 1000);
        return () => clearInterval(timer);
    }, [resendCooldown])

    return (
        <>
            <LoadingAnimation condition={isProcessing} />
            <section className="w-full h-full flex justify-center overflow-x-hidden overflow-y-scroll z-0">
                <div
                    className={`min-w-70 max-w-200 w-full h-full flex flex-col mx-5 mt-5`}>
                    <div className='flex items-center gap-2'>
                        <img src="./icon.png" alt="landspot_logo" className='w-15 h-auto' />
                        <h1 className='font-serif font-bold text-accent-600 text-2xl '>Landspot</h1>
                    </div>
                    <div className='w-full h-fit flex flex-col mt-5 gap-5'>
                        <div className='flex flex-col justify-center gap-5'>
                            <h1 className='font-serif font-bold text-2xl text-center'>Enter OTP</h1>
                            <p className='font-serif text-md text-center'>We've sent a 6-digit OTP to your number. Do not share it publicly.</p>
                        </div>
                        <div className='w-fit h-fit flex flex-col mx-auto'>
                            <div className='w-fit flex gap-2 my-5 '>
                                <input
                                    type="number"
                                    className='absolute opacity-0 z-0'
                                    value={otpNumber ?? 0}
                                    id='otp-input'
                                    onChange={handleOnOTPChange}
                                    onKeyDown={(e) => e.key == "Enter" && handleConfirmOTP()} />
                                {Array.from({ length: 6 }).map((_, idx) => {
                                    return (
                                        <label
                                            key={"otp-box-" + idx}
                                            htmlFor="otp-input" className={`flex justify-center items-center text-2xl rounded-md w-15 h-24 border-2 cursor-text ${otpNumber && otpNumber.toString()?.length > idx ? "border-accent-600 border-3" : "border-gray-400"}`}>
                                            {otpNumber && otpNumber.toString()?.length > idx ? <span className='w-3 h-3 bg-accent-600 rounded-md' /> : <span className='w-3 h-px bg-gray-500' />}
                                        </label>
                                    )
                                })}
                            </div>
                            <div className='w-full flex gap-2 items-center'>
                                <div className='w-full overflow-hidden rounded-sm h-1.5 bg-gray-300'>
                                    <div className='h-full bg-accent-400' style={{ width: `${timerWidth}%` }} />
                                </div>
                                <span className="font-serif text-md w-11">
                                    {String(minutes).padStart(2, '0')}:
                                    {String(seconds).padStart(2, '0')}
                                </span>
                            </div>
                        </div>
                        <div className='flex items-center justify-center gap-2'>
                            <span className='font-serif text-md text-gray-400'> Didn't receive OTP? </span>
                            <button className={`font-serif text-md text-accent-600 border-0 font-semibold cursor-pointer ${resendCooldown > 0 && "opacity-70"}`}
                               onClick={resendOTP} >{resendCooldown > 0 ? resendCooldown : "Resend OTP"}</button>
                        </div>
                        <div className='flex justify-center align-center gap-2 w-full'>
                            <button className='btn max-w-50 w-full h-fit flex justify-center py-2 text-md text-white bg-gray-400' onClick={handleCancelGoogleConfirmation}>
                                Cancel
                            </button>
                            <button 
                                className='btn max-w-50 w-full h-fit flex justify-center py-2 text-md text-white bg-accent-400'
                                onClick={handleConfirmOTP} >
                                Confirm
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default OTPPageConfirmation