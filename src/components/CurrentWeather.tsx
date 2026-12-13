import type { CurrentWeatherProps } from "@/api/type";
import { Navigation } from "lucide-react";
import { useUnits } from "@/context/units-provider";
import { useNow } from "@/hooks/use-now";
import { formatLocal, ribbonColor, windDirection } from "@/lib/weather";
import WeatherIcon from "./weather-icon";

/**
 * The hero. Sits directly on the page (no card): place, the big numeral,
 * the condition, today's reading on the temperature ribbon, and a ruled
 * row of facts.
 */
const CurrentWeather = ({
  data,
  locationName,
  isCurrentLocation,
  range,
  today,
  outlook,
  nextPop,
  actions,
}: CurrentWeatherProps) => {
  const now = useNow();
  const { temp, tempValue, tempUnit, speed } = useUnits();
  // Rounded in the display unit, so "2° warmer" matches the numbers shown.
  const delta = (a: number, b: number) => Math.round(tempValue(a)) - Math.round(tempValue(b));
  const {
    weather: [condition],
    main: { temp: t, feels_like, temp_min, temp_max, humidity },
    wind,
  } = data;

  const name = locationName?.name || data.name;
  const region = [locationName?.state, locationName?.country || data.sys.country]
    .filter(Boolean)
    .join(", ");
  const localTime = formatLocal(now / 1000, data.timezone, "EEEE h:mm a");

  // Position of "now" on the forecast range, for the ribbon marker.
  const high = today?.max ?? temp_max;
  const low = today?.min ?? temp_min;
  const lo = Math.min(range?.min ?? temp_min, t);
  const hi = Math.max(range?.max ?? temp_max, t);
  const pos = ((t - lo) / Math.max(hi - lo, 1)) * 100;

  return (
    <section aria-labelledby="place-name" className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="label flex items-center gap-1.5">
            {isCurrentLocation && <Navigation className="size-3 fill-current" aria-hidden />}
            {isCurrentLocation ? "Your location" : "Showing"} · {localTime}
          </p>
          <h1 id="place-name" className="mt-1.5 truncate text-3xl font-semibold sm:text-[2.75rem] sm:leading-[1.05]">
            {name}
          </h1>
          {region && <p className="mt-1 text-sm text-muted-foreground">{region}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2 pt-1">{actions}</div>}
      </div>

      <div className="grid grid-cols-1 items-end gap-x-12 gap-y-6 sm:grid-cols-[max-content_minmax(16rem,22rem)] sm:justify-start lg:grid-cols-[max-content_minmax(16rem,22rem)_minmax(0,1fr)]">
        <p className="numeral flex items-start text-[7rem] sm:text-[9.5rem]" aria-label={`${Math.round(tempValue(t))} ${tempUnit}`}>
          {Math.round(tempValue(t))}
          <span className="mt-[0.12em] ml-1 text-[0.32em] font-light tracking-normal text-muted-foreground">
            {tempUnit}
          </span>
        </p>

        <div className="space-y-4 pb-2">
          <div className="flex items-center gap-3">
            <WeatherIcon iconCode={condition.icon} size={36} />
            <div>
              <p className="text-lg leading-tight font-medium first-letter:uppercase">
                {condition.description}
              </p>
              <p className="tabular text-sm text-muted-foreground">
                Feels like {temp(feels_like)}
              </p>
            </div>
          </div>

          {/* Signature: today's reading on the temperature ribbon */}
          <div>
            <div className="relative h-1.5 rounded-full" aria-hidden>
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  backgroundImage: `linear-gradient(90deg, ${ribbonColor(lo)}, ${ribbonColor((lo + hi) / 2)}, ${ribbonColor(hi)})`,
                }}
              />
              <span
                className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-background bg-foreground"
                style={{ left: `${pos}%` }}
              />
            </div>
            <div className="tabular mt-1.5 flex justify-between text-xs text-muted-foreground">
              <span>{temp(lo)}</span>
              <span>{range ? `${range.days}-day range` : "Today"}</span>
              <span>{temp(hi)}</span>
            </div>
          </div>
        </div>

        {outlook && (
          <div className="pb-2 sm:col-span-full lg:col-span-1 lg:max-w-xs lg:justify-self-end lg:border-l lg:pl-8">
            <p className="label">Outlook</p>
            <p className="mt-1.5 leading-relaxed text-pretty">
              {outlook.precip}
              {outlook.tomorrow && (
                <>
                  {" "}
                  Tomorrow reaches {temp(outlook.tomorrow.max)},{" "}
                  {comparison(delta(outlook.tomorrow.max, outlook.tomorrow.todayMax))}.
                </>
              )}
            </p>
          </div>
        )}
      </div>

      <dl className="tabular grid grid-cols-2 border-t sm:grid-cols-4">
        <Fact label="High / Low">
          {temp(high)} <span className="text-muted-foreground">/ {temp(low)}</span>
        </Fact>
        <Fact label="Chance of rain">{nextPop !== undefined ? `${nextPop}%` : "—"}</Fact>
        <Fact label="Humidity">{humidity}%</Fact>
        <Fact label="Wind">
          <span className="inline-flex items-center gap-1.5">
            <Navigation
              className="size-3.5 text-muted-foreground"
              style={{ transform: `rotate(${wind.deg + 180}deg)` }}
              aria-hidden
            />
            {speed(wind.speed)}
            <span className="text-muted-foreground">{windDirection(wind.deg)}</span>
          </span>
        </Fact>
      </dl>
    </section>
  );
};

function comparison(diff: number) {
  if (diff === 0) return "about the same as today";
  const n = Math.abs(diff);
  return `${n}° ${diff > 0 ? "warmer" : "cooler"} than today`;
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-b py-4 pr-4 odd:pr-4 sm:border-b-0 sm:not-first:border-l sm:not-first:pl-5 max-sm:even:border-l max-sm:even:pl-4">
      <dt className="label">{label}</dt>
      <dd className="mt-1 text-lg font-medium">{children}</dd>
    </div>
  );
}

export default CurrentWeather;
