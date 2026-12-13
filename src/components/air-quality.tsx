import type { AirPollutionData } from "@/api/type";
import { Panel } from "@/components/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { AQI_LEVELS, aqiLevel } from "@/lib/weather";

interface AirQualityProps {
  data?: AirPollutionData;
  isLoading?: boolean;
  className?: string;
}

/**
 * OpenWeather's own breakpoints (μg/m³): the lower bound of Fair, Moderate,
 * Poor and Very poor. The overall index is the worst of these.
 */
const POLLUTANTS = [
  { key: "pm2_5", label: "PM2.5", name: "fine particles (PM2.5)", steps: [10, 25, 50, 75] },
  { key: "pm10", label: "PM10", name: "coarse particles (PM10)", steps: [20, 50, 100, 200] },
  { key: "o3", label: "O₃", name: "ozone", steps: [60, 100, 140, 180] },
  { key: "no2", label: "NO₂", name: "nitrogen dioxide", steps: [40, 70, 150, 200] },
] as const;

/** 0 = Good … 4 = Very poor */
const stepOf = (value: number, steps: readonly number[]) =>
  steps.filter((s) => value >= s).length;

export function AirQuality({ data, isLoading, className }: AirQualityProps) {
  const entry = data?.list[0];

  return (
    <Panel className={className} bodyClassName="flex flex-col" title="Air quality" meta="μg/m³">
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-7 w-28" />
          <Skeleton className="h-1.5 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : !entry ? (
        <p className="text-sm text-muted-foreground">No air quality data for this location.</p>
      ) : (
        <AirQualityBody entry={entry} />
      )}
    </Panel>
  );
}

function AirQualityBody({ entry }: { entry: AirPollutionData["list"][number] }) {
  const index = Math.min(Math.max(entry.main.aqi, 1), 5);
  const level = aqiLevel(index);
  const readings = POLLUTANTS.map((p) => {
    const value = entry.components[p.key];
    const step = stepOf(value, p.steps);
    // Bar runs from 0 to the start of "Very poor".
    const fill = Math.min(Math.max((value / p.steps[3]) * 100, 2), 100);
    return { ...p, value: Math.round(value), step, fill };
  });
  const worst = readings.reduce((a, b) => (b.step > a.step ? b : a));

  return (
    <div className="flex flex-1 flex-col">
      <p className="flex items-baseline gap-2">
        <span className="font-display text-2xl font-semibold">{level.label}</span>
        <span className="tabular text-sm text-muted-foreground">Index {index} of 5</span>
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        {level.advice}
        {worst.step > 0 && <> Mostly from {worst.name}.</>}
      </p>

      {/* Five-step scale; the current step is labelled and raised, not only coloured. */}
      <ol className="mt-4 mb-5 grid grid-cols-5 gap-1" aria-label="Air quality scale">
        {AQI_LEVELS.map((l, i) => {
          const active = i + 1 === index;
          return (
            <li key={l.label} className="space-y-1.5" aria-current={active ? "step" : undefined}>
              <span
                className={cn("block rounded-full", active ? "h-2" : "h-1 opacity-45")}
                style={{ backgroundColor: l.tone }}
              />
              <span
                className={cn(
                  "block truncate text-[11px]",
                  active ? "font-medium text-foreground" : "text-muted-foreground",
                )}
              >
                {l.label}
              </span>
            </li>
          );
        })}
      </ol>

      <ul className="tabular mt-auto divide-y border-t max-lg:mt-1">
        {readings.map((r) => (
          <li key={r.key} className="grid grid-cols-[3.25rem_minmax(0,1fr)_2.5rem_4.5rem] items-center gap-3 py-2.5 text-sm">
            <span className="text-muted-foreground">{r.label}</span>
            <span className="relative h-1 rounded-full bg-muted" aria-hidden>
              <span
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ width: `${r.fill}%`, backgroundColor: AQI_LEVELS[r.step].tone }}
              />
            </span>
            <span className="text-right font-medium">{r.value}</span>
            <span className="text-xs text-muted-foreground">{AQI_LEVELS[r.step].label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
