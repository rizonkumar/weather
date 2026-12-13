import type { MeteoArchive } from "@/api/open-meteo";
import { Panel } from "@/components/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { useUnits } from "@/context/units-provider";
import { cn } from "@/lib/utils";
import { HISTORY_YEARS, summarizeHistory } from "@/lib/history";
import { ribbonColor } from "@/lib/weather";

interface HistoryCardProps {
  data?: MeteoArchive;
  isLoading?: boolean;
  isError?: boolean;
  /** Local date, YYYY-MM-DD. */
  todayKey: string;
  /** Long form of today's date, e.g. "December 13". */
  dateLabel: string;
  /** Today's forecast high and low, °C. */
  today?: { min: number; max: number };
  className?: string;
}

const CHART_HEIGHT = 128;

/**
 * Today against the same date in each of the last ten years: one range bar
 * per year on the temperature ribbon, with the usual high and low ruled across.
 */
export function HistoryCard({
  data,
  isLoading,
  isError,
  todayKey,
  dateLabel,
  today,
  className,
}: HistoryCardProps) {
  const { temp, tempValue } = useUnits();
  const summary = data ? summarizeHistory(data, todayKey) : null;

  return (
    <Panel
      className={className}
      title="This time of year"
      meta={`Last ${HISTORY_YEARS} years · ${dateLabel}`}
    >
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : isError || !summary ? (
        <p className="text-sm text-muted-foreground">
          Past weather for this place isn't available right now.
        </p>
      ) : (
        (() => {
          const bars = [
            ...summary.years.map((y) => ({ key: String(y.year), label: `’${String(y.year).slice(2)}`, ...y })),
            ...(today ? [{ key: "today", label: "Today", year: 0, rain: 0, ...today }] : []),
          ];
          const lo = Math.min(...bars.map((b) => b.min), summary.usualMin) - 1;
          const hi = Math.max(...bars.map((b) => b.max), summary.usualMax) + 1;
          const y = (c: number) => ((c - lo) / (hi - lo)) * CHART_HEIGHT;

          const diff = today
            ? Math.round(tempValue(today.max)) - Math.round(tempValue(summary.usualMax))
            : 0;
          const rainy = Math.round(summary.rainyShare * 10);

          return (
            <div className="space-y-5">
              <p className="text-pretty">
                {!today
                  ? `${dateLabel} usually reaches ${temp(summary.usualMax)} here.`
                  : Math.abs(diff) <= 1
                    ? `Today's high of ${temp(today.max)} is about usual for ${dateLabel}.`
                    : `Today's high of ${temp(today.max)} is ${Math.abs(diff)}° ${diff > 0 ? "warmer" : "colder"} than usual for ${dateLabel}.`}
              </p>

              <div>
              <p className="mb-3 flex items-center gap-2 text-xs text-muted-foreground" aria-hidden>
                <span className="w-5 border-t border-dashed border-muted-foreground/60" />
                Usual high and low · each bar is the day's low to high
              </p>
              <div className="relative" style={{ height: CHART_HEIGHT + 40 }}>
                {/* Usual high and low, ruled across the chart */}
                {[
                  { c: summary.usualMax, name: "Usual high" },
                  { c: summary.usualMin, name: "Usual low" },
                ].map((line) => (
                  <div
                    key={line.name}
                    className="pointer-events-none absolute inset-x-0 border-t border-dashed border-muted-foreground/40"
                    style={{ bottom: 22 + y(line.c) }}
                    aria-hidden
                  />
                ))}

                <ol className="absolute inset-0 grid grid-flow-col gap-1.5 [grid-auto-columns:1fr] sm:gap-2.5">
                  {bars.map((b) => {
                    const isToday = b.key === "today";
                    const bottom = y(b.min);
                    const height = Math.max(y(b.max) - bottom, 4);
                    return (
                      <li key={b.key} className="relative">
                        <span className="sr-only">
                          {isToday ? "Today" : b.year}: high {temp(b.max)}, low {temp(b.min)}
                        </span>
                        <span
                          className={cn(
                            "absolute left-1/2 w-2 -translate-x-1/2 rounded-full sm:w-3",
                            isToday && "ring-2 ring-foreground ring-offset-2 ring-offset-surface",
                          )}
                          style={{
                            bottom: 22 + bottom,
                            height,
                            backgroundImage: `linear-gradient(180deg, ${ribbonColor(b.max)}, ${ribbonColor(b.min)})`,
                          }}
                          aria-hidden
                        />
                        <span
                          className={cn(
                            "tabular absolute inset-x-0 text-center text-[11px]",
                            isToday ? "font-semibold text-foreground" : "text-muted-foreground",
                          )}
                          style={{ bottom: 22 + bottom + height + 4 }}
                          aria-hidden
                        >
                          {temp(b.max)}
                        </span>
                        <span
                          className={cn(
                            "tabular absolute inset-x-0 bottom-0 text-center text-[11px]",
                            isToday ? "font-semibold text-ember" : "text-muted-foreground",
                          )}
                          aria-hidden
                        >
                          {b.label}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>
              </div>

              <dl className="tabular grid grid-cols-2 border-t sm:grid-cols-4">
                <Fact label="Usual high / low">
                  {temp(summary.usualMax)} <span className="text-muted-foreground">/ {temp(summary.usualMin)}</span>
                </Fact>
                <Fact label="Warmest" hint={`in ${summary.warmest.year}`}>
                  {temp(summary.warmest.max)}
                </Fact>
                <Fact label="Coldest" hint={`in ${summary.coldest.year}`}>
                  {temp(summary.coldest.min)}
                </Fact>
                <Fact label="Rainy days">
                  {rainy} in 10
                </Fact>
              </dl>
            </div>
          );
        })()
      )}
    </Panel>
  );
}

function Fact({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="pt-3 pr-3 max-sm:nth-[n+3]:mt-3 max-sm:nth-[n+3]:border-t sm:not-first:border-l sm:not-first:pl-4 max-sm:even:border-l max-sm:even:pl-4">
      <dt className="label">{label}</dt>
      <dd className="mt-0.5 font-medium">
        {children}
        {hint && <span className="ml-1.5 text-xs font-normal text-muted-foreground">{hint}</span>}
      </dd>
    </div>
  );
}
