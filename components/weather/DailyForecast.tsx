"use client";

import { format } from "date-fns";
import { DailyWeather } from "@/types/weather";
import Image from "next/image";

export default function DailyForecast({ daily }: { daily: DailyWeather[] }) {
  // Show 7 days (skip today)
  const forecast = daily.slice(1, 8);

  return (
    <div className="bg-card text-card-foreground p-6 rounded-xl border shadow-sm">
      <h3 className="font-bold text-lg mb-4">7-Day Forecast</h3>
      <div className="space-y-1">
        {forecast.map((day) => {
          const date = new Date(day.dt * 1000);
          const iconUrl = `https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`;

          return (
            <div
              key={day.dt}
              className="flex items-center justify-between py-3 border-b border-border/30 last:border-b-0 group hover:bg-muted/30 rounded-lg px-3 -mx-3 transition-colors"
              role="listitem"
              aria-label={`${format(date, "EEEE")}: ${day.weather[0].description}, high ${Math.round(day.temp.max)}°, low ${Math.round(day.temp.min)}°`}
            >
              {/* Day Name */}
              <div className="w-24 shrink-0">
                <p className="font-medium text-sm">{format(date, "EEE")}</p>
                <p className="text-xs text-muted-foreground">{format(date, "MMM d")}</p>
              </div>

              {/* Icon + Description */}
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <Image
                  src={iconUrl}
                  alt={day.weather[0].description}
                  width={36}
                  height={36}
                  className="shrink-0"
                />
                <span className="text-sm text-muted-foreground capitalize truncate hidden sm:inline">
                  {day.weather[0].description}
                </span>
              </div>

              {/* Rain chance */}
              {day.pop > 0 && (
                <div className="flex items-center gap-1 text-xs text-blue-400 w-12 justify-end shrink-0">
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0L12 2.69z" />
                  </svg>
                  <span>{Math.round(day.pop * 100)}%</span>
                </div>
              )}

              {/* Temp range bar */}
              <div className="flex items-center gap-3 ml-4 shrink-0">
                <span className="text-sm text-muted-foreground w-8 text-right">
                  {Math.round(day.temp.min)}°
                </span>
                <div className="w-20 h-1.5 rounded-full bg-muted overflow-hidden hidden md:block">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-400 via-orange-400 to-orange-600"
                    style={{
                      width: `${Math.max(20, ((day.temp.max - day.temp.min) / 30) * 100)}%`,
                      marginLeft: `${Math.max(0, (day.temp.min / 50) * 100)}%`,
                    }}
                  />
                </div>
                <span className="text-sm font-medium w-8 text-right">
                  {Math.round(day.temp.max)}°
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
