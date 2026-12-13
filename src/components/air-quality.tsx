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

const POLLUTANTS = [
  { key: "pm2_5", label: "PM2.5" },
  { key: "pm10", label: "PM10" },
  { key: "o3", label: "O₃" },
  { key: "no2", label: "NO₂" },
] as const;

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

  return (
    <div className="flex flex-1 flex-col">
      <p className="flex items-baseline gap-2">
        <span className="font-display text-2xl font-semibold">{level.label}</span>
        <span className="tabular text-sm text-muted-foreground">Index {index} of 5</span>
      </p>
      <p className="mt-1 text-sm text-muted-foreground">{level.advice}</p>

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

      <dl className="tabular mt-auto grid grid-cols-4 border-t pt-3 max-lg:mt-5">
        {POLLUTANTS.map((p, i) => (
          <div key={p.key} className={cn(i > 0 && "border-l pl-3")}>
            <dt className="label">{p.label}</dt>
            <dd className="mt-0.5 font-medium">{Math.round(entry.components[p.key])}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
