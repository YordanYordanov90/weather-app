"use client";

import { HourlyWeather } from "@/types/weather";
import { format } from "date-fns";
import Image from "next/image";

export default function HourlyCards({ hourly }: { hourly: HourlyWeather[] }) {
  const hours = hourly.slice(0, 25);

  return (
    <div className="bg-card text-card-foreground rounded-xl border shadow-sm p-5">
      <h3 className="font-bold text-lg mb-4">Next 24 Hours</h3>
      <div
        className="flex gap-2 overflow-x-auto pb-3 scrollbar-thin"
        role="list"
        aria-label="Hourly weather forecast"
      >
        {hours.map((h, i) => {
          const date = new Date(h.dt * 1000);
          const iconUrl = `https://openweathermap.org/img/wn/${h.weather[0].icon}@2x.png`;
          const isNow = i === 0;
          const rainChance = Math.round(h.pop * 100);

          return (
            <div
              key={h.dt}
              className={`flex flex-col items-center gap-1.5 rounded-xl px-3 py-3 min-w-[72px] shrink-0 transition-colors ${
                isNow
                  ? "bg-orange-600/15 border border-orange-500/30"
                  : "hover:bg-muted/40"
              }`}
              role="listitem"
              aria-label={`${isNow ? "Now" : format(date, "ha")}: ${Math.round(h.temp)}°, ${h.weather[0].description}`}
            >
              {/* Time */}
              <span className={`text-xs font-medium ${isNow ? "text-orange-500" : "text-muted-foreground"}`}>
                {isNow ? "Now" : format(date, "ha")}
              </span>

              {/* Icon */}
              <Image
                src={iconUrl}
                alt={h.weather[0].description}
                width={36}
                height={36}
                className="shrink-0"
              />

              {/* Temp */}
              <span className={`text-sm font-semibold ${isNow ? "text-foreground" : ""}`}>
                {Math.round(h.temp)}°
              </span>

              {/* Rain chance */}
              {rainChance > 0 && (
                <span className="text-[10px] text-blue-400 font-medium flex items-center gap-0.5">
                  <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0L12 2.69z" />
                  </svg>
                  {rainChance}%
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
