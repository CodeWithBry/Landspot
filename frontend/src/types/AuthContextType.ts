import { Dispatch, SetStateAction } from "react";
import { Listing } from "./ListingType";

export type User = {
    user_name: string,
    email: string,
    role: "buyer" | "agent",
    created_at: Date,
    id: string
}

export type SignupType = (email: string, name: string, password: string, role: "buyer" | "agent",) => Promise<string | undefined>;
export type LoginType = (email: string, password: string) => Promise<User | undefined>;
export type LogoutType = (push: boolean) => Promise<string | undefined>;
export type RegisterWithGoogleType = (username: string, role: "buyer" | "agent", password: string) => Promise<string | undefined>;
export type LinkWithGoogleType = (purpose?: string) => Promise<string | undefined>;
export type ChangeVerifiedEmailType = () => void;
export type CancelGoogleConfirmationType = () => void;
export type SendOTPToMailType = (email?: string) => Promise<boolean | undefined | Error>;
export type ConfirmOTPType = (otp: string, purpose: string) => Promise<boolean | undefined | Error>;
export type GetUsersType = (last_item: ProfileType | null, follower_profile_id: string | null, signal: AbortSignal) => Promise<ProfileType[] | undefined>;
export type GetProfileType = () => Promise<ProfileType | null | undefined>;
export type UpdateProfilePicture = (file: File, profile_id: string) => Promise<string | undefined>;
export type UpdateBannerPicture = (file: File, profile_id: string) => Promise<string | undefined>;
export type UpdateProfile = (profile: ProfileType) => void;
export type FollowType = (follower_id: string, followed_id: string) => Promise<string | undefined>;
export type UnFollowType = (follower_id: string, followed_id: string) => Promise<string | undefined>;
export type GetUserProfilePreviewType = (profile_id: string | undefined, target_profile_id: string, signal: AbortSignal) => Promise<undefined | ProfileType>
export type GetUserListingsPreviewType = (user_id: string, last_item: Listing | null) => Promise<undefined | Listing[]>

export type AuthContextType = {
    loadingAuthentication: boolean,
    failedToAuthenticate: boolean,
    setFailedToAuthenticate: Dispatch<SetStateAction<boolean>>,
    user: User | null,
    profile: ProfileType | null,
    isDataLoaded: boolean,
    signup: SignupType,
    login: LoginType,
    logout: LogoutType,
    registerWithGoogle: RegisterWithGoogleType,
    linkWithGoogle: LinkWithGoogleType,
    changeVerifiedEmail: ChangeVerifiedEmailType,
    cancelGoogleConfirmation: CancelGoogleConfirmationType
    sendOTPToMail: SendOTPToMailType,
    confirmOTP: ConfirmOTPType,
    getProfile: GetProfileType,
    updateProfilePicture: UpdateProfilePicture,
    updateBannerPicture: UpdateBannerPicture,
    updateProfile: UpdateProfile,
    getUsers: GetUsersType,
    getUserProfilePreview: GetUserProfilePreviewType,
    getUserListingsPreview: GetUserListingsPreviewType
    follow: FollowType,
    unFollow: UnFollowType
}

export type ProfileType = {
    user_id: string;
    profile_id: string;
    role: string;
    email: string;
    user_name: string;
    first_name: string;
    last_name: string;
    profile_photo_url: string;
    banner_photo_url: string;
    phone_number: string;
    bio: string;
    followers?: number;
    facebook_acc?: string;
    instagram_acc?: string,
    linkedin_acc?: string,
    website_link?: string,
    followed?: boolean
}