"use client";

import { useState, useEffect, useCallback, useSyncExternalStore } from "react";

export interface FavoriteCity {
  name: string;
  lat: number;
  lon: number;
  country?: string;
}

const STORAGE_KEY = "cloudcast-favorites";
const MAX_FAVORITES = 10;
const SYNC_EVENT = "cloudcast-favorites-changed";

// Shared in-memory cache so all hook instances see the same data
let memoryCache: FavoriteCity[] | null = null;

function readFromStorage(): FavoriteCity[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    memoryCache = parsed;
    return parsed;
  } catch {
    return [];
  }
}

function writeToStorage(favorites: FavoriteCity[]) {
  try {
    memoryCache = favorites;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    // Notify all hook instances in this tab
    window.dispatchEvent(new Event(SYNC_EVENT));
  } catch {
    // localStorage full or unavailable
  }
}

// useSyncExternalStore subscription for cross-component reactivity
function subscribe(callback: () => void) {
  window.addEventListener(SYNC_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(SYNC_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot(): FavoriteCity[] {
  if (memoryCache !== null) return memoryCache;
  return readFromStorage();
}

// Must return the SAME reference every call to avoid infinite re-render loop
const EMPTY: FavoriteCity[] = [];
function getServerSnapshot(): FavoriteCity[] {
  return EMPTY;
}

export function useFavorites() {
  const favorites = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const addFavorite = useCallback((city: FavoriteCity) => {
    const current = readFromStorage();
    // Don't add duplicates
    const exists = current.some(
      (f) =>
        f.lat.toFixed(2) === city.lat.toFixed(2) &&
        f.lon.toFixed(2) === city.lon.toFixed(2)
    );
    if (exists) return;
    const next = [city, ...current].slice(0, MAX_FAVORITES);
    writeToStorage(next);
  }, []);

  const removeFavorite = useCallback((lat: number, lon: number) => {
    const current = readFromStorage();
    const next = current.filter(
      (f) =>
        f.lat.toFixed(2) !== lat.toFixed(2) ||
        f.lon.toFixed(2) !== lon.toFixed(2)
    );
    writeToStorage(next);
  }, []);

  const isFavorite = useCallback(
    (lat: number, lon: number) => {
      return favorites.some(
        (f) =>
          f.lat.toFixed(2) === lat.toFixed(2) &&
          f.lon.toFixed(2) === lon.toFixed(2)
      );
    },
    [favorites]
  );

  return { favorites, loaded: true, addFavorite, removeFavorite, isFavorite };
}
