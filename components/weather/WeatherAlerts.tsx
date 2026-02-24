"use client";

import { WeatherAlert } from "@/types/weather";
import { format } from "date-fns";
import { AlertTriangle, X } from "lucide-react";
import { useState } from "react";

export default function WeatherAlerts({ alerts }: { alerts?: WeatherAlert[] }) {
  const [dismissed, setDismissed] = useState<Set<number>>(new Set());

  if (!alerts || alerts.length === 0) return null;

  const activeAlerts = alerts.filter((_, i) => !dismissed.has(i));
  if (activeAlerts.length === 0) return null;

  return (
    <div className="space-y-3" role="alert" aria-label="Weather alerts">
      {alerts.map((alert, i) => {
        if (dismissed.has(i)) return null;

        return (
          <div
            key={`${alert.event}-${alert.start}`}
            className="relative bg-destructive/10 border border-destructive/30 rounded-xl p-4 flex gap-3 items-start"
          >
            <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-semibold text-sm text-destructive">{alert.event}</h4>
                <span className="text-xs text-muted-foreground">
                  {format(new Date(alert.start * 1000), "MMM d, h:mm a")} — {format(new Date(alert.end * 1000), "MMM d, h:mm a")}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {alert.description}
              </p>
              <p className="text-xs text-muted-foreground/70 mt-1">
                Source: {alert.sender_name}
              </p>
            </div>
            <button
              onClick={() => setDismissed((prev) => new Set(prev).add(i))}
              className="shrink-0 p-1 rounded-md hover:bg-destructive/10 transition-colors"
              aria-label={`Dismiss ${alert.event} alert`}
            >
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
