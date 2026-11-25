"use client";

import Confirmation from "@/components/confirmation/Confirmation";
import MapView from "@/components/map/MapView";
import LoadingAnimation from "@/components/ui/LoadingAnimation";
import { navContext } from "@/context/NavigationProvider";
import { useAuth } from "@/hooks/useAuth";
import { useListing } from "@/hooks/useListings";
import { api } from "@/lib/api";
import { NavigationContextType } from "@/types/NavigationContextType";
import { Link2, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { ChangeEvent, KeyboardEvent, useContext, useEffect, useState } from "react";

export default function page() {
    const {setNotifs} = useContext(navContext) as NavigationContextType
    const { login, loadingAuthentication, failedToAuthenticate, setFailedToAuthenticate, cancelGoogleConfirmation, sendOTPToMail } = useAuth();
    const { listings, onBoundsChange } = useListing();
    const router = useRouter();
    const path = useSearchParams();
    const error = path.get("error");
    const [rememberMe, setRememberMe] = useState<boolean>();
    const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
    const [showConfirm, setShowConfirm] = useState<boolean>(false);
    const [form, setForm] = useState<{ email: string, password: string }>({
        email: "", password: ""
    });
    const confirmationProps = {
        showConfirm: showConfirm,
        setShowConfirm: setShowConfirm,
        fn: () => handleLinkAccount(),
        deny: () => { 
            cancelGoogleConfirmation();
            window.location.href = process.env.NEXT_PUBLIC_FRONTEND_URL + "login"
        },
        icon: <Link2 size={60} className="text-orange-400" />,
        confirmationDescription: "Do you want to link this email to your existing account?",
        confirmationTitle: "Link to Google Account",
        confirmationButton: "Yes",
        color_theme: "orange"
    }
    const googleLinkPending = path.get("googleLink") === "pending";


    function handleOnCheck(e: ChangeEvent<HTMLInputElement>) {
        var isChecked: boolean = e.currentTarget.checked;
        setRememberMe(isChecked);
        localStorage.setItem("remember_me", JSON.stringify(isChecked))
    }

    async function handleSubmit() {
        if (rememberMe) {
            localStorage.setItem("remembered_email", JSON.stringify(form.email));
        } else {
            localStorage.removeItem("remembered_email");
            localStorage.removeItem("remember_me");
        }

        try {
            setIsLoggingIn(true);
            const res = await login(form.email, form.password);

            if (res) setTimeout(() => {
                router.push("/")
            }, 1000);
        } catch (error) {
            console.log(error);
        } finally {
            setIsLoggingIn(false);
        }
    }

    async function handleLinkAccount() {
        try {
            setIsLoggingIn(true);
            const res = await sendOTPToMail();
            if (!(res instanceof Error)) {
                setTimeout(() => {
                    router.push("/otp?purpose=link");
                }, 1000)
            }

            else {
                setNotifs(prev => [...prev, { notifMessage: "Email not sent!", id: crypto.randomUUID(), isError: true }]);
                setShowConfirm(false);
                setTimeout(() => {
                    router.push("/login");
                }, 1000);
            }
        } catch (error) {
            setShowConfirm(false);
            setTimeout(() => {
                router.push("/login");
            }, 1000);
            console.log(error);
        } finally {
            setIsLoggingIn(false);
        }
    }

    useEffect(() => {
        if (googleLinkPending) {
            setShowConfirm(true);
        }
        if(error?.length) {
            setNotifs(prev => [...prev, { notifMessage: error, id: crypto.randomUUID(), isError: true }]);
        }
    }, [googleLinkPending, error])

    useEffect(() => {
        if (failedToAuthenticate) {
            const timeout = setTimeout(() => {
                setFailedToAuthenticate(false);
                setForm(prev => ({ ...prev, password: "" }))
            }, 1500);
            return () => clearTimeout(timeout);
        }
    }, [failedToAuthenticate])

    useEffect(() => {
        const isRememberMe = JSON.parse(localStorage.getItem("remember_me")!)
        const rememberedEmail = JSON.parse(localStorage.getItem("remembered_email")!)

        if (isRememberMe) {
            setRememberMe(isRememberMe);
            setForm(prev => ({ ...prev, email: rememberedEmail }))
        }
    }, [])

    return (
        <>
            <Confirmation {...confirmationProps} />
            <LoadingAnimation condition={isLoggingIn} />
            <section className="w-full h-full flex justify-center md:grid lg:grid-cols-2 items-center py-10 relative">
                {/* loading animation */}

                {(failedToAuthenticate || loadingAuthentication) && <div className="absolute z-1 w-full h-full top-0 left-0 bg-semi-transparent flex place-items-center justify-center">
                    {
                        loadingAuthentication ?
                            <div className="border-5 border-accent-500 border-b-transparent w-12 h-12 bg-transparent animate-spin rounded-full" /> :
                            failedToAuthenticate && <div className="flex flex-col justify-center place-items-center px-3 py-2  bg-red-100 w-50 h-50 gap-1 border-2 border-red-600 rounded-xl text-red-600">
                                <div className="flex justify-center place-items-center w-16 h-16 rounded-full border-3 border-red-600">
                                    <X size={10} className="shrink-0 w-10 h-10" />
                                </div>
                                <h1 className="text-red-600 text-xl font-serif text-center">Error. Username or password is incorrect.</h1>
                            </div>
                    }
                </div>}

                <div className="w-50% h-full lg:flex hidden items-center justify-center relative z-0">
                    <div className="w-[90%] h-[90%] shadow-md rounded-2xl overflow-hidden flex">
                        <MapView onBoundsChange={onBoundsChange} listings={listings} />
                    </div>
                </div>
                <div className="md:w-50% md:py-0 py-4 mx-4 w-full h-full flex md:items-center align-middle justify-center">
                    <div className="w-fit h-fit flex flex-col gap-4">
                        <div className="flex-col flex gap-1 mb-10">
                            <h1 className="font-bold text-3xl w-full text-center font-serif">Welcome Back Landers!</h1>
                            <p className="font-serif text-center text-text-muted">Please enter your account details.</p>
                        </div>

                        <label className="flex flex-col gap-1">
                            <span className="text-black font-semibold font-serif">Email</span>
                            <input
                                className="border border-text-muted font-serif py-2 px-2 indent-3" type="email"
                                value={form.email ?? ""}
                                onChange={(e: ChangeEvent<HTMLInputElement>) => setForm(prev => ({ ...prev, email: e.target.value }))} />
                        </label>
                        <label className="flex flex-col gap-1">
                            <span className="text-black font-semibold font-serif">Password</span>
                            <input
                                className="border border-text-muted font-serif py-2 px-2 indent-3"
                                type="password"
                                value={form.password}
                                onKeyDown={async (e: KeyboardEvent<HTMLInputElement>) => { if (e.key == "Enter") handleSubmit() }}
                                onChange={(e: ChangeEvent<HTMLInputElement>) => setForm(prev => ({ ...prev, password: e.target.value }))} />
                        </label>

                        <div className="flex justify-between w-full">
                            <label htmlFor="remember-me" className="flex gap-2 align-middle items-center">
                                <input
                                    type="checkbox"
                                    className="w-5 h-5"
                                    id="remmeber-me"
                                    onChange={handleOnCheck}
                                    checked={rememberMe} />
                                <span className="font-serif">Remember Me</span>
                            </label>
                        </div>

                        <button
                            className="w-full py-3 bg-primary-500 cursor-pointer text-white font-serif font-semibold active:bg-primary-600"
                            onClick={handleSubmit}>Login</button>

                        <div className="flex gap-2 w-full items-center">
                            <hr className="bg-gray-500 h-0.5 w-full" />
                            <span className="font-semibold text-sm text-gray-500 text-nowrap">OR CONTINUE WITH</span>
                            <hr className="bg-gray-500 h-0.5 w-full" />
                        </div>

                        <button
                            className="w-full flex items-center justify-center opacity-40 gap-2 py-3 bg-transparent border border-gray-400 cursor-pointer text-white font-serif font-semibold active:opacity-100"
                            onClick={() => {
                                window.location.href = `${process.env.NEXT_PUBLIC_API_URL}api/auth/google`
                            }} >
                            <img src="./google.png" width={30} height={30} />
                            <span className="text-black">Google</span>
                        </button>

                        <span className="font-serif font-semibold text-text-muted flex justify-center items-center mt-5 gap-1">
                            Doesn't have an account?
                            <Link href={"/signup"} className="text-primary-500 hover:underline">Create Account</Link>
                        </span>
                    </div>
                </div>
            </section >
        </>

    )
}