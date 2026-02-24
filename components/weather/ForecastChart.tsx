"use client";

import { useState } from "react";
import { HourlyWeather } from "@/types/weather";
import { format } from "date-fns";
import { Area, AreaChart, Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type TabValue = "overview" | "precipitation" | "wind" | "humidity" | "clouds" | "pressure" | "uv" | "visibility" | "feelsLike";

interface TabConfig {
  label: string;
  color: string;
  gradientId: string;
  unit: string;
  chartType?: "bar" | "area";
  yDomain?: [number | string, number | string];
  dataKeys: { key: string; name: string; color: string; dashed?: boolean }[];
}

const TAB_CONFIG: Record<TabValue, TabConfig> = {
  overview: {
    label: "Overview",
    color: "#ea580c",
    gradientId: "colorTemp",
    unit: "°",
    dataKeys: [
      { key: "temp", name: "Temperature", color: "#ea580c" },
      { key: "feelsLike", name: "Feels Like", color: "#888", dashed: true },
    ],
  },
  precipitation: {
    label: "Precipitation",
    color: "#3b82f6",
    gradientId: "colorPrecip",
    unit: "%",
    chartType: "bar",
    yDomain: [0, 100],
    dataKeys: [
      { key: "pop", name: "Chance of Rain", color: "#3b82f6" },
    ],
  },
  wind: {
    label: "Wind",
    color: "#06b6d4",
    gradientId: "colorWind",
    unit: " m/s",
    dataKeys: [
      { key: "windSpeed", name: "Wind Speed", color: "#06b6d4" },
      { key: "windGust", name: "Wind Gust", color: "#888", dashed: true },
    ],
  },
  humidity: {
    label: "Humidity",
    color: "#8b5cf6",
    gradientId: "colorHumidity",
    unit: "%",
    yDomain: [0, 100],
    dataKeys: [
      { key: "humidity", name: "Humidity", color: "#8b5cf6" },
    ],
  },
  clouds: {
    label: "Cloud Cover",
    color: "#64748b",
    gradientId: "colorClouds",
    unit: "%",
    yDomain: [0, 100],
    dataKeys: [
      { key: "clouds", name: "Cloud Cover", color: "#64748b" },
    ],
  },
  pressure: {
    label: "Pressure",
    color: "#f59e0b",
    gradientId: "colorPressure",
    unit: " hPa",
    dataKeys: [
      { key: "pressure", name: "Pressure", color: "#f59e0b" },
    ],
  },
  uv: {
    label: "UV",
    color: "#f43f5e",
    gradientId: "colorUV",
    unit: "",
    yDomain: [0, "auto"],
    dataKeys: [
      { key: "uvi", name: "UV Index", color: "#f43f5e" },
    ],
  },
  visibility: {
    label: "Visibility",
    color: "#10b981",
    gradientId: "colorVisibility",
    unit: " km",
    dataKeys: [
      { key: "visibility", name: "Visibility", color: "#10b981" },
    ],
  },
  feelsLike: {
    label: "Feels Like",
    color: "#ec4899",
    gradientId: "colorFeelsLike",
    unit: "°",
    dataKeys: [
      { key: "feelsLike", name: "Feels Like", color: "#ec4899" },
      { key: "temp", name: "Actual Temp", color: "#888", dashed: true },
    ],
  },
};

export default function ForecastChart({ hourly }: { hourly: HourlyWeather[] }) {
  const [activeTab, setActiveTab] = useState<TabValue>("overview");

  // Prepare all data fields upfront
  const data = hourly.slice(0, 24).map((h) => ({
    time: format(new Date(h.dt * 1000), "ha"),
    temp: Math.round(h.temp),
    feelsLike: Math.round(h.feels_like),
    pop: Math.round(h.pop * 100),
    windSpeed: Math.round(h.wind_speed * 10) / 10,
    windGust: h.wind_gust ? Math.round(h.wind_gust * 10) / 10 : 0,
    humidity: h.humidity,
    clouds: h.clouds,
    pressure: h.pressure,
    uvi: Math.round(h.uvi * 10) / 10,
    visibility: Math.round((h.visibility / 1000) * 10) / 10,
  }));

  const config = TAB_CONFIG[activeTab];
  const isBarChart = config.chartType === "bar";

  return (
    <div className="bg-card text-card-foreground p-6 rounded-xl border shadow-sm col-span-12">
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
        <h3 className="font-bold text-lg shrink-0">Hourly</h3>
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-thin">
          {(Object.keys(TAB_CONFIG) as TabValue[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab
                  ? "bg-orange-600 text-white"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {TAB_CONFIG[tab].label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[250px] w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          {isBarChart ? (
            <BarChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id={config.gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={config.color} stopOpacity={0.7}/>
                  <stop offset="95%" stopColor={config.color} stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="time" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} 
                dy={10} 
                minTickGap={20}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} 
                tickFormatter={(value) => `${value}${config.unit}`}
                domain={config.yDomain}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: "var(--color-card)", borderColor: "var(--color-border)", borderRadius: "8px", color: "var(--color-card-foreground)" }}
                itemStyle={{ color: "var(--color-card-foreground)" }}
                formatter={(value: number | undefined) => [`${value ?? 0}${config.unit}`, config.dataKeys[0].name]}
              />
              <Bar 
                dataKey={config.dataKeys[0].key} 
                fill={`url(#${config.gradientId})`}
                radius={[4, 4, 0, 0]}
                name={config.dataKeys[0].name}
              />
            </BarChart>
          ) : (
            <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id={config.gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={config.color} stopOpacity={0.5}/>
                  <stop offset="95%" stopColor={config.color} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="time" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} 
                dy={10} 
                minTickGap={20}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} 
                tickFormatter={(value) => `${value}${config.unit}`}
                domain={config.yDomain}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: "var(--color-card)", borderColor: "var(--color-border)", borderRadius: "8px", color: "var(--color-card-foreground)" }}
                itemStyle={{ color: "var(--color-card-foreground)" }}
              />
              {config.dataKeys.map((dk) => (
                <Area 
                  key={dk.key}
                  type="monotone" 
                  dataKey={dk.key} 
                  stroke={dk.color} 
                  strokeWidth={dk.dashed ? 2 : 3}
                  strokeDasharray={dk.dashed ? "5 5" : undefined}
                  fillOpacity={dk.dashed ? 0 : 1} 
                  fill={dk.dashed ? "transparent" : `url(#${config.gradientId})`} 
                  name={dk.name}
                />
              ))}
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
      
      <div className="flex items-center gap-4 mt-4 text-xs text-muted-foreground">
        {config.dataKeys.map((dk) => (
          <div key={dk.key} className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: dk.color }}></div>
            <span>{dk.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
