"use client";

import Map from "react-map-gl/mapbox";
import { NavigationControl, Marker } from "@vis.gl/react-mapbox";
import type { MapRef } from "@vis.gl/react-mapbox";
import { useTheme } from "next-themes";
import { useEffect, useState, useRef } from "react";
import { MapPin } from "lucide-react";

export default function WeatherMap({ lat, lon }: { lat: number; lon: number }) {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const mapRef = useRef<MapRef>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && mapRef.current) {
      mapRef.current.flyTo({ center: [lon, lat], duration: 1500, essential: true });
    }
  }, [lat, lon, mounted]);

  if (!mounted) {
    return (
      <div className="w-full h-[300px] lg:h-full bg-muted flex items-center justify-center">
        <p className="text-muted-foreground text-sm animate-pulse">Loading map...</p>
      </div>
    );
  }

  const mapStyle = theme === "dark" 
    ? "mapbox://styles/mapbox/dark-v11" 
    : "mapbox://styles/mapbox/light-v11";

  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  if (!token) {
    return (
      <div className="w-full h-[300px] lg:h-full bg-muted flex items-center justify-center p-6 text-center">
        <p className="text-muted-foreground text-sm">
          Mapbox token is missing. Please add NEXT_PUBLIC_MAPBOX_TOKEN to your .env.local file.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-[300px] lg:h-full relative overflow-hidden bg-muted">
      <Map
        ref={mapRef}
        mapboxAccessToken={token}
        initialViewState={{
          longitude: lon,
          latitude: lat,
          zoom: 10,
        }}
        style={{ width: "100%", height: "100%" }}
        mapStyle={mapStyle}
        attributionControl={false}
      >
        <NavigationControl position="bottom-right" />
        <Marker longitude={lon} latitude={lat} anchor="bottom">
          <div className="relative flex items-center justify-center">
            <div className="absolute bg-orange-500/30 w-12 h-12 rounded-full animate-ping"></div>
            <div className="bg-background rounded-full p-2 shadow-lg border relative z-10 flex items-center gap-1">
               <MapPin className="h-4 w-4 text-orange-500 fill-orange-500/20" />
            </div>
          </div>
        </Marker>
      </Map>
    </div>
  );
}
