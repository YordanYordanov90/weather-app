"use client";

import { format } from "date-fns";
import { Sunrise, Sunset } from "lucide-react";

interface SunMoonWidgetProps {
  sunrise: number;
  sunset: number;
  currentTime: number;
  moonPhase: number;
  moonrise: number;
  moonset: number;
  timezoneOffset: number;
}

function getMoonPhaseName(phase: number): string {
  if (phase === 0 || phase === 1) return "New Moon";
  if (phase < 0.25) return "Waxing Crescent";
  if (phase === 0.25) return "First Quarter";
  if (phase < 0.5) return "Waxing Gibbous";
  if (phase === 0.5) return "Full Moon";
  if (phase < 0.75) return "Waning Gibbous";
  if (phase === 0.75) return "Last Quarter";
  return "Waning Crescent";
}

function getMoonEmoji(phase: number): string {
  if (phase === 0 || phase === 1) return "🌑";
  if (phase < 0.25) return "🌒";
  if (phase === 0.25) return "🌓";
  if (phase < 0.5) return "🌔";
  if (phase === 0.5) return "🌕";
  if (phase < 0.75) return "🌖";
  if (phase === 0.75) return "🌗";
  return "🌘";
}

export default function SunMoonWidget({
  sunrise,
  sunset,
  currentTime,
  moonPhase,
  moonrise,
  moonset,
  timezoneOffset,
}: SunMoonWidgetProps) {
  const totalDaylight = sunset - sunrise;
  const elapsed = currentTime - sunrise;
  const isDaytime = currentTime >= sunrise && currentTime <= sunset;
  const progress = isDaytime ? Math.max(0, Math.min(1, elapsed / totalDaylight)) : currentTime < sunrise ? 0 : 1;

  // Calculate sun position on the arc
  // Arc goes from left to right with peak at top
  const angle = Math.PI * (1 - progress); // π to 0
  const arcCenterX = 50;
  const arcCenterY = 75;
  const arcRadiusX = 42;
  const arcRadiusY = 38;
  const sunX = arcCenterX + arcRadiusX * Math.cos(angle);
  const sunY = arcCenterY - arcRadiusY * Math.sin(angle);

  // Hours of daylight
  const daylightHours = Math.floor(totalDaylight / 3600);
  const daylightMinutes = Math.floor((totalDaylight % 3600) / 60);

  // Time until sunset or sunrise
  let timeUntilLabel = "";
  let timeUntilValue = "";
  if (isDaytime) {
    const remaining = sunset - currentTime;
    const h = Math.floor(remaining / 3600);
    const m = Math.floor((remaining % 3600) / 60);
    timeUntilLabel = "Sunset in";
    timeUntilValue = h > 0 ? `${h}h ${m}m` : `${m}m`;
  } else {
    const nextSunrise = currentTime < sunrise ? sunrise : sunrise + 86400;
    const remaining = nextSunrise - currentTime;
    const h = Math.floor(remaining / 3600);
    const m = Math.floor((remaining % 3600) / 60);
    timeUntilLabel = "Sunrise in";
    timeUntilValue = h > 0 ? `${h}h ${m}m` : `${m}m`;
  }

  // Format times with timezone offset
  const formatTime = (timestamp: number) => {
    const date = new Date((timestamp + timezoneOffset) * 1000);
    return format(date, "h:mm a");
  };

  const sunriseTime = formatTime(sunrise);
  const sunsetTime = formatTime(sunset);
  const moonriseTime = moonrise ? formatTime(moonrise) : "—";
  const moonsetTime = moonset ? formatTime(moonset) : "—";

  return (
    <div className="bg-card text-card-foreground rounded-xl border shadow-sm overflow-hidden">
      {/* Sun Section */}
      <div className="p-6 pb-2">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg">Sun & Moon</h3>
          <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
            {daylightHours}h {daylightMinutes}m daylight
          </span>
        </div>

        {/* Sun Arc SVG */}
        <div className="relative w-full aspect-[2/1] max-h-[160px]">
          <svg viewBox="0 0 100 55" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
            {/* Horizon line */}
            <line
              x1="5" y1={arcCenterY - 0.5}
              x2="95" y2={arcCenterY - 0.5}
              stroke="var(--color-border)"
              strokeWidth="0.3"
            />

            {/* Arc path (dashed, full arc) */}
            <path
              d={`M ${arcCenterX - arcRadiusX} ${arcCenterY} A ${arcRadiusX} ${arcRadiusY} 0 0 1 ${arcCenterX + arcRadiusX} ${arcCenterY}`}
              fill="none"
              stroke="var(--color-muted-foreground)"
              strokeWidth="0.4"
              strokeDasharray="2 1.5"
              opacity="0.3"
            />

            {/* Arc path (solid, progress) */}
            {isDaytime && progress > 0 && (
              <path
                d={`M ${arcCenterX - arcRadiusX} ${arcCenterY} A ${arcRadiusX} ${arcRadiusY} 0 0 1 ${sunX} ${sunY}`}
                fill="none"
                stroke="#ea580c"
                strokeWidth="0.6"
                strokeLinecap="round"
              />
            )}

            {/* Sun glow */}
            {isDaytime && (
              <>
                <defs>
                  <radialGradient id="sunGlow">
                    <stop offset="0%" stopColor="#ea580c" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle cx={sunX} cy={sunY} r="6" fill="url(#sunGlow)" />
              </>
            )}

            {/* Sun circle */}
            <circle
              cx={sunX}
              cy={sunY}
              r="2.5"
              fill={isDaytime ? "#ea580c" : "var(--color-muted-foreground)"}
              stroke={isDaytime ? "#ea580c" : "var(--color-muted-foreground)"}
              strokeWidth="0.3"
              opacity={isDaytime ? 1 : 0.5}
            />

            {/* Sunrise icon area */}
            <g opacity="0.7">
              <text x={arcCenterX - arcRadiusX} y={arcCenterY + 6} fontSize="3" fill="var(--color-muted-foreground)" textAnchor="middle">
                ↑
              </text>
            </g>

            {/* Sunset icon area */}
            <g opacity="0.7">
              <text x={arcCenterX + arcRadiusX} y={arcCenterY + 6} fontSize="3" fill="var(--color-muted-foreground)" textAnchor="middle">
                ↓
              </text>
            </g>
          </svg>
        </div>

        {/* Sunrise / Sunset times */}
        <div className="flex items-center justify-between px-2 -mt-1">
          <div className="flex items-center gap-1.5 text-sm">
            <Sunrise className="h-4 w-4 text-orange-400" />
            <span className="text-muted-foreground">{sunriseTime}</span>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground">{timeUntilLabel}</p>
            <p className="text-sm font-semibold text-orange-500">{timeUntilValue}</p>
          </div>
          <div className="flex items-center gap-1.5 text-sm">
            <Sunset className="h-4 w-4 text-orange-600" />
            <span className="text-muted-foreground">{sunsetTime}</span>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-border/50 mx-6" />

      {/* Moon Section */}
      <div className="p-6 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{getMoonEmoji(moonPhase)}</span>
            <div>
              <p className="font-medium text-sm">{getMoonPhaseName(moonPhase)}</p>
              <p className="text-xs text-muted-foreground">
                Illumination: {Math.round(moonPhase <= 0.5 ? moonPhase * 200 : (1 - moonPhase) * 200)}%
              </p>
            </div>
          </div>
          <div className="text-right text-xs text-muted-foreground space-y-1">
            <p>Moonrise: {moonriseTime}</p>
            <p>Moonset: {moonsetTime}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
