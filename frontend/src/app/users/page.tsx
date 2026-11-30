"use client"

import AgentCard from "@/components/user/UserCard";
import AgentSkeleton from "@/components/skeleton/AgentSkeleton";
import { navContext } from "@/context/NavigationProvider"
import { useAuth } from "@/hooks/useAuth";
import { useDebounce } from "@/hooks/useDebounce";
import { ProfileType } from "@/types/AuthContextType";
import { NavigationContextType } from "@/types/NavigationContextType"
import { Menu, Search, X } from "lucide-react";
import { useContext, useEffect, useState } from "react"
import UserCard from "@/components/user/UserCard";
import { api } from "@/lib/api";

function Users() {
    const [val, debounceVal, setDebounceVal] = useDebounce();
    const { showMenu, setShowMenu } = useContext(navContext) as NavigationContextType;
    const { getUsers, profile } = useAuth();
    const [userLists, setUserLists] = useState<ProfileType[]>([]);
    const [isFetching, setIsFetching] = useState<boolean>(true);
    const [isFetchingAgain, setIsFetchingAgain] = useState<boolean>(false);
    const [isLastItem, setIsLastItem] = useState<boolean>(false);

    async function fetchUsers(fetchAgain: boolean, profile_id: string | null, signal: AbortSignal) {
        fetchAgain && setIsFetchingAgain(true);
        try {
            const res = await getUsers(userLists[userLists.length - 1], profile_id, signal);
            if (res?.length && !(typeof res === "string")) {
                if(res.length <= 9) setIsLastItem(true);
                setUserLists(prev => {
                    if (!fetchAgain) {
                        return res;
                    } else if (fetchAgain && prev) {
                        return [...prev, ...res]
                    }

                    return prev
                });
                return;
            } else if (typeof res === "string") {
                setIsLastItem(true);
                return;
            }
        } catch (error) {
            console.log(error);
            throw error;
        } finally {
            fetchAgain && setIsFetchingAgain(false);
        }
    }

    async function searchUsers(searchVal: string, fetchAgain: boolean, last_item: ProfileType | null) {
        setIsFetchingAgain(fetchAgain);
        try {
            const { data } = (await api.post(`/api/auth/search-users/${searchVal}`, { last_item, profile_id: profile?.profile_id ?? null })).data;
            if (typeof data != "string") setUserLists(prev => {
                if(data.length <= 9) setIsLastItem(true);
                if (fetchAgain) return [...prev, ...data];
                return data;
            })
            else if (typeof data === "string") {
                setIsLastItem(true);
                return;
            }
        } catch (error) {
            console.log(error);
            throw error;
        } finally {
            setIsFetchingAgain(false);
        }
    }

    useEffect(() => {
        const controller = new AbortController();
        if (val.length != 0) {
            return;
        }
        (async () => await fetchUsers(
            false,
            profile?.profile_id ?? null,
            controller.signal
        ))();

        setIsFetching(false);
        return () => {
            controller.abort();
        };
    }, [val])

    useEffect(() => {
        if (val.length == 0) return;
        setUserLists([]);
        setIsLastItem(false);
        (async () => searchUsers(val, false, null))();
    }, [val])

    return <>
        <section className="w-full h-full relative flex justify-center overflow-hidden overflow-y-auto">
            <div className="max-w-300 w-full h-full flex flex-col mx-2">
                {/* HEADER */}
                <header className="flex justify-baseline sm:justify-between sm:items-center mx-3 my-5 flex-col sm:flex-row gap-3">
                    <h2 className="text-black font-serif text-2xl font-bold flex gap-2 place-items-center">
                        <button
                            onClick={() => setShowMenu(prev => !prev)}
                            className='p-3 rounded-full transition cursor-pointer  hover:bg-accent-400 hover:text-white'>
                            {
                                !showMenu ? <Menu size={18} /> : <X size={18} />
                            }
                        </button>
                        <span>Users</span>
                    </h2>
                    <div
                        className="flex mx-2 md:ml-auto">
                        <div
                            className="flex gap-2 w-full">
                            <label
                                htmlFor="search-input"
                                className="flex items-center gap-2 w-full md:w-60 ml-auto px-3 py-1.5 border-2 rounded-md border-gray-400" >
                                <Search size={16} />
                                <input
                                    id="search-input"
                                    type="text"
                                    className="w-full text-md outline-0"
                                    placeholder="Search user's name"
                                    value={debounceVal}
                                    onChange={(e) => {
                                        setDebounceVal(e.target.value)
                                        // setFilterOptions(prev => ({ ...prev, description: e.target.value }))
                                    }} />
                            </label>
                            {/* <button
                                onClick={() => {
                                    // setShowFilterBox(prev => !prev);
                                }}
                                className="btn h-full bg-accent-400 text-white hover:opacity-70 active:opacity-90">
                                <Filter size={16} />
                                <span className="md:block hidden">Filter Options</span>
                            </button> */}
                        </div>
                    </div>
                </header>

                <div className="w-[90%] py-2 px-px h-full relative mx-auto gap-2">
                    <div className={`w-full h-[90%] overflow-x-hidden ${!(typeof userLists === "string") ? "grid" : "flex"} grid-cols-[repeat(auto-fill,minmax(230px,1fr))] mx-auto gap-2`}>
                        {
                            isFetching ?
                                Array.from({ length: 6 }).map((_, idx) => <AgentSkeleton key={idx} />) :
                                userLists.map((profile) =>
                                    <UserCard key={profile.user_id} prof={profile} />)
                        }
                    </div>
                    {
                        isFetchingAgain ?
                            <div className="border-5 border-accent-500 border-b-transparent w-12 h-12 shrink-0 mx-auto block bg-transparent animate-spin rounded-full" /> :
                            isLastItem ?
                                <span className="block text-center mx-auto my-2 font-serif text-gray-400">End of the Lists.</span> :
                                <button
                                    className="btn block mx-auto my-2 border-2 border-gray-600 font-serif"
                                    onClick={() => {

                                        if (val.length == 0) {
                                            const controller = new AbortController();
                                            fetchUsers(
                                                true,
                                                profile?.profile_id ?? null,
                                                controller.signal
                                            );
                                        }
                                        else searchUsers(val, true, userLists[userLists.length - 1]);
                                    }}>
                                    Load More
                                </button>
                    }
                </div>
            </div>
        </section >
    </>
}

export default Users