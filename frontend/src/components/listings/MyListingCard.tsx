import { UseListingType } from "@/hooks/useListings";
import { Listing } from "@/types/ListingType"
import Link from "next/link";
import { Dispatch, SetStateAction, useEffect } from "react";

function MyListingCard({ listing, deleteFromListing, deleteListing, setShowConfirm, setIsDeleting, setMyListing }: { listing: Listing, deleteFromListing?: UseListingType["deleteFromListing"], deleteListing?: boolean, setShowConfirm: Dispatch<SetStateAction<boolean>>, setIsDeleting?: Dispatch<SetStateAction<boolean>>, setMyListing: Dispatch<SetStateAction<Listing[]>>}) {
  const imageStyle = {
    backgroundImage: `url("${listing?.images && listing.images[0]?.cloudinary_url ? listing.images[0].cloudinary_url : "./dummy_apartment.png"}")`,
    backgroundPosition: "center",
    backgroundSize: "cover"
  }

  async function handleDelete() {
    if (!deleteFromListing || !setIsDeleting) return;
    setIsDeleting(true);
    try {
      await deleteFromListing(listing.id, listing.agent_id);
      setMyListing(prev => prev.filter(l => l.id != listing.id))
    } catch (error) {
      console.log(error);
      throw error;
    } finally {
      setIsDeleting(false);
    }
  }

  useEffect(() => {
    if(deleteListing) handleDelete();
  }, [deleteListing])

  return (
    <div className="lg:flex-row flex flex-col gap-2 sm:w-[90%] w-full px-5 py-3 mx-auto my-2 text-serif rounded-xl shadow-sm bg-white">
      <div className="lg:w-30 lg:h-30 w-full h-70 shrink-0 rounded-2xl flex justify-center place-items-center">
        <div
          className={`lg:w-full lg:h-full w-full h-70 rounded-md`}
          style={{ ...imageStyle }} />
      </div>
      <div className="lg:flex-row flex flex-col w-full gap-3">
        <div className="flex flex-col gap-1 flex-1">
          <h2 className="font-serif text-black font-bold text-xl">{listing.title}</h2>
          <p>{listing.address}</p>
          <p className="text-text-secondary flex place-items-center gap-2">
            <span>₱{(listing?.price ? Math.floor(listing.price / 1) : 0).toLocaleString("en-US")}</span>
            <span>•</span>
            <span>{listing.property_type}</span>
            <span>•</span>
            <span >{listing.status}</span>
          </p>
        </div>
        <div className="flex gap-2 lg:w-fit w-full">
          <Link
            href={`/dashboard/listings/${listing.id}`} className="lg:w-fit w-full h-fit border-2 flex justify-center place-items-center border-accent-400 text-accent-400 hover:bg-accent-400 hover:text-white transition text-md font-serif py-3 px-5 rounded-md cursor-pointer active:bg-accent-600">Edit</Link>
          <button
            onClick={() => setShowConfirm(true)}
            className="lg:w-fit w-full h-fit border-2 flex justify-center place-items-center border-danger-500 text-danger-500 hover:bg-danger-500 hover:text-white transition text-md font-serif py-3 px-5 rounded-md cursor-pointer active:bg-accent-600">Delete</button>
        </div>
      </div>
    </div>
  )
}

export default MyListingCard;