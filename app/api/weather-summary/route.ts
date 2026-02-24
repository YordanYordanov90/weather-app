import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";

export async function POST(req: Request) {
  try {
    const { weather, location, unit } = await req.json();

    const tempUnit = unit === "imperial" ? "°F" : "°C";
    const speedUnit = unit === "imperial" ? "mph" : "m/s";

    const prompt = `You are a friendly, concise weather assistant for the app "Cloudcast". Generate a 2-3 sentence weather summary based on this data. Be conversational and include one practical tip (e.g., clothing, umbrella, sunscreen). Do NOT use markdown formatting — just plain text.

Location: ${location}
Current conditions: ${weather.current.weather[0].description}, ${Math.round(weather.current.temp)}${tempUnit}
Feels like: ${Math.round(weather.current.feels_like)}${tempUnit}
Humidity: ${weather.current.humidity}%
Wind: ${weather.current.wind_speed} ${speedUnit}
Visibility: ${Math.round(weather.current.visibility / 1000)} km
Today's high: ${Math.round(weather.daily[0].temp.max)}${tempUnit}, Low: ${Math.round(weather.daily[0].temp.min)}${tempUnit}
Today's summary: ${weather.daily[0].summary || "N/A"}
Tomorrow: ${weather.daily[1]?.weather[0]?.description || "N/A"}, High ${Math.round(weather.daily[1]?.temp?.max)}${tempUnit}
${weather.alerts?.length > 0 ? `⚠️ Active alert: ${weather.alerts[0].event} — ${weather.alerts[0].description?.slice(0, 150)}` : "No active weather alerts."}`;

    const result = streamText({
      model: openai("gpt-4o-mini"),
      prompt,
      maxRetries: 0,
    });

    return result.toTextStreamResponse();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("[weather-summary] Error:", message);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
