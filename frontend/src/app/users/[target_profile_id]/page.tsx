"use client"
import ListingCard from "@/components/listings/ListingCard";
import ListingSkeleton from "@/components/skeleton/ListingSkeleton";
import { navContext } from "@/context/NavigationProvider";
import { useAuth } from "@/hooks/useAuth";
import { ProfileType } from "@/types/AuthContextType";
import { Listing } from "@/types/ListingType";
import { NavigationContextType } from "@/types/NavigationContextType";
import { faFacebook, faInstagram, faLinkedin } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { ChevronDown, ChevronUp, Globe, List, Menu, Phone, UserCog, UserRoundCheck, Users, X } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useContext, useEffect, useState } from "react";

function ProfilePreview() {
    const { target_profile_id } = useParams<{ target_profile_id: string }>();
    const { showMenu, setShowMenu } = useContext(navContext) as NavigationContextType;
    const { profile, getUserProfilePreview, getUserListingsPreview } = useAuth();
    const [isProfileLoading, setIsProfileLoading] = useState<boolean>(false);
    const [isProfileLoaded, setIsProfileLoaded] = useState<boolean>(false);
    const [showBio, setShowBio] = useState<boolean>(true);
    const [showPersonalDetails, setShowPersonalDetails] = useState<boolean>(true);
    const [isLastItem, setIsLastItem] = useState<boolean>(false);
    const [isFetching, setIsFetching] = useState<boolean>(true);
    const [fetchingAgain, setFetchingAgain] = useState<boolean>(false);
    const [noResult, setNoResult] = useState<boolean>(false);
    const [profilePreview, setProfilePreview] = useState<ProfileType | null>(null);
    const [listings, setListings] = useState<Listing[]>([]);
    const imageStyle = {
        backgroundImage: `url("${profilePreview?.profile_photo_url ? profilePreview?.profile_photo_url : "/empty-profile.svg"}")`,
        backgroundPosition: "center",
        backgroundSize: "cover"
    }

    async function getListings(user_id: string, fetchAgain: boolean) {
        setFetchingAgain(fetchAgain);
        try {
            const getListing = await getUserListingsPreview(user_id, listings[listings.length - 1]);

            if (getListing && getListing?.length != 0 && typeof getListing[0] != "string") {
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
            setIsProfileLoaded(true);
        }
    }

    useEffect(() => {
        const controller = new AbortController();

        if (target_profile_id) {
            setIsProfileLoading(true);
            setIsProfileLoaded(false);
            (async () => getUserProfile(controller))();

        }
        return () => {
            controller.abort();
        };
    }, [target_profile_id, profile?.profile_id])


    if (isProfileLoading) {
        console.log("loading")
        return;
    } else if (isProfileLoaded && profilePreview == null) {
        console.log("loaded")
        return;
    }


    return (
        <section className="w-full h-full flex justify-center overflow-x-hidden overflow-y-scroll z-0">
            {/* Content */}
            <div
                className={`min-w-70 max-w-400 w-full h-fit flex flex-col mx-5 mt-5`}>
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
                        <span>User Preview</span>

                    </h2>
                </header>
                {/* Top */}
                <div className="flex mx-2">
                    <div className="flex flex-col w-full justify-center">
                        {/* Banner Photo */}
                        {
                            profilePreview?.banner_photo_url ? <img src="" alt="banner_photo" className="w-full h-70 rounded-md" /> :
                                <label className="flex w-full h-70 bottom-gray-gradient opacity-50 rounded-md" htmlFor="drop-down">
                                    <button className="hidden" id="drop-down" />
                                </label>
                        }
                        {/* Basic Profile Info */}
                        <div className="flex">
                            <div className="flex flex-col md:flex-row items-center w-full my-4">
                                <div
                                    className="border-2 border-gray-400 rounded-full w-40 h-40 shrink-0"
                                    style={{ ...imageStyle }} />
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
                                        <button className="btn text-sm justify-center h-fit px-2 py-2 bg-accent-400 text-white">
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

                <hr className="w-full h-1.5 block mx-auto text-gray-400" />

                {/* Bottom */}
                <div className="w-full h-fit flex my-3">
                    <div className="flex gap-2 w-full flex-col lg:flex-row mx-2">
                        {/* Personal Details */}
                        <div className="flex lg:items-center flex-col lg:flex-col md:flex-row gap-2 md:shrink-0 lg:max-w-80 w-full">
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


                        <hr className="w-full h-1.5 block mx-auto text-gray-400 lg:hidden md:block my-2" />

                        {/* Posts */}
                        <div className="flex flex-col gap-2 w-full h-fit lg:overflow-hidden">
                            <div className="flex justify-baseline items-center shadow-sm p-4 rounded-md">
                                <h2 className="text-l font-serif font-bold ">Posts</h2>
                            </div>
                            <div className="flex flex-col gap-2 w-full">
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
    )
}

export default ProfilePreview