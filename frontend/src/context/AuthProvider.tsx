'use client'
import { api } from "@/lib/api";
import { AuthContextType, FollowType, GetUserListingsPreviewType, GetUsersType, LoginType, LogoutType, ProfileType, SignupType, User } from "@/types/AuthContextType";
import { Listing } from "@/types/ListingType";
import { useRouter } from "next/navigation";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { navContext } from "./NavigationProvider";
import { NavigationContextType } from "@/types/NavigationContextType";

export const AuthContext = createContext<AuthContextType | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
    const { path } = useContext(navContext) as NavigationContextType;
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<ProfileType | null>(null);
    const [loadingAuthentication, setLoadingAuthentication] = useState<boolean>(false);
    const [failedToAuthenticate, setFailedToAuthenticate] = useState<boolean>(false);
    const [isDataLoaded, setIsDataLoaded] = useState<boolean>(false);


    // FUNCTIONS 
    const getUsers: GetUsersType = async (last_item: ProfileType | null, follower_profile_id: string | null, signal: AbortSignal): Promise<ProfileType[] | undefined> => {
        try {
            const result = await api.post(`/api/auth/get-users`, { last_item, follower_profile_id }, { signal });
            if (result) return result.data.data;
        } catch (error) {
            console.log(error);
        }
    }

    const signup: SignupType = async (email: string, user_name: string, password: string, role: "buyer" | "agent"): Promise<string | undefined> => {
        setLoadingAuthentication(true);
        try {
            // if (password != confirmPassword) return setLoadingAuthentication(false);
            const result = await api.post('/api/auth/register', { email, user_name, password, role });
            setLoadingAuthentication(false);
            return result.data.data.mess;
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
            setFailedToAuthenticate(true);
        } finally {
            setLoadingAuthentication(false);
        }
    }

    const logout: LogoutType = async (push) => {
        try {
            const res = (await api.get('/api/auth/logout')).data.data;
            setUser(null);
            if(push) router.push('/login');
            return res;
        } catch (error) {
            console.log(error)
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

    const updateProfilePicture = async (file: File, profile_id: string): Promise<string | undefined> => {
        try {
            const formData = new FormData();
            formData.append("image", file);
            const result = await api.post(`/api/cloudinary/upload-profile/${profile_id}`, formData, {
                headers: { "Content-Type": "singlepart/form-data" }
            });
            const { profile_photo_url } = result.data.data as { profile_photo_url: string };
            setProfile(prev => prev ? ({...prev, profile_photo_url}) : null);
            return profile_photo_url;
        } catch (error) {
            console.log(error);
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
            setProfile(prev => prev ? ({...prev, banner_photo_url}) : null);
            return banner_photo_url;
        } catch (error) {
            console.log(error);
        }
    }

    const updateProfile = async (profile: ProfileType) => {
        try {
            await api.post(`/api/auth/update-profile`, { ...profile });
        } catch (error) {
            console.log(error);
        }
    }

    const getUserProfilePreview = async (profile_id: string | undefined, target_profile_id: string, signal: AbortSignal): Promise<undefined | ProfileType> => {
        try {
            const getProfile = await api.post(`/api/auth/get-user-profile-preview/${target_profile_id}`, { profile_id }, { signal });
            const { data } = getProfile.data;
            return data;
        } catch (error) {
            console.log(error);
        }
    }

    const getUserListingsPreview: GetUserListingsPreviewType = async (user_id, last_item) => {
        try {
            const result = await api.post(`/api/auth/get-user-listings-preview/${user_id}`, { last_item });
            return result.data.data;
        } catch (error) {
            console.log(error);
        }
    }

    const follow: FollowType = async (follower_id: string, followed_id: string): Promise<string | undefined> => {
        try {
            const res = await api.post(`/api/auth/follow`, { follower_id, followed_id });
            return res.data.data
        } catch (error) {
            console.log(error);
        }
    }

    const unFollow: FollowType = async (follower_id: string, followed_id: string): Promise<string | undefined> => {
        try {
            const res = await api.post(`/api/auth/unfollow`, { follower_id, followed_id });
            return res.data.data
        } catch (error) {
            console.log(error);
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
                router.push("/login")
            })
            .finally(() => {
                setLoadingAuthentication(false)
                setIsDataLoaded(true)
            })
        setIsDataLoaded(true);
    }, [user?.id])

    return <AuthContext.Provider value={{ loadingAuthentication, failedToAuthenticate, setFailedToAuthenticate, user, profile, isDataLoaded, signup, login, logout, getUsers, getProfile, updateProfilePicture, updateBannerPicture, updateProfile, getUserProfilePreview, getUserListingsPreview, follow, unFollow }}>
        {children}
    </AuthContext.Provider>
}
