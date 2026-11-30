'use client'

import { useMap, Marker, Popup, Circle } from 'react-leaflet'
import { Dispatch, SetStateAction, useEffect, useState } from 'react'
import L from 'leaflet'

interface Props {
    center?: [number, number] | null;
    setCenter?: Dispatch<SetStateAction<[number, number] | null>>;
    setIsUserLocated: Dispatch<SetStateAction<boolean>>;
}

export default function LocateUser({
    center,
    setCenter,
    setIsUserLocated
}: Props) {

    const map = useMap();

    const [userPosition, setUserPosition] =
        useState<L.LatLng | null>(null);

    const [accuracy, setAccuracy] = useState<number>(0);

    const userIcon = L.divIcon({
        className: '',
        html: `
            <div style="
                width: 16px;
                height: 16px;
                background: #2563eb;
                border: 3px solid white;
                border-radius: 50%;
                box-shadow: 0 0 0 3px rgba(37,99,235,0.3);
            "></div>
        `,
        iconAnchor: [8, 8],
        iconSize: [16, 16],
    });

    const locateUser = () => {
        if (setCenter) setCenter(null);

        map.locate({
            setView: true,
            maxZoom: 16
        });
    };

    useEffect(() => {

        const handleLocationFound = (e: L.LocationEvent) => {
            setIsUserLocated(true);
            setUserPosition(e.latlng);
            setAccuracy(e.accuracy);
        };

        const handleLocationError = (e: L.ErrorEvent) => {
            console.error('Location error:', e.message);

            alert(
                'Could not get your location — please allow location access in your browser.'
            );
        };

        map.on('locationfound', handleLocationFound);
        map.on('locationerror', handleLocationError);

        const isDefaultCenter =
            center &&
            center[0] === 14.5995 &&
            center[1] === 120.9842;

        if (isDefaultCenter) {
            locateUser();
        } else if (center) {
            map.flyTo(center, 14, {
                animate: true,
                duration: 1.5
            });
        }

        return () => {
            map.off('locationfound', handleLocationFound);
            map.off('locationerror', handleLocationError);
            map.stopLocate();
        };

    }, [map]);

    return (
        <>
            {/* User Location Marker */}
            {userPosition && (
                <>
                    <Marker
                        position={userPosition}
                        icon={userIcon}
                    >
                        <Popup
                            closeButton
                            autoClose={false}
                            closeOnClick={false}
                            className="user-location-popup"
                        >
                            <div className="w-[220px] p-1 bg-white px-3 py-3 rounded-md">

                                {/* User Information */}
                                <div className="flex items-center gap-3">

                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xl">
                                        📍
                                    </div>

                                    <div>
                                        <p className="text-sm font-bold text-slate-800">
                                            Your Location
                                        </p>

                                        <p className="text-xs text-slate-500">
                                            You are currently here
                                        </p>
                                    </div>

                                </div>

                                {/* Accuracy */}
                                <div className="mt-3 border-t border-slate-200 pt-2">

                                    <p className="text-[11px] text-slate-500">
                                        Location accuracy
                                    </p>

                                    <p className="text-xs font-semibold text-blue-600">
                                        ±{Math.round(accuracy)} meters
                                    </p>

                                </div>

                            </div>
                        </Popup>
                    </Marker>

                    {/* Accuracy Circle */}
                    <Circle
                        center={userPosition}
                        radius={accuracy}
                        pathOptions={{
                            color: '#2563eb',
                            fillColor: '#2563eb',
                            fillOpacity: 0.08,
                            weight: 1
                        }}
                    />
                </>
            )}

            {/* Locate Me Button */}
            <div
                className="leaflet-bottom leaflet-right"
                style={{
                    marginBottom: '24px',
                    marginRight: '10px'
                }}
            >
                <div className="leaflet-control">
                    <button
                        onClick={locateUser}
                        title="Find my location"
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-none bg-white text-lg shadow-md"
                    >
                        📍
                    </button>
                </div>
            </div>
        </>
    );
}