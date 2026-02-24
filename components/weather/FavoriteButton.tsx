"use client";

import { Star } from "lucide-react";
import { useFavorites } from "@/hooks/useFavorites";

interface FavoriteButtonProps {
  name: string;
  lat: number;
  lon: number;
}

export default function FavoriteButton({ name, lat, lon }: FavoriteButtonProps) {
  const { isFavorite, addFavorite, removeFavorite, loaded } = useFavorites();

  if (!loaded) return null;

  const saved = isFavorite(lat, lon);

  const handleClick = () => {
    if (saved) {
      removeFavorite(lat, lon);
    } else {
      addFavorite({ name, lat, lon });
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`p-2 rounded-lg transition-all duration-200 ${
        saved
          ? "text-yellow-400 hover:text-yellow-300 bg-yellow-400/10 hover:bg-yellow-400/20"
          : "text-muted-foreground hover:text-yellow-400 hover:bg-muted/50"
      }`}
      aria-label={saved ? "Remove from favorites" : "Add to favorites"}
      title={saved ? "Remove from favorites" : "Save to favorites"}
    >
      <Star
        className="h-5 w-5 transition-transform duration-200 hover:scale-110"
        fill={saved ? "currentColor" : "none"}
      />
    </button>
  );
}
