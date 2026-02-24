import { OneCallResponse } from "@/types/weather";

export async function getWeatherData(
  lat: number,
  lon: number,
  unit: "metric" | "imperial" = "metric"
): Promise<OneCallResponse> {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENWEATHER_API_KEY is not defined in environment variables");
  }

  const url = `https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lon}&appid=${apiKey}&units=${unit}`;

  const res = await fetch(url, { next: { revalidate: 3600 } }); // Cache for 1 hour
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ message: "Unknown error" }));
    throw new Error(`Failed to fetch weather: ${res.status} ${res.statusText} - ${errorData.message}`);
  }
  return res.json();
}