import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { ForecastData } from "@/api/type";
import { Panel } from "@/components/panel";
import WeatherIcon from "@/components/weather-icon";
import { useUnits } from "@/context/units-provider";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/lib/utils";
import { formatLocal, localDayKey, ribbonColor } from "@/lib/weather";
import { avg, groupByDay } from "@/lib/forecast";

interface WeatherForecastProps {
  data: ForecastData;
  /** Current reading, folded into today's range so it matches the hero. */
  current?: { dt: number; temp: number };
  className?: string;
}

const WeatherForecast = ({ data, current, className }: WeatherForecastProps) => {
  const [expanded, setExpanded] = useState<string | null>(null);
  const { temp, speed, precip } = useUnits();
  const now = useNow(60_000);
  const tz = data.city.timezone;
  const days = groupByDay(data, current);
  const todayKey = localDayKey(now / 1000, tz);

  const lo = Math.min(...days.map((d) => d.min));
  const hi = Math.max(...days.map((d) => d.max));
  const span = Math.max(hi - lo, 1);

  return (
    <Panel className={className} title="5-day forecast" meta={`${temp(lo)} – ${temp(hi)}`} bodyClassName="px-2 py-1 sm:px-2 sm:py-1">
      <ul className="divide-y">
        {days.map((day) => {
          const isOpen = expanded === day.key;
          const label = day.key === todayKey ? "Today" : formatLocal(day.date, tz, "EEEE");
          const condition = day.representative.weather[0];
          const left = ((day.min - lo) / span) * 100;
          const width = Math.max(((day.max - day.min) / span) * 100, 6);
          const pop = Math.round(day.pop * 100);

          return (
            <li key={day.key}>
              <button
                type="button"
                onClick={() => setExpanded(isOpen ? null : day.key)}
                aria-expanded={isOpen}
                aria-controls={`day-${day.key}`}
                className="grid min-h-14 w-full grid-cols-[3rem_1.5rem_2.25rem_1fr] items-center gap-2.5 rounded-md px-2 text-left transition-colors duration-150 hover:bg-surface-2 sm:grid-cols-[minmax(4.5rem,6rem)_1.5rem_2.75rem_1fr_1rem] sm:gap-4 sm:px-3"
              >
                <span className="truncate text-sm font-medium">
                  <span className="sm:hidden">{label === "Today" ? label : label.slice(0, 3)}</span>
                  <span className="max-sm:hidden">{label}</span>
                </span>
                <WeatherIcon iconCode={condition.icon} size={22} label={condition.description} />
                <span
                  className={cn("tabular text-right text-xs", pop >= 20 ? "text-rain" : "text-muted-foreground/60")}
                  aria-label={`${pop}% chance of rain`}
                >
                  {pop}%
                </span>
                <span className="tabular flex items-center gap-2 text-sm sm:gap-3">
                  <span className="w-8 text-right text-muted-foreground">{temp(day.min)}</span>
                  <span className="relative h-1 flex-1 rounded-full bg-surface-2" aria-hidden>
                    <span
                      className="absolute inset-y-0 rounded-full"
                      style={{
                        left: `${Math.min(left, 100 - width)}%`,
                        width: `${width}%`,
                        backgroundImage: `linear-gradient(90deg, ${ribbonColor(day.min)}, ${ribbonColor(day.max)})`,
                      }}
                    />
                  </span>
                  <span className="w-8 font-medium">{temp(day.max)}</span>
                </span>
                <ChevronDown
                  className={cn(
                    "size-4 text-muted-foreground transition-transform duration-200 max-sm:hidden",
                    isOpen && "rotate-180",
                  )}
                  aria-hidden
                />
              </button>

              {isOpen && (
                <div
                  id={`day-${day.key}`}
                  className="animate-in fade-in-0 slide-in-from-top-1 px-3 pt-1 pb-4 duration-200"
                >
                  <p className="mb-3 text-sm text-muted-foreground first-letter:uppercase">
                    {condition.description} on {formatLocal(day.date, tz, "MMMM d")}
                  </p>
                  <dl className="tabular grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-4">
                    <Stat label="Humidity" value={`${avg(day.humidity)}%`} />
                    <Stat label="Max wind" value={speed(day.wind)} />
                    <Stat label="Rain total" value={day.rain > 0 ? precip(day.rain) : "None"} />
                    <Stat label="Cloud cover" value={`${avg(day.clouds)}%`} />
                  </dl>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
};

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="label">{label}</dt>
      <dd className="mt-0.5 font-medium">{value}</dd>
    </div>
  );
}

export default WeatherForecast;
