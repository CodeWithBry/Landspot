"use client"
import DropDown from "@/components/drop-down/DropDown";
import ListingCard from "@/components/listings/ListingCard";
import PhotoPreview from "@/components/photo-preview/PhotoPreview";
import ListingSkeleton from "@/components/skeleton/ListingSkeleton";
import { navContext } from "@/context/NavigationProvider";
import { useAuth } from "@/hooks/useAuth";
import { ProfileType } from "@/types/AuthContextType";
import { Actions } from "@/types/DropDownType";
import { Listing } from "@/types/ListingType";
import { NavigationContextType } from "@/types/NavigationContextType";
import { faFacebook, faInstagram, faLinkedin } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { ChevronDown, ChevronUp, Download, Eye, Globe, List, Menu, Phone, UserCog, UserRoundCheck, Users, X } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { MouseEvent, useContext, useEffect, useRef, useState } from "react";

function ProfilePreview() {
    const { target_profile_id } = useParams<{ target_profile_id: string }>();
    const { showMenu, setShowMenu } = useContext(navContext) as NavigationContextType;
    const menuRef = useRef<HTMLDivElement | null>(null);
    const { profile, getUserProfilePreview, getUserListingsPreview, follow, unFollow } = useAuth();
    const [isProfileLoading, setIsProfileLoading] = useState<boolean>(true);
    const [isMenuVisible, setIsMenuVisible] = useState<boolean>(false);
    const [showBio, setShowBio] = useState<boolean>(true);
    const [showPersonalDetails, setShowPersonalDetails] = useState<boolean>(true);
    const [isLastItem, setIsLastItem] = useState<boolean>(false);
    const [isFetching, setIsFetching] = useState<boolean>(true);
    const [fetchingAgain, setFetchingAgain] = useState<boolean>(false);
    const [noResult, setNoResult] = useState<boolean>(false);
    const [profilePreview, setProfilePreview] = useState<ProfileType | null>(null);
    const [listings, setListings] = useState<(Listing)[]>([]);
    const [sourceImage, setSourceImage] = useState<string>("");
    const [menuPosition, setMenuPosition] = useState<{ x: number, y: number }>({ x: 0, y: 0 });
    const imageStyle = {
        backgroundImage: `url("${profilePreview?.profile_photo_url ? profilePreview?.profile_photo_url : "/empty-profile.svg"}")`,
        backgroundPosition: "center",
        backgroundSize: "cover"
    }
    const action: Actions[] = [
        {
            elementType: "btn",
            Icon: <Eye size={10} />,
            actionName: "View Photo",
            actionPerformed: () => setSourceImage(profilePreview?.banner_photo_url ?? "")
        },
        {
            elementType: "btn",
            Icon: <Download size={10} />,
            actionName: "Download",
            actionPerformed: () => downloadImage(profilePreview?.banner_photo_url ?? "", profilePreview?.banner_photo_url ?? "")
        },
    ]

    function handleProfileBannerOnClick(e: MouseEvent<HTMLDivElement>) {
        // e.preventDefault();
        if (menuRef.current && menuRef.current.contains(e.target as Node)) return;
        setIsMenuVisible(true);
        const screenX = window.innerWidth;
        const screenY = window.innerHeight;
        setMenuPosition({
            x: e.clientX + 200 > screenX ? e.clientX - ((e.clientX + 200) - screenX) : e.clientX,
            y: e.clientY + 200.86 > screenY ? e.clientY - ((e.clientY + 200.86) - screenY) : e.clientY,
        });
    }

    async function getListings(user_id: string, fetchAgain: boolean) {
        setFetchingAgain(fetchAgain);
        try {
            const getListing = await getUserListingsPreview(user_id, listings[listings.length - 1]) as (Listing & {profile_photo: string})[];

            if (!getListing) return setNoResult(true);

            if (getListing?.length != 0 && typeof getListing[0] != "string") {
                setListings(prev => {
                    if (fetchingAgain) {
                        return [...prev, ...getListing]
                    }

                    return getListing;
                })
            } else {
                setIsLastItem(true);
            }
        } catch (error) {
            console.log(error);
        }
    }

    async function getUserProfile(controller: AbortController) {
        try {
            const res = await getUserProfilePreview(profile?.profile_id, target_profile_id, controller.signal);
            if (res) {
                setProfilePreview(res);
                getListings(res.user_id, false);
                setIsFetching(false);
            }

        } catch (error) {
            console.log(error);
        } finally {
            setIsProfileLoading(false);
        }
    }

    async function downloadImage(imageUrl: string, fileName: string) {
        try {
            const response = await fetch(imageUrl);

            if (!response.ok) {
                throw new Error("Failed to download image");
            }

            const blob = await response.blob();

            const url = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = url;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();

            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Download failed:", error);
        }
    };

    async function handleFollow(isFollowed: boolean) {
        if (!profile || !profilePreview) return;
        if (!isFollowed) {
            setProfilePreview(prev => prev ? ({ ...prev, followed: true }) : prev);
            const message = await follow(profile.profile_id, profilePreview.profile_id);
            if (message != "Success") setProfilePreview(prev => prev ? ({ ...prev, followed: false }) : prev);
        } else {
            setProfilePreview(prev => prev ? ({ ...prev, followed: false }) : prev);
            const message = await unFollow(profile.profile_id, profilePreview.profile_id);
            if (message != "Success") setProfilePreview(prev => prev ? ({ ...prev, followed: true }) : prev);
        }
    }

    useEffect(() => {
        const controller = new AbortController();

        if (target_profile_id) {
            setIsProfileLoading(true);
            (async () => getUserProfile(controller))();

        }
        return () => {
            controller.abort();
        };
    }, [target_profile_id, profile?.profile_id])

    useEffect(() => {
        if (menuRef.current) {
            function bannerClickOutside(event: globalThis.MouseEvent) {
                if (menuRef.current && (!menuRef.current.contains(event.target as Node))) {
                    setIsMenuVisible(false);
                }
            }

            document.addEventListener("mousedown", bannerClickOutside);
            return () => {
                document.removeEventListener("mousedown", bannerClickOutside);
            }

        }
    }, [menuRef.current])


    if (isProfileLoading) {
        return (<>
            <section className="w-full h-full flex justify-center overflow-x-hidden overflow-y-scroll z-0">
                {/* Content */}
                <div
                    className={`min-w-70 max-w-350 w-full h-fit flex flex-col md:mx-5 mt-5 px-4`}>
                    {/* Banner */}
                    <div className="w-full h-70 loading-component rounded-md" />
                    <div className="flex w-full h-fit justify-between py-4 px-6">
                        <div className="flex items-center gap-4">
                            <div className="w-50 h-50 rounded-full loading-component" />
                            <div className="flex flex-col gap-3">
                                <div className="loading-component h-7 w-100 rounded-lg" />
                                <div className="loading-component h-5 w-60 rounded-lg" />
                                <div className="loading-component h-5 w-60 rounded-lg" />
                            </div>
                        </div>
                        <div className="h-full shrink-0 flex mt-12 gap-2 items-baseline justify-end">
                            <div className="loading-component h-12 w-21 rounded-lg" />
                            <div className="loading-component h-12 w-21 rounded-lg" />
                        </div>
                    </div>

                    <hr className="w-[94%] md:w-full h-[2px] block mx-auto text-transparent bg-gray-300 md:block my-2" />


                    <div className="w-full flex pt-5 gap-2">
                        {/* Left */}
                        <div className="flex gap-2 flex-col lg:flex-col md:flex-row shrink-0 min-w-[30%]">
                            <div className="w-full h-70 rounded-md loading-component shrink-0" />
                            <div className="w-full h-70 rounded-md loading-component shrink-0" />
                        </div>
                        {/* Right */}
                        <div className="flex flex-col gap-2 w-full">
                            <div className="w-full h-20 rounded-md loading-component" />
                            <div className="flex flex-col gap-2 shrink-0">
                                {Array.from({ length: 5 }).map((_, idx) => <ListingSkeleton key={idx} width={'100%'} />)}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>)
    }

    return (
        <>
            <PhotoPreview sourceImage={sourceImage} setSourceImage={setSourceImage} />
            <section className="w-full h-full flex justify-center overflow-x-hidden overflow-y-scroll z-0">
                {/* Content */}
                <div
                    className={`min-w-70 max-w-400 w-full h-fit flex flex-col md:mx-5 mt-5`}>
                    {/* Header */}
                    <header className="flex w-full justify-between mx-5 mb-4 md:mx-0">
                        <h2 className="text-black font-serif sm:text-2xl text-lg font-bold flex gap-2 place-items-center sticky top-0 z-1 bg-white py-2">
                            <button
                                onClick={() => setShowMenu(prev => !prev)}
                                className='sm:p-3 p-1 rounded-full transition cursor-pointer hover:bg-accent-400 hover:text-white'>
                                {
                                    !showMenu ? <Menu size={18} /> : <X size={18} />
                                }
                            </button>
                            <span>User Preview</span>
                        </h2>
                    </header>

                    {/* Top */}
                    <div className="flex mx-2">
                        <div className="flex flex-col w-full justify-center" >
                            {/* Banner Photo */}
                            <div className="" onClick={handleProfileBannerOnClick}>
                                {profilePreview?.banner_photo_url && <DropDown menuRef={menuRef} isMenuVisible={isMenuVisible} menuPosition={menuPosition} actions={action} />}
                                {
                                    profilePreview?.banner_photo_url ? <img src={profilePreview.banner_photo_url} alt="banner_photo" className="w-full h-70 rounded-md object-cover shadow-sm" /> :
                                        <label className="flex w-full h-70 bottom-gray-gradient opacity-50 rounded-md justify-center items-center" htmlFor="drop-down shadow-sm">
                                            No banner photo.
                                        </label>
                                }
                            </div>

                            {/* Basic Profile Info */}
                            <div className="flex">
                                <div className="flex flex-col md:flex-row items-center w-full my-4">
                                    <label
                                        className={`border-2 border-gray-400 rounded-full w-40 h-40 shrink-0 ${profilePreview?.profile_photo_url != null && "cursor-pointer"}`}
                                        style={{ ...imageStyle }}
                                        onClick={() => setSourceImage(profilePreview?.profile_photo_url ?? "")}>

                                    </label>
                                    <div className="flex flex-col md:flex-row items-center md:justify-between md:items-baseline w-full ml-4 gap-2">
                                        {/* Left */}
                                        <div className="flex flex-col gap-1 items-center md:items-baseline">
                                            <h2 className="text-2xl font-serif font-bold">{
                                                profilePreview?.first_name ? profilePreview?.first_name + " " + profilePreview?.last_name : profilePreview?.user_name
                                            }</h2>
                                            <span className="flex items-center gap-1 text-xs text-gray-600">
                                                <Phone size={14} fill="" scale={1} />
                                                {profilePreview?.phone_number ?? "No Conntact No."}
                                            </span>
                                            <span className="flex items-center gap-1 text-xs text-blue-600">
                                                <Users size={14} fill="blue" scale={1} />
                                                {profilePreview?.followers} Followers
                                            </span>
                                        </div>
                                        {/* Right */}
                                        <div className="flex gap-2 ">
                                            <button
                                                className="btn text-sm justify-center h-fit px-2 py-2 bg-accent-400 text-white"
                                                onClick={() => { profilePreview?.followed != undefined && handleFollow(profilePreview.followed) }} >
                                                <UserRoundCheck scale={1} size={18} />
                                                {profilePreview?.followed ? "Followed" : "Follow"}
                                            </button>
                                            <span className="btn text-sm justify-center h-fit px-2 py-2 bg-white text-accent-400 border-1 border-accent-400">
                                                <UserCog scale={1} size={18} />
                                                {profile?.role}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <hr className="w-[94%] md:w-full h-[2px] block mx-auto text-transparent bg-gray-300 " />

                    {/* Bottom */}
                    <div className="w-full h-fit flex my-3">
                        <div className="flex gap-2 w-full flex-col lg:flex-row">
                            {/* Personal Details */}
                            <div className="flex lg:items-center flex-col lg:flex-col md:flex-row gap-2 px-5.5 md:px-2 md:shrink-0 lg:max-w-80 w-full">
                                {/* Profile Details */}
                                <div className={`flex flex-col gap-2 shadow-sm px-4 py-2 bg-white rounded-md lg:max-w-80 md:w-full w-full overflow-hidden ${showPersonalDetails ? `h-fit` : "h-14"} `}>
                                    <h3 className="font-serif font-bold text-black text-lg flex justify-between items-center">
                                        Personal Details :
                                        <button
                                            onClick={() => setShowPersonalDetails(prev => !prev)}
                                            className="w-10 h-10 flex justify-center items-center rounded-full cursor-pointer transition hover:bg-gray-100">
                                            {!showPersonalDetails ? <ChevronDown /> : <ChevronUp />}
                                        </button>
                                    </h3>
                                    <div className="flex flex-col gap-2 w-full">
                                        <div className="flex flex-col gap-2">
                                            <h5 className="text-sm text-black font-serif font-bold flex gap-2 items-center">
                                                <FontAwesomeIcon
                                                    icon={faFacebook}
                                                    style={{ color: "blue", fontSize: "20px", marginLeft: "10px" }} />
                                                Facebook :
                                            </h5>
                                            <Link href={profilePreview?.facebook_acc ?? ""} className={`ml-10 text-sm text-gray-700 break-all ${profilePreview?.facebook_acc && "underline" && "text-gray-400"}`}>{profilePreview?.facebook_acc ? profilePreview?.facebook_acc : "No Link"}</Link>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <h5 className="text-sm text-black font-serif font-bold flex gap-2 items-center">
                                                <FontAwesomeIcon
                                                    icon={faInstagram}
                                                    style={{ color: "#FF3256", fontSize: "20px", marginLeft: "10px" }} />
                                                Instagram :
                                            </h5>
                                            <Link href={profilePreview?.instagram_acc ?? ""} className={`ml-10 text-sm text-gray-700 break-all ${profilePreview?.instagram_acc && "underline" && "text-gray-400"}`}>{profilePreview?.instagram_acc ? profilePreview?.instagram_acc : "No Link"}</Link>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <h5 className="text-sm text-black font-serif font-bold flex gap-2 items-center">
                                                <FontAwesomeIcon
                                                    icon={faLinkedin}
                                                    style={{ color: "blue", fontSize: "20px", marginLeft: "10px" }} />
                                                LinkedIn :
                                            </h5>
                                            <Link href={profilePreview?.linkedin_acc ?? ""} className={`ml-10 text-sm text-gray-700 break-all ${profilePreview?.linkedin_acc && "underline" && "text-gray-400"}`}>{profilePreview?.linkedin_acc ? profilePreview?.linkedin_acc : "No Link"}</Link>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <h5 className="text-sm text-black font-serif font-bold flex gap-2 items-center">
                                                <Globe
                                                    style={{ color: "#595959", fontSize: "20px", marginLeft: "10px" }} />
                                                Website :
                                            </h5>
                                            <Link href={profilePreview?.website_link ?? ""} className={`ml-10 text-sm text-gray-700 break-all ${profilePreview?.website_link && "underline" && "text-gray-400"}`}>{profilePreview?.website_link ? profilePreview?.website_link : "No Link"}</Link>
                                        </div>
                                    </div>
                                </div>
                                {/* Bio */}
                                <div className="flex w-full ">
                                    <div className={`w-full flex flex-col gap-2 shadow-sm px-4 py-2 pb-4 bg-white rounded-md overflow-y-hidden ${showBio ? `h-fit` : "h-14"} `}>
                                        <h3 className="font-serif font-bold text-black text-lg flex justify-between items-center">
                                            Bio :
                                            <button
                                                onClick={() => setShowBio(prev => !prev)}
                                                className="w-10 h-10 flex justify-center items-center rounded-full cursor-pointer transition hover:bg-gray-100">
                                                {!showBio ? <ChevronDown /> : <ChevronUp />}
                                            </button>
                                        </h3>
                                        <p className="text-gray-600 text-sm">
                                            {profile?.bio ?? "No Bio"}
                                        </p>
                                    </div>
                                </div>
                            </div>


                            <hr className="w-[94%] md:w-full h-[2px] block mx-auto text-transparent bg-gray-300 lg:hidden md:block my-2" />

                            {/* Posts */}
                            <div className="flex flex-col gap-2 w-full h-fit lg:overflow-hidden px-5 md:px-0 pt-1">
                                <div className="flex justify-baseline items-center shadow-sm p-4 rounded-md mx-1.5">
                                    <h2 className="text-l font-serif font-bold ">Posts</h2>
                                </div>
                                <div className="flex flex-col gap-2 pb-2 w-full">
                                    {
                                        isFetching ?
                                            Array.from({ length: 5 }).map((_, idx) => <ListingSkeleton key={idx} />) :
                                            (noResult && !listings) ?
                                                <div className="h-full flex flex-col place-items-center gap-2 font-serif">
                                                    <div className="h-full justify-center flex flex-col place-items-center gap-2 font-serif text-gray-500">
                                                        <List size={38} />
                                                        <h1>There are no favorites listed above.</h1>
                                                    </div>
                                                </div> :
                                                listings?.map((listing) => <ListingCard key={listing.id} listing={listing} setListingResult={setListings} />)
                                    }
                                    {
                                        fetchingAgain && <div className="border-5 border-accent-500 border-b-transparent w-12 h-12 shrink-0 mx-auto block bg-transparent animate-spin rounded-full" />
                                    }
                                    {isLastItem && <span className="text-center mx-auto my-2 font-serif text-gray-400">End of the Lists.</span>}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default ProfilePreview