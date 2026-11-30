'use client'
import { api } from "@/lib/api";
import { AuthContextType, CancelGoogleConfirmationType, ChangeVerifiedEmailType, FollowType, GetUserListingsPreviewType, GetUsersType, LinkWithGoogleType, LoginType, LogoutType, ProfileType, RegisterWithGoogleType, SendOTPToMailType, SignupType, User } from "@/types/AuthContextType";
import { usePathname, useRouter } from "next/navigation";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { navContext } from "./NavigationProvider";
import { NavigationContextType } from "@/types/NavigationContextType";
import { ConfirmOTPType } from "../types/AuthContextType";
import axios from "axios";

export const AuthContext = createContext<AuthContextType | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
    const router = useRouter();
    const path = usePathname();
    const { setNotifs } = useContext(navContext) as NavigationContextType;
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<ProfileType | null>(null);
    const [loadingAuthentication, setLoadingAuthentication] = useState<boolean>(false);
    const [failedToAuthenticate, setFailedToAuthenticate] = useState<boolean>(false);
    const [isDataLoaded, setIsDataLoaded] = useState<boolean>(false);

    // FUNCTIONS 
    const signup: SignupType = async (email: string, user_name: string, password: string, role: "buyer" | "agent"): Promise<string | undefined> => {
        setLoadingAuthentication(true);
        try {
            const result = await api.post('/api/auth/register', { email, user_name, password, role });
            setLoadingAuthentication(false);
            return result.data.data;
        } catch (error) {
            setLoadingAuthentication(false);
        }
    }

    const login: LoginType = async (email: string, password: string) => {
        setLoadingAuthentication(true);
        try {
            const { data } = await api.post('/api/auth/login', { email, password });
            setUser(data.data.user);
            return data;
        } catch (error) {
            setTimeout(() => setFailedToAuthenticate(true), 300);
        } finally {
            setLoadingAuthentication(false);
        }
    }

    const logout: LogoutType = async (push) => {
        try {
            const res = (await api.get('/api/auth/logout')).data.data;
            setUser(null);
            if (push) router.push('/login');
            return res;
        } catch (error) {
            console.log(error)
        }
    }

    const registerWithGoogle: RegisterWithGoogleType = async (username, role, password) => {
        try {
            const res = (await api.post('/api/auth/google/register', { username, role, password })).data.data;
            setUser(res);
            if (res) return "Success";
        } catch (error) {
            const notifMessage = axios.isAxiosError(error) ? error.response?.data?.mess
                : "Something went wrong.";;
            if (notifMessage) {
                console.log(notifMessage)
                setNotifs(prev => [...prev, { notifMessage: notifMessage, id: crypto.randomUUID(), isError: true }]);
            }
        }
    }

    const linkWithGoogle: LinkWithGoogleType = async (purpose) => {
        try {
            const res = (await api.post('/api/auth/google/link/confirm', { purpose: purpose ?? "" })).data.data;
            setUser(res);
            setNotifs(prev => [...prev, { notifMessage: "Account successfully linked!", id: crypto.randomUUID(), isError: false }]);
            if(purpose == 'change-link') router.push('/settings?tab=Security');
            else if(purpose == "link" && user?.id) router.push('/settings?tab=Security');
            else if(purpose == "link" && !user?.id) router.push('/');
        } catch (error) {
            const notifMessage = axios.isAxiosError(error) ? error.response?.data?.mess
                : "Something went wrong.";
            if (notifMessage) {
                console.log(notifMessage)
                setNotifs(prev => [...prev, { notifMessage: notifMessage, id: crypto.randomUUID(), isError: true }]);
            }

            if(error instanceof Error) return error;
        }
    }

    const changeVerifiedEmail: ChangeVerifiedEmailType = async () => {
        try {
            await api.get('/api/auth/change-google-account');
        } catch (error) {
            const notifMessage = axios.isAxiosError(error) ? error.response?.data?.mess
                : "Something went wrong.";;
            if (notifMessage) {
                console.log(notifMessage)
                setNotifs(prev => [...prev, { notifMessage: notifMessage, id: crypto.randomUUID(), isError: true }]);
            }
        }
    }

    const cancelGoogleConfirmation: CancelGoogleConfirmationType = async () => {
        try {
            const result = await api.delete("/api/auth/google/cancel-confirmation");
            if (result.data.data) router.push("/login")
        } catch (error) {
            console.log(error);
        }
    }

    const sendOTPToMail: SendOTPToMailType = async () => {
        try {
            const result = (await api.get("/api/otp/send-otp")).data.data;
            if (result == "Email Sent") {
                return true;
            }
        } catch (error) {
            const notifMessage = axios.isAxiosError(error) ? error.response?.data?.mess
                : "Something went wrong.";;
            if (notifMessage) {
                console.log(notifMessage)
                setNotifs(prev => [...prev, { notifMessage: notifMessage, id: crypto.randomUUID(), isError: true }]);
            };
        }
    }

    const confirmOTP: ConfirmOTPType = async (otp, purpose) => {
        try {
            const isValid = (await api.post('/api/otp/confirm', { otp })).data.data as boolean | Error;
            if (!(isValid instanceof Error)) {
                (linkWithGoogle(purpose));
            }
        } catch (error: unknown) {
            const notifMessage = axios.isAxiosError(error) ? error.response?.data?.mess
                : "Something went wrong.";;
            if (notifMessage) {
                console.log(notifMessage)
                setNotifs(prev => [...prev, { notifMessage: notifMessage, id: crypto.randomUUID(), isError: true }]);
            }
        }
    }

    const getUsers: GetUsersType = async (last_item: ProfileType | null, follower_profile_id: string | null, signal: AbortSignal): Promise<ProfileType[] | undefined> => {
        try {
            const result = await api.post(`/api/auth/get-users`, { last_item, follower_profile_id }, { signal });
            if (result) return result.data.data;
        } catch (error) {
            const notifMessage = axios.isAxiosError(error) ? error.response?.data?.mess
                : "Something went wrong.";;
            if (notifMessage) {
                console.log(notifMessage)
                setNotifs(prev => [...prev, { notifMessage: notifMessage, id: crypto.randomUUID(), isError: true }]);
            }
        }
    }

    const getProfile = async (): Promise<ProfileType | null | undefined> => {
        try {
            const result = await api.get(`/api/auth/get-profile`);
            const { data } = result.data;
            return data as ProfileType;
        } catch (error) {
            console.error(error);
        }
    };

    const getUserProfilePreview = async (profile_id: string | undefined, target_profile_id: string, signal: AbortSignal): Promise<undefined | ProfileType> => {
        try {
            const getProfile = await api.post(`/api/auth/get-user-profile-preview/${target_profile_id}`, { profile_id }, { signal });
            const { data } = getProfile.data;
            return data;
        } catch (error) {
            const notifMessage = axios.isAxiosError(error) ? error.response?.data?.mess
                : "Something went wrong.";;
            if (notifMessage) {
                console.log(notifMessage)
                setNotifs(prev => [...prev, { notifMessage: notifMessage, id: crypto.randomUUID(), isError: true }]);
            }
        }
    }

    const getUserListingsPreview: GetUserListingsPreviewType = async (user_id, last_item) => {
        try {
            const result = await api.post(`/api/auth/get-user-listings-preview/${user_id}`, { last_item });
            return result.data.data;
        } catch (error) {
            const notifMessage = axios.isAxiosError(error) ? error.response?.data?.mess
                : "Something went wrong.";;
            if (notifMessage) {
                console.log(notifMessage)
                setNotifs(prev => [...prev, { notifMessage: notifMessage, id: crypto.randomUUID(), isError: true }]);
            }
        }
    }

    const updateProfilePicture = async (file: File, profile_id: string): Promise<string | undefined> => {
        try {
            const formData = new FormData();
            formData.append("image", file);
            const result = await api.post(`/api/cloudinary/upload-profile/${profile_id}`, formData, {
                headers: { "Content-Type": "singlepart/form-data" }
            });
            const { profile_photo_url } = result.data.data as { profile_photo_url: string };
            setProfile(prev => prev ? ({ ...prev, profile_photo_url }) : null);
            return profile_photo_url;
        } catch (error) {
            const notifMessage = axios.isAxiosError(error) ? error.response?.data?.mess
                : "Something went wrong.";
            if (notifMessage) {
                console.log(notifMessage)
                setNotifs(prev => [...prev, { notifMessage: notifMessage, id: crypto.randomUUID(), isError: true }]);
            }
        }
    }

    const updateBannerPicture = async (file: File, profile_id: string): Promise<string | undefined> => {
        try {
            const formData = new FormData();
            formData.append("image", file);
            const result = await api.post(`/api/cloudinary/upload-banner/${profile_id}`, formData, {
                headers: { "Content-Type": "singlepart/form-data" }
            });
            const { banner_photo_url } = result.data.data as { banner_photo_url: string };
            setProfile(prev => prev ? ({ ...prev, banner_photo_url }) : null);
            return banner_photo_url;
        } catch (error) {
            const notifMessage = axios.isAxiosError(error) ? error.response?.data?.mess
                : "Something went wrong.";;
            if (notifMessage) {
                console.log(notifMessage)
                setNotifs(prev => [...prev, { notifMessage: notifMessage, id: crypto.randomUUID(), isError: true }]);
            }
        }
    }

    const updateProfile = async (profile: ProfileType) => {
        try {
            await api.post(`/api/auth/update-profile`, { ...profile });
        } catch (error) {
            const notifMessage = axios.isAxiosError(error) ? error.response?.data?.mess
                : "Something went wrong.";;
            if (notifMessage) {
                console.log(notifMessage)
                setNotifs(prev => [...prev, { notifMessage: notifMessage, id: crypto.randomUUID(), isError: true }]);
            }
        }
    }

    const follow: FollowType = async (follower_id: string, followed_id: string): Promise<string | undefined> => {
        try {
            const res = await api.post(`/api/auth/follow`, { follower_id, followed_id });
            return res.data.data
        } catch (error) {
            const notifMessage = axios.isAxiosError(error) ? error.response?.data?.mess
                : "Something went wrong.";;
            if (notifMessage) {
                console.log(notifMessage)
                setNotifs(prev => [...prev, { notifMessage: notifMessage, id: crypto.randomUUID(), isError: true }]);
            }
        }
    }

    const unFollow: FollowType = async (follower_id: string, followed_id: string): Promise<string | undefined> => {
        try {
            const res = await api.post(`/api/auth/unfollow`, { follower_id, followed_id });
            return res.data.data
        } catch (error) {
            const notifMessage = axios.isAxiosError(error) ? error.response?.data?.mess
                : "Something went wrong.";;
            if (notifMessage) {
                console.log(notifMessage)
                setNotifs(prev => [...prev, { notifMessage: notifMessage, id: crypto.randomUUID(), isError: true }]);
            }
        }
    }

    useEffect(() => {
        let userResult: User | null = null;
        api.get('/api/auth/get-user', {
            withCredentials: true
        })
            .then(async (res) => {
                setUser(res.data.data);
                const result = await getProfile();
                userResult = res.data.data;
                if (result) setProfile(result);
            })
            .catch((e) => {
                console.log(e);
                if (path != "/signup" && path != "/login" && !path.includes("otp")) {
                    setUser(null)
                    router.push("/login");
                }
            })
            .finally(() => {
                setLoadingAuthentication(false)
                setIsDataLoaded(true)
            })
        setIsDataLoaded(true);
    }, [user?.id])

    const value = {
        // Authentication results
        loadingAuthentication, failedToAuthenticate, isDataLoaded, setFailedToAuthenticate,

        // Important Values
        user, profile,

        // Authentication
        signup, login, logout,

        // Google Functions
        registerWithGoogle, changeVerifiedEmail, cancelGoogleConfirmation,

        // OTP
        sendOTPToMail, confirmOTP,

        // User functions
        getUsers, getUserListingsPreview,

        // Profile functions
        getProfile, getUserProfilePreview,
        updateProfilePicture, updateBannerPicture, updateProfile,
        follow, unFollow
    };

    return <AuthContext.Provider value={value}>
        {children}
    </AuthContext.Provider>
}
