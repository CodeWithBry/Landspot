'use client'
import { Listing } from "@/types/ListingType";
import Link from "next/link";
import { Marker, Popup } from "react-leaflet";
import L from 'leaflet';

const priceIcon = (price: number, imgURL: string) =>
    L.divIcon({
        className: '',
        html: `<div><img src="${imgURL}" style="width: 40px; height: auto" /></div>`,
        iconAnchor: [24, 12],
    })

function PopUpDetails(props: { listing: Listing, }) {
    const { listing } = props;
    return <div className="w-[260px] min-w-[230px] overflow-hidden rounded-2xl bg-white text-gray-700 shadow-2xl shadow-black/30">
        {/* Property Image */}
        <div className="relative h-[155px] w-full">
            <img
                className="h-full w-full object-cover"
                src={
                    listing?.images?.[0]?.cloudinary_url ||
                    "./dummy_apartment.png"
                }
                alt={listing?.title || "Property image"}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

            {/* Featured Label */}
            <span className="absolute left-3 top-3 rounded-full bg-accent-500 px-3 py-1.5 text-[10px] font-bold tracking-wider text-white">
                PROPERTY LISTING
            </span>
        </div>

        {/* Property Details */}
        <div className="p-4 flex flex-col gap-1.5">
            <div className="mb-2 flex items-center justify-between">
                <span
                    className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider ${listing?.status === "active"
                        ? "text-emerald-400"
                        : listing?.status === "sold"
                            ? "text-red-400"
                            : "text-gray-400"
                        }`}
                >
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {listing?.status || "inactive"}
                </span>
            </div>

            {/* Title */}
            <h3 className="text-base font-semibold leading-snug text-gray-700">
                {listing?.title}
            </h3>

            {/* Price */}
            <p className="font-bold text-gray-700">
                ₱{listing?.price?.toLocaleString("en-PH")}
            </p>

            {/* Address */}
            <p className="mt-1 text-xs leading-relaxed text-gray-500">
                {listing?.address}
            </p>

            {/* Property Features */}
            <div className="flex items-center gap-2 text-xs text-gray-500">
                <span>{listing?.bedrooms} Bedrooms</span>
                <span className="text-gray-500">·</span>
                <span>{listing?.bathrooms} Bathrooms</span>
            </div>

            {/* Agent Information */}
            {(listing?.agent_name || listing?.agent_email) && (
                <div className="mt-2 flex items-center gap-2.5 py-2 border-t border-slate-700">
                    <Link href={process.env.NEXT_PUBLIC_FRONTEND_URL + "users/" + listing.profile_id}>
                        {listing.profile_photo ? <img src={listing.profile_photo} className="w-10 h-10 flex place-items-center justify-center rounded-full shadow-md" /> : <h2 className="w-10 h-10 flex place-items-center justify-center text-white rounded-full primary-gradient">{listing?.agent_name && listing.agent_name[0].toLocaleUpperCase()}</h2>}
                    </Link>

                    <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-gray-700">
                            {listing?.agent_name || "Property Agent"}
                        </p>
                        <p className="truncate text-[10px] text-slate-400">
                            {listing?.agent_email}
                        </p>
                    </div>
                </div>
            )}

            {/* View Listing Button */}
            <Link
                href={`/listings/${listing.id}`}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent-400 px-3 py-2.5 text-xs font-bold text-white transition hover:opacity-80"
            >
                View Listing
                <span>↗</span>
            </Link>

        </div>
    </div>
}

export function ListingMarker({ listing, locationIcon }: { listing: Listing, locationIcon?: string }) {

    return <Marker
        position={[listing.lat, listing.lng]}
        icon={priceIcon(listing.price, locationIcon ?? "./loc.png")}
    >
        <Popup className="px-0">
            <PopUpDetails listing={listing} />
        </Popup>
    </Marker>
}