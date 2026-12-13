import { TriangleAlert } from "lucide-react";
import { useUnits } from "@/context/units-provider";
import { AQI_LEVELS } from "@/lib/weather";
import type { Alert } from "@/lib/alerts";

/**
 * Forecast-based heads-ups under the hero. Only rendered when there is
 * something to say, and worded so it is never mistaken for an official warning.
 */
export function WeatherAlerts({ alerts }: { alerts: Alert[] }) {
  const { temp, speed, precip } = useUnits();
  if (alerts.length === 0) return null;

  const message = (a: Alert) => {
    switch (a.kind) {
      case "storm":
        return `Thunderstorms possible ${a.when}`;
      case "snow":
        return `Snow likely ${a.when}`;
      case "wind":
        return `Gusts up to ${speed(a.value)} ${a.when}`;
      case "rain":
        return `Heavy rain ${a.when}, about ${precip(Math.round(a.value))}`;
      case "frost":
        return `Frost likely ${a.when}, down to ${temp(a.value)}`;
      case "heat":
        return `Hot ${a.when}, up to ${temp(a.value)}`;
      case "air":
        return `Air quality turns ${AQI_LEVELS[a.value - 1].label.toLowerCase()} ${a.when}`;
      case "uv":
        return `High UV ${a.when}, index ${Math.round(a.value)}`;
    }
  };

  return (
    <section
      aria-labelledby="heads-up"
      className="flex flex-col gap-x-6 gap-y-2 rounded-xl border bg-surface px-4 py-3 sm:flex-row sm:items-center sm:px-5"
    >
      <h2 id="heads-up" className="flex shrink-0 items-center gap-2 text-sm font-semibold">
        <TriangleAlert className="size-4 text-warning" strokeWidth={1.75} aria-hidden />
        Heads-up
      </h2>
      <ul className="flex flex-1 flex-col gap-1 text-sm sm:flex-row sm:flex-wrap sm:gap-x-5">
        {alerts.map((a) => (
          <li key={a.kind} className="first-letter:uppercase">
            {message(a)}
          </li>
        ))}
      </ul>
      <p className="shrink-0 text-xs text-muted-foreground">From the forecast, not an official warning</p>
    </section>
  );
}
