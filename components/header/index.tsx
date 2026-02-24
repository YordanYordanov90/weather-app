"use client";

import React, { Suspense, useState } from 'react';
import SearchDialog from '@/components/weather/SearchDialog';
import { useTheme } from 'next-themes';
import { useRouter, useSearchParams } from 'next/navigation';
import { MapPin, Moon, Sun } from 'lucide-react';
import Link from 'next/link';

const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();
  
  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="h-10 w-10 flex items-center justify-center rounded-md border border-input bg-background/50 hover:bg-muted transition-colors relative"
      aria-label="Toggle theme"
    >
      <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-muted-foreground" />
      <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-muted-foreground" />
    </button>
  );
};

const UnitToggle = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentUnit = searchParams.get('unit') || 'metric';
  const isCelsius = currentUnit === 'metric';

  return (
    <div className="flex items-center rounded-md border border-input bg-background/50 overflow-hidden h-10 text-sm font-medium">
      <button
        onClick={() => {
          if (!isCelsius) {
            const params = new URLSearchParams(searchParams.toString());
            params.set('unit', 'metric');
            router.push(`/?${params.toString()}`);
          }
        }}
        className={`px-3 h-full transition-colors flex items-center justify-center ${isCelsius ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/50'}`}
        aria-label="Celsius"
      >
        °C
      </button>
      <button
        onClick={() => {
          if (isCelsius) {
            const params = new URLSearchParams(searchParams.toString());
            params.set('unit', 'imperial');
            router.push(`/?${params.toString()}`);
          }
        }}
        className={`px-3 h-full transition-colors flex items-center justify-center ${!isCelsius ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/50'}`}
        aria-label="Fahrenheit"
      >
        °F
      </button>
    </div>
  );
};

const UnitToggleFallback = () => (
  <div className="flex items-center rounded-md border border-input bg-background/50 overflow-hidden h-10 text-sm font-medium">
    <div className="px-3 h-full flex items-center justify-center bg-muted text-foreground">°C</div>
    <div className="px-3 h-full flex items-center justify-center text-muted-foreground">°F</div>
  </div>
);

const GeolocationButton = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  const handleGeolocate = () => {
    if (!navigator.geolocation) return;
    setLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("lat", position.coords.latitude.toFixed(4));
        params.set("lon", position.coords.longitude.toFixed(4));
        params.delete("name"); // Let the API resolve the timezone name
        router.push(`/?${params.toString()}`);
        setLoading(false);
      },
      () => {
        setLoading(false);
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  return (
    <button
      onClick={handleGeolocate}
      disabled={loading}
      className="h-10 w-10 flex items-center justify-center rounded-md border border-input bg-background/50 hover:bg-muted transition-colors relative disabled:opacity-50"
      aria-label="Use my location"
      title="Use my location"
    >
      {loading ? (
        <div className="h-4 w-4 border-2 border-muted-foreground border-t-transparent rounded-full animate-spin" />
      ) : (
        <MapPin className="h-4 w-4 text-muted-foreground" />
      )}
    </button>
  );
};

const Header = () => {
  return (
    <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <Link href="/">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-orange-500 rounded-md flex pl-1 pt-1">
          <span className="text-white font-bold leading-none">C+</span>
        </div>
        <span className="font-bold text-xl tracking-tight">Cloudcast</span>
      </div>
        </Link>

      <div className="flex-1 w-full md:max-w-md">
        <SearchDialog />
      </div>

      <div className="flex items-center gap-2">
        <Suspense fallback={<div className="h-10 w-10 rounded-md bg-muted animate-pulse" />}>
          <GeolocationButton />
        </Suspense>
        <ThemeToggle />
        <Suspense fallback={<UnitToggleFallback />}>
          <UnitToggle />
        </Suspense>
      </div>
    </header>
  );
};

export default Header;