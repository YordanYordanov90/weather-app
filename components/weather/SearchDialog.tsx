"use client";

import { useEffect, useState } from "react";
import { Search, Star, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useFavorites } from "@/hooks/useFavorites";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

interface GeocodingResult {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

export default function SearchDialog() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const router = useRouter();
  const { favorites, removeFavorite } = useFavorites();

  useEffect(() => {
    setIsMac(navigator.platform.toUpperCase().indexOf("MAC") >= 0);
  }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  useEffect(() => {
    const fetchCity = async () => {
      if (query.length < 2) {
        setResults([]);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        if (Array.isArray(data)) {
          // Deduplicate by rounded lat/lon (API sometimes returns duplicates)
          const seen = new Set<string>();
          const unique = data.filter((place: GeocodingResult) => {
            const key = `${place.lat.toFixed(2)},${place.lon.toFixed(2)}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
          setResults(unique);
        }
      } catch (e) {
        console.error("Geocoding failed", e);
      } finally {
        setLoading(false);
      }
    };

    const debounceId = setTimeout(fetchCity, 300);
    return () => clearTimeout(debounceId);
  }, [query]);

  const handleSelect = (lat: number, lon: number, name: string) => {
    setOpen(false);
    // Persist existing unit parameter if any, but replace lat/lon/name
    const url = new URL(window.location.href);
    url.searchParams.set("lat", lat.toString());
    url.searchParams.set("lon", lon.toString());
    url.searchParams.set("name", name);
    router.push(`/?${url.searchParams.toString()}`);
  };

  return (
    <>
      <div 
        onClick={() => setOpen(true)}
        className="relative w-full cursor-text"
        role="button"
        aria-label="Search for a city"
      >
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <Search className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="flex h-10 w-full items-center rounded-md border border-input bg-background/50 px-3 py-2 pl-10 text-sm text-muted-foreground hover:bg-muted/50 transition-colors">
          Search Weather...
          <kbd className="pointer-events-none ml-auto mr-1 inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100">
            <span className="text-xs">{isMac ? "⌘" : "Ctrl"}</span>K
          </kbd>
        </div>
      </div>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput 
          placeholder="Search for a city..." 
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          {loading && <div className="p-4 text-sm text-center text-muted-foreground animate-pulse">Searching...</div>}
          {!loading && results.length === 0 && query.length >= 2 && (
            <CommandEmpty>No results found.</CommandEmpty>
          )}
          {!loading && results.length > 0 && (
            <CommandGroup heading="Suggestions">
              {results.map((place, idx) => (
                <CommandItem
                  key={`${place.lat}-${place.lon}-${idx}`}
                  value={`${place.name}, ${place.state ? place.state + ", " : ""}${place.country}`}
                  onSelect={() => handleSelect(place.lat, place.lon, `${place.name}${place.state ? ', ' + place.state : ''}, ${place.country}`)}
                  className="cursor-pointer"
                >
                  {place.name}
                  {place.state && <span className="text-muted-foreground ml-1">, {place.state}</span>} 
                  <span className="text-muted-foreground ml-1">, {place.country}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {!loading && query.length < 2 && favorites.length > 0 && (
            <CommandGroup heading="Favorites">
              {favorites.map((fav) => (
                <CommandItem
                  key={`fav-${fav.lat}-${fav.lon}`}
                  value={fav.name}
                  onSelect={() => handleSelect(fav.lat, fav.lon, fav.name)}
                  className="cursor-pointer flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <Star className="h-3.5 w-3.5 text-yellow-400" fill="currentColor" />
                    <span>{fav.name}</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFavorite(fav.lat, fav.lon);
                    }}
                    className="p-1 rounded hover:bg-destructive/10 transition-colors"
                    aria-label={`Remove ${fav.name} from favorites`}
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-destructive" />
                  </button>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}
