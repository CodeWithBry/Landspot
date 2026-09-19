"use client"

import DropDown from "@/components/drop-down/DropDown";
import PhotoPreview from "@/components/photo-preview/PhotoPreview";
import { navContext } from "@/context/NavigationProvider"
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { ProfileType } from "@/types/AuthContextType";
import { Actions } from "@/types/DropDownType";
import { NavigationContextType } from "@/types/NavigationContextType";
import { faFacebook, faInstagram, faLinkedin } from "@fortawesome/free-brands-svg-icons";
import { faLink } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Eye, Menu, Pencil, Save, Trash, X } from "lucide-react";
import { ChangeEvent, MouseEvent, useContext, useEffect, useRef, useState } from "react"

function Profile() {
    const { showMenu, setShowMenu } = useContext(navContext) as NavigationContextType;
    const { getProfile, updateProfilePicture, updateBannerPicture, updateProfile } = useAuth();
    const profileMenuRef = useRef<HTMLDivElement | null>(null);
    const bannerMenuRef = useRef<HTMLDivElement | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isEditing, setIsEditing] = useState<boolean>(false);
    const [isProfilePhotoUploading, setIsProfilePhotoUploading] = useState<boolean>(false);
    const [isBannerUploading, setIsBannerUploading] = useState<boolean>(false);
    const [isProfilePhotoUploaded, setIsProfilePhotoUploaded] = useState<boolean>(false);
    const [isBannerUploaded, setIsBannerUploaded] = useState<boolean>(false);
    const [isProfileMenuVisible, setIsProfileMenuVisible] = useState<boolean>(false);
    const [isBannerMenuVisible, setIsBannerMenuVisible] = useState<boolean>(false);
    const [profile, setProfile] = useState<ProfileType | null>(null);
    const [sourceImage, setSourceImage] = useState<string>('');
    const [profileMenuPosition, setProfileMenuPosition] = useState<{ x: number, y: number }>({ x: 0, y: 0 });
    const [bannerMenuPosition, setBannerMenuPosition] = useState<{ x: number, y: number }>({ x: 0, y: 0 });
    const pfpActions: Actions[] = [
        {
            elementType: "lbl",
            Icon: <Pencil size={10} />,
            actionName: "Change Photo",
            htmlFor: "profile-picture"
        },
        {
            elementType: "btn",
            Icon: <Eye size={10} />,
            actionName: "View Photo",
            actionPerformed: () => { setSourceImage(profile?.profile_photo_url ?? "./empty-profile.svg") }
        },
        {
            elementType: "btn",
            Icon: <Trash size={10} />,
            actionName: "Delete Photo",
            actionPerformed: () => handleDeletePhoto('profile', profile?.profile_id)
        }
    ]
    const bannerActions: Actions[] = [
        {
            elementType: "lbl",
            Icon: <Pencil size={10} />,
            actionName: "Change Banner",
            htmlFor: "banner_picture",
            actionPerformed: () => { }
        },
        {
            elementType: "btn",
            Icon: <Eye size={10} />,
            actionName: "View Banner",
            actionPerformed: () => setSourceImage(profile?.profile_photo_url ?? "")
        },
        {
            elementType: "btn",
            Icon: <Trash size={10} />,
            actionName: "Delete Banner",
            actionPerformed: () => handleDeletePhoto('banner', profile?.profile_id)
        }
    ]

    function handleProfilePictureOnClick(e: MouseEvent<HTMLDivElement>) {
        if (profileMenuRef.current && profileMenuRef.current.contains(e.target as Node)) return setIsProfileMenuVisible(prev => !prev);
        setIsProfileMenuVisible(prev => !prev);
        const screenX = window.innerWidth;
        const screenY = window.innerHeight;
        setProfileMenuPosition({
            x: e.clientX + 200 > screenX ? e.clientX - ((e.clientX + 200) - screenX) : e.clientX,
            y: e.clientY + 200.86 > screenY ? e.clientY - ((e.clientY + 200.86) - screenY) : e.clientY,
        });
    }

    function handleProfileBannerOnClick(e: MouseEvent<HTMLDivElement>) {
        if (profileMenuRef.current && profileMenuRef.current.contains(e.target as Node)) return setIsBannerMenuVisible(prev => !prev);
        setIsBannerMenuVisible(prev => !prev);
        const screenX = window.innerWidth;
        const screenY = window.innerHeight;
        setBannerMenuPosition({
            x: e.clientX + 200 > screenX ? e.clientX - ((e.clientX + 200) - screenX) : e.clientX,
            y: e.clientY + 200.86 > screenY ? e.clientY - ((e.clientY + 200.86) - screenY) : e.clientY,
        });
    }

    function handleContentOnChange(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, object_name: keyof ProfileType) {
        if (!isEditing) return;

        const value = e.target.value;
        setProfile(prev => prev ? ({ ...prev, [object_name]: value }) : null);
    }

    async function handleOnPictureChange(e: ChangeEvent<HTMLInputElement>) {
        setIsProfilePhotoUploading(true);
        setIsProfilePhotoUploaded(false);
        try {
            const file: File | null = e.target?.files ? e.target.files[0] : null;
            if (file && profile) {
                const result = await updateProfilePicture(file, profile.profile_id);
                if (result) setProfile(prev => prev ? ({ ...prev, profile_photo_url: result }) : null);
            }
        } catch (error) {
            throw error;
        } finally {
            setIsProfilePhotoUploading(false);
            setIsProfilePhotoUploaded(true);
        }
    }

    async function handleOnBannerChange(e: ChangeEvent<HTMLInputElement>) {
        setIsBannerUploading(true);
        setIsBannerUploaded(false);
        try {
            const file: File | null = e.target?.files ? e.target.files[0] : null;
            if (file && profile) {
                const result = await updateBannerPicture(file, profile.profile_id);
                if (result) setProfile(prev => prev ? ({ ...prev, banner_photo_url: result }) : null);
            }
        } catch (error) {
            throw error;
        } finally {
            setIsBannerUploading(false);
            setIsBannerUploaded(true);
        }
    }

    async function handleSaveChanged() {
        if (profile) updateProfile(profile);
        setIsEditing(false);
    }

    async function handleDeletePhoto(type_of_photo: "profile" | "banner", profile_id: string | undefined) {
        if (profile_id == undefined) return
        setProfile(prev => {
            if (!prev) return prev;

            if (type_of_photo == 'profile') return { ...prev, profile_photo_url: "" }
            return { ...prev, banner_photo_url: '' }
        })
        await api.delete(`/api/cloudinary/delete-${type_of_photo}/${profile_id}`)
    }

    useEffect(() => {
        getProfile()
            .then(res => {
                if (res && typeof res) {
                    setProfile(res);
                }
            })
            .catch(e => {
                throw e;
            })
            .finally(() => {
                setIsLoading(false);
            })
    }, [])

    useEffect(() => {
        if (profileMenuRef.current) {
            function profileClickOutside(event: globalThis.MouseEvent) {
                if (profileMenuRef.current && (!profileMenuRef.current.contains(event.target as Node))) {
                    setIsProfileMenuVisible(false);
                }
            }
            function bannerClickOutside(event: globalThis.MouseEvent) {
                if (bannerMenuRef.current && (!bannerMenuRef.current.contains(event.target as Node))) {
                    setIsBannerMenuVisible(false);
                }
            }

            document.addEventListener("mouseup", profileClickOutside);
            document.addEventListener("mouseup", bannerClickOutside);
            return () => {
                document.removeEventListener("mouseup", profileClickOutside);
                document.removeEventListener("mouseup", bannerClickOutside);
            }

        }
    }, [profileMenuRef.current])

    return (
        <>
            <PhotoPreview sourceImage={sourceImage} setSourceImage={setSourceImage} />
            <section className="w-full h-full flex justify-center overflow-x-hidden overflow-y-scroll z-0">
                <div
                    className={`min-w-70 max-w-200 w-full h-full flex flex-col mx-5 mt-5`}>
                    {/* Header */}
                    <header className="flex w-full justify-between">
                        <h2 className="text-black font-serif sm:text-2xl text-lg font-bold flex gap-2 place-items-center sticky top-0 z-1 bg-white py-2">
                            <button
                                onClick={() => setShowMenu(prev => !prev)}
                                className='sm:p-3 p-1 rounded-full transition cursor-pointer hover:bg-accent-400 hover:text-white'>
                                {
                                    !showMenu ? <Menu size={18} /> : <X size={18} />
                                }
                            </button>
                            <span>Profile Settings</span>
                        </h2>

                        <div className="flex items-center gap-2">
                            {
                                isEditing ?
                                    <>
                                        <button
                                            className="btn font-serif text-white bg-red-600 hover:bg-accent-700"
                                            onClick={() => setIsEditing(false)}>
                                            <X scale={1.0} size={14} fill="white" />
                                            Cancel
                                        </button>
                                        <button
                                            className="btn font-serif text-white bg-green-400 hover:bg-green-500"
                                            onClick={handleSaveChanged}>
                                            <Save scale={1.0} size={14} fill="white" />
                                            Save
                                        </button>
                                    </> :
                                    <button
                                        className="btn font-serif text-white bg-accent-400 hover:bg-accent-500"
                                        onClick={() => setIsEditing(true)}>
                                        <Pencil scale={1.0} size={14} fill="white" />
                                        Edit
                                    </button>
                            }
                        </div>
                    </header>
                    <hr className="w-[97.5%] h-px text-gray-300 block mx-auto rounded-full" />

                    {/* Skeleton Loader */}
                    <div className={`flex flex-col w-full h-fit my-2  ${isLoading ? "block" : "hidden"}`}>
                        <div className="flex flex-col md:flex-row gap-4 mx-10 my-4">
                            <div className="w-full listing-skeleton h-60 md:w-40 md:h-40 flex shrink-0 justify-center items-center md:rounded-full md:overflow-hidden" />

                            <div className="flex flex-col my-auto font-serif w-full gap-2">
                                <div className="flex flex-col gap-1.5">
                                    <div className="listing-skeleton flex flex-col w-full gap-1.5 rounded-md full h-10 text-sm px-2 py-1.5" />
                                </div>

                                <div className="flex flex-col sm:flex-row gap-2 w-full">
                                    <div className="listing-skeleton flex flex-col w-full gap-1.5 rounded-md full h-10 text-sm px-2 py-1.5" />
                                    <div className="listing-skeleton flex flex-col w-full gap-1.5 rounded-md full h-10 text-sm px-2 py-1.5" />
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2 mx-10">
                            <div className="w-full h-px bg-gray-300 flex flex-col md:flex-row gap-4 my-4" />
                            <div className="flex flex-col sm:flex-row gap-2 w-full">
                                <div className="listing-skeleton flex flex-col w-full gap-1.5 rounded-md full h-10 text-sm px-2 py-1.5" />
                                <div className="listing-skeleton flex flex-col w-full gap-1.5 rounded-md full h-10 text-sm px-2 py-1.5" />
                            </div>
                            <div className="listing-skeleton flex flex-col w-full gap-1.5 rounded-md full text-sm h-40 px-2 py-1.5" />
                        </div>
                    </div>

                    {/* Contents */}
                    <div className={`flex flex-col w-full h-fit my-2  ${isLoading && "hidden"}`}>
                        {/* Banner Photo */}
                        <div
                            className="flex justify-center items-center w-full h-70 "
                            onClick={handleProfileBannerOnClick}>

                            {
                                profile?.banner_photo_url ?
                                    <img src={profile?.banner_photo_url} alt="banner_photo" className="mx-10 my-2 object-cover h-full w-full rounded-md shadow-sm" /> :
                                    <label
                                        htmlFor=""
                                        className="w-full h-full bg-gray-200 flex justify-center items-center mx-10 rounded-md">
                                        <p className="text-xs w-fit text-gray-400">No Banner Photo.</p>
                                    </label>
                            }
                            <DropDown menuRef={bannerMenuRef} isMenuVisible={isBannerMenuVisible} menuPosition={bannerMenuPosition} actions={bannerActions} />

                            <input
                                type="file"
                                accept="images"
                                id="banner_picture"
                                className="hidden"
                                onChange={handleOnBannerChange} />
                        </div>
                        {/* Profile Image and Names */}
                        <div className="flex flex-col md:flex-row gap-4 mx-10 my-4">
                            <div
                                className="w-full bg-gray-300 h-60 md:w-40 md:h-40 flex shrink-0 justify-center items-center border-3 border-gray-500 md:rounded-full md:overflow-hidden cursor-pointer"
                                onClick={handleProfilePictureOnClick} >
                                {/* <label className="absolute w-full h-full flex justify-center items-center opacity-0 bg-semi-transparent hover:opacity-100 transition-all" htmlFor="profile-picture">
                                <Pencil className="w-auto h-[40%]" scale={1} />
                            </label> */}
                                {
                                    isProfilePhotoUploading && !isProfilePhotoUploaded ?
                                        <div className="w-full h-full flex justify-center items-center">
                                            <div className="border-5 border-accent-500 border-b-transparent w-12 h-12 bg-transparent animate-spin rounded-full" />
                                        </div> :
                                        <img src={profile?.profile_photo_url ?? "/empty-profile.svg"} alt="profile-picture" className="w-auto h-full object-cover" />
                                }
                                <DropDown menuRef={profileMenuRef} isMenuVisible={isProfileMenuVisible} menuPosition={profileMenuPosition} actions={pfpActions} />

                                <input
                                    type="file"
                                    accept="images"
                                    id="profile-picture"
                                    className="hidden"
                                    onChange={handleOnPictureChange} />
                            </div>

                            <div className="flex flex-col my-auto font-serif w-full gap-2">
                                <div className="flex flex-col gap-1.5">
                                    <span className="text-black text-sm font-semibold">User Name</span>
                                    <input type="text" id="profile-name" value={profile?.user_name ?? ""} className="border-2 border-gray-800 rounded-md full h-auto text-sm px-2 py-1.5" />
                                </div>

                                <div className="flex flex-col sm:flex-row gap-2 w-full">
                                    <label htmlFor="first-name" className="flex flex-col w-full gap-1.5">
                                        <span className="text-black text-sm font-semibold">First Name</span>
                                        <input
                                            type="text"
                                            id="first-name"
                                            value={profile?.first_name ?? ""}
                                            className="border-2 border-gray-800 rounded-md full h-auto text-sm px-2 py-1.5"
                                            onChange={(e) => handleContentOnChange(e, "first_name")} />
                                    </label>
                                    <label htmlFor="last-name" className="flex flex-col w-full gap-1.5">
                                        <span className="text-black text-sm font-semibold">Last Name</span>
                                        <input
                                            type="text"
                                            id="last-name"
                                            value={profile?.last_name ?? ""}
                                            className="border-2 border-gray-800 rounded-md full h-auto text-sm px-2 py-1.5"
                                            onChange={(e) => handleContentOnChange(e, "last_name")} />
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* Email, Contact Number and Bio */}
                        <div className="flex flex-col gap-2 mx-10">
                            <div className="w-full h-px bg-gray-300 flex flex-col md:flex-row gap-4 my-4" />
                            <div className="flex flex-col sm:flex-row gap-2 w-full">
                                <label htmlFor="email" className="flex flex-col w-full gap-1.5">
                                    <span className="text-black text-sm font-semibold">Email</span>
                                    <input
                                        type="text"
                                        value={profile?.email ?? ""}
                                        contentEditable={isEditing}
                                        id="email"
                                        className="border-2 border-gray-800 rounded-md full h-auto text-sm px-2 py-1.5"
                                        onChange={(e) => handleContentOnChange(e, "email")} />
                                </label>
                                <label htmlFor="contact-number" className="flex flex-col w-full gap-1.5">
                                    <span className="text-black text-sm font-semibold">Contact Number</span>
                                    <input
                                        type="text"
                                        id="contact-number"
                                        value={profile?.phone_number ?? ""}
                                        contentEditable={isEditing}
                                        className="border-2 border-gray-800 rounded-md full h-auto text-sm px-2 py-1.5"
                                        onChange={(e) => handleContentOnChange(e, "phone_number")} />
                                </label>
                            </div>
                            <span className="text-black text-sm font-semibold mx-2">Bio</span>
                            <textarea
                                rows={5}
                                value={profile?.bio ?? ""}
                                onChange={(e) => handleContentOnChange(e, "bio")}
                                className="border-2 border-gray-800 mb-2 resize-none rounded-md full h-auto text-sm px-2 py-1.5" />
                        </div>

                        {/* Social Media Accounts */}
                        <div className="flex flex-col gap-2 mx-10 mb-5">
                            <div className="w-full h-px bg-gray-300 flex flex-col md:flex-row gap-4 my-4" />
                            <div className="flex flex-col gap-2 w-full">
                                {/* Social Media */}
                                <div className="flex flex-col w-full gap-2">
                                    <span className="text-black text-sm font-semibold">Social Media Accouunts</span>
                                    <label
                                        htmlFor="facebook"
                                        className="flex gap-px items-center  border-2 border-gray-800 rounded-md">
                                        <FontAwesomeIcon
                                            icon={faFacebook}
                                            style={{ color: "blue", fontSize: "20px", marginLeft: "10px" }} />
                                        <input
                                            type="text"
                                            value={profile?.facebook_acc ?? ""}
                                            contentEditable={isEditing}
                                            placeholder="Facebook"
                                            id="facebook"
                                            className="w-full outline-none rounded-md full h-auto text-sm px-2 py-1.5"
                                            onChange={(e) => handleContentOnChange(e, "facebook_acc")} />
                                    </label>
                                    <label
                                        htmlFor="instagram"
                                        className="flex gap-px items-center  border-2 border-gray-800 rounded-md">
                                        <FontAwesomeIcon
                                            icon={faInstagram}
                                            style={{ color: "rgb(232, 14, 221)", fontSize: "20px", marginLeft: "10px" }} />
                                        <input
                                            type="text"
                                            value={profile?.instagram_acc ?? ""}
                                            contentEditable={isEditing}
                                            id="instagram"
                                            placeholder="Instagram"
                                            className="w-full outline-none rounded-md full h-auto text-sm px-2 py-1.5"
                                            onChange={(e) => handleContentOnChange(e, "instagram_acc")} />
                                    </label>
                                    <label
                                        htmlFor="linkedIn"
                                        className="flex gap-px items-center  border-2 border-gray-800 rounded-md">
                                        <FontAwesomeIcon
                                            icon={faLinkedin}
                                            style={{ color: "blue", fontSize: "20px", marginLeft: "10px" }} />
                                        <input
                                            type="text"
                                            value={profile?.linkedin_acc ?? ""}
                                            contentEditable={isEditing}
                                            id="linkedIn"
                                            placeholder="LinkedIn"
                                            className="w-full outline-none rounded-md full h-auto text-sm px-2 py-1.5"
                                            onChange={(e) => handleContentOnChange(e, "linkedin_acc")} />
                                    </label>
                                </div>

                                {/* Website Link */}
                                <div className="flex flex-col w-full gap-1.5">
                                    <div className="flex flex-col w-full gap-1.5">
                                        <span className="text-black text-sm font-semibold">Website Link</span>
                                        <label
                                            className="flex gap-2 items-center border-2 border-gray-800 rounded-md">
                                            <FontAwesomeIcon
                                                icon={faLink}
                                                style={{ color: "blue", fontSize: "20px", marginLeft: "10px" }} />
                                            <input
                                                type="text"
                                                id="website_link"
                                                placeholder="Link"
                                                value={profile?.website_link ?? ""}
                                                contentEditable={isEditing}
                                                className=" rounded-md w-full outline-none h-auto text-sm px-2 py-1.5"
                                                onChange={(e) => handleContentOnChange(e, "website_link")} />
                                        </label>
                                    </div>
                                    {
                                        profile?.website_link ? <iframe src={`${profile.website_link}`} className="w-full h-120 bg-gray-200 rounded-md flex justify-center items-center" /> : <div className="w-full h-30 bg-gray-200 rounded-md flex justify-center items-center">
                                            No Website
                                        </div>
                                    }
                                </div>
                            </div>
                        </div>
                    </div>


                </div>
            </section>
        </>

    )
}

export default Profile