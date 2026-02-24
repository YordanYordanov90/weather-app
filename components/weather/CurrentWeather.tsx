import { CurrentWeather as CurrentWeatherType } from "@/types/weather";
import { format } from "date-fns";
import Image from "next/image";
import FavoriteButton from "./FavoriteButton";

export default function CurrentWeather({ data, locationName, unit = "metric", lat, lon }: { data: CurrentWeatherType, locationName?: string, unit?: "metric" | "imperial", lat?: number, lon?: number }) {
  const iconCode = data.weather[0].icon;
  const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  const tempUnit = unit === "imperial" ? "°F" : "°C";

  return (
    <div
      className="bg-card text-card-foreground rounded-xl p-6 shadow-sm border h-full flex flex-col justify-between"
      role="region"
      aria-label={`Current weather for ${locationName || "your location"}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-medium">{locationName || "Current Weather"}</h2>
          <p className="text-sm text-muted-foreground">{format(new Date(data.dt * 1000), "h:mm a")}</p>
        </div>
        {lat !== undefined && lon !== undefined && (
          <FavoriteButton name={locationName || "Unknown"} lat={lat} lon={lon} />
        )}
      </div>

      <div className="flex items-center mt-6">
        <Image
          src={iconUrl}
          alt={data.weather[0].description}
          width={64}
          height={64}
          className="shrink-0 -ml-2"
        />
        <div className="text-6xl font-light tracking-tighter" aria-label={`${Math.round(data.temp)} degrees ${unit === "imperial" ? "Fahrenheit" : "Celsius"}`}>
          {Math.round(data.temp)}&deg;
        </div>
        <div className="ml-6 flex flex-col justify-center">
          <span className="text-xl capitalize">{data.weather[0].description}</span>
          <span className="text-muted-foreground">Feels Like {Math.round(data.feels_like)}&deg;</span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-8 pt-6 border-t border-border/50" role="list" aria-label="Weather details">
        <div role="listitem" aria-label={`Wind: ${data.wind_speed} ${unit === "imperial" ? "miles per hour" : "meters per second"}`}>
          <p className="text-sm text-muted-foreground mb-1">Wind</p>
          <p className="font-medium">{data.wind_speed} {unit === "imperial" ? "mph" : "m/s"}</p>
        </div>
        <div role="listitem" aria-label={`Humidity: ${data.humidity} percent`}>
          <p className="text-sm text-muted-foreground mb-1">Humidity</p>
          <p className="font-medium">{data.humidity}%</p>
        </div>
        <div role="listitem" aria-label={`Visibility: ${(data.visibility / 1000).toFixed(1)} kilometers`}>
          <p className="text-sm text-muted-foreground mb-1">Visibility</p>
          <p className="font-medium">{(data.visibility / 1000).toFixed(1)} Km</p>
        </div>
        <div role="listitem" aria-label={`Pressure: ${data.pressure} hectopascals`}>
          <p className="text-sm text-muted-foreground mb-1">Pressure</p>
          <p className="font-medium">{data.pressure} hPa</p>
        </div>
        <div role="listitem" aria-label={`Dew point: ${Math.round(data.dew_point)} degrees`}>
          <p className="text-sm text-muted-foreground mb-1">Dew Point</p>
          <p className="font-medium">{Math.round(data.dew_point)}&deg;</p>
        </div>
      </div>
    </div>
  );
}
