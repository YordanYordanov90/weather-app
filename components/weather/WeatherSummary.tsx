"use client";

import { useState, useCallback } from "react";
import { Sparkles, RefreshCw } from "lucide-react";

interface WeatherSummaryProps {
  weather: {
    current: {
      temp: number;
      feels_like: number;
      humidity: number;
      wind_speed: number;
      visibility: number;
      weather: { description: string }[];
    };
    daily: {
      temp: { max: number; min: number };
      summary?: string;
      weather: { description: string }[];
    }[];
    alerts?: { event: string; description?: string }[];
  };
  location: string;
  unit: string;
}

export default function WeatherSummary({ weather, location, unit }: WeatherSummaryProps) {
  const [completion, setCompletion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = useCallback(async () => {
    setIsLoading(true);
    setCompletion("");
    setError("");

    try {
      const res = await fetch("/api/weather-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weather, location, unit }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        setError(errData?.error || `API error (${res.status})`);
        setIsLoading(false);
        return;
      }

      if (!res.body) {
        setError("No response stream");
        setIsLoading(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let text = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
        setCompletion(text);
      }

      setIsLoading(false);
    } catch {
      setError("Failed to connect to AI service");
      setIsLoading(false);
    }
  }, [weather, location, unit]);

  return (
    <div className="bg-card/80 backdrop-blur-sm text-card-foreground rounded-xl border shadow-sm p-5 mt-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-gradient-to-br from-violet-500/20 to-purple-600/20">
            <Sparkles className="h-4 w-4 text-violet-400" />
          </div>
          <h3 className="font-bold text-sm">AI Weather Summary</h3>
          {/* <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
            Gemini / GPT-4o
          </span> */}
        </div>
        <button
          onClick={generate}
          disabled={isLoading}
          className="p-1.5 rounded-md hover:bg-muted transition-colors disabled:opacity-50"
          title={completion ? "Regenerate summary" : "Generate summary"}
          aria-label={completion ? "Regenerate AI summary" : "Generate AI summary"}
        >
          <RefreshCw className={`h-3.5 w-3.5 text-muted-foreground ${isLoading ? "animate-spin" : ""}`} />
        </button>
      </div>

      <div className="text-sm text-muted-foreground leading-relaxed min-h-[40px]">
        {error ? (
          <p className="text-orange-400/80">
            {error.includes("429") || error.includes("Too") ? (
              <>Rate limit reached — wait a minute and try again.</>
            ) : (
              <>Unable to generate summary: {error}</>
            )}
          </p>
        ) : isLoading && !completion ? (
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
            <span className="text-xs">Generating summary...</span>
          </div>
        ) : completion ? (
          <p>
            {completion}
            {isLoading && <span className="inline-block w-1.5 h-4 bg-violet-400/60 ml-0.5 animate-pulse align-middle" />}
          </p>
        ) : (
          <button
            onClick={generate}
            className="flex items-center gap-2 text-violet-400 hover:text-violet-300 transition-colors cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="text-xs font-medium">Click to generate an AI weather summary</span>
          </button>
        )}
      </div>
    </div>
  );
}
