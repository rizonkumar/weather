import {
  Cloud,
  CloudRain,
  Droplets,
  Eye,
  Gauge,
  Navigation,
  Sunrise,
  Sunset,
  Sun,
  Thermometer,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { WeatherData } from "@/api/type";
import { Panel } from "@/components/panel";
import { cn } from "@/lib/utils";
import { useUnits } from "@/context/units-provider";
import { useNow } from "@/hooks/use-now";
import {
  daylightProgress,
  durationLabel,
  formatLocal,
  uvText,
  windDirection,
} from "@/lib/weather";

interface WeatherDetailsProps {
  data: WeatherData;
  /** UV index right now (Open-Meteo); the tile is hidden without it. */
  uv?: number;
  /** Rain expected over the whole of today, mm. */
  rainToday?: number;
  className?: string;
}

/** Magnus approximation, good to ±0.4 °C for normal weather. */
const dewPoint = (t: number, rh: number) => {
  const a = 17.62;
  const b = 243.12;
  const g = Math.log(Math.max(rh, 1) / 100) + (a * t) / (b + t);
  return (b * g) / (a - g);
};

const visibilityText = (m?: number) => {
  if (m === undefined) return "No data";
  if (m >= 10000) return "Excellent";
  if (m >= 5000) return "Clear";
  if (m >= 2000) return "Light haze";
  if (m >= 1000) return "Hazy";
  return "Foggy";
};

const cloudText = (c?: number) => {
  if (c === undefined) return "No data";
  if (c <= 10) return "Clear skies";
  if (c <= 30) return "Mostly clear";
  if (c <= 60) return "Partly cloudy";
  if (c <= 90) return "Mostly cloudy";
  return "Overcast";
};

const humidityText = (h: number) =>
  h < 30 ? "Dry" : h < 60 ? "Comfortable" : h < 80 ? "Humid" : "Very humid";

const pressureText = (p: number) =>
  p < 1000 ? "Low — unsettled" : p > 1022 ? "High — settled" : "Normal";

const WeatherDetails = ({ data, uv, rainToday, className }: WeatherDetailsProps) => {
  const { speed, distance, tempWithUnit, precip } = useUnits();
  const { wind, main, sys, visibility, clouds, timezone } = data;

  const now = useNow(60_000) / 1000;
  const progress = daylightProgress(now, sys.sunrise, sys.sunset);
  const isDay = now >= sys.sunrise && now <= sys.sunset;

  const tiles: {
    title: string;
    value: string;
    hint: string;
    icon: LucideIcon;
    iconStyle?: React.CSSProperties;
  }[] = [
    {
      title: "Wind",
      value: speed(wind.speed),
      hint: `From ${windDirection(wind.deg)}${wind.gust ? ` · gusts ${speed(wind.gust)}` : ""}`,
      icon: Navigation,
      iconStyle: { transform: `rotate(${wind.deg + 180}deg)` },
    },
    {
      title: "Humidity",
      value: `${main.humidity}%`,
      hint: humidityText(main.humidity),
      icon: Droplets,
    },
    {
      title: "Dew point",
      value: tempWithUnit(dewPoint(main.temp, main.humidity)),
      hint: "Air saturation temperature",
      icon: Thermometer,
    },
    {
      title: "Pressure",
      value: `${main.pressure} hPa`,
      hint: pressureText(main.pressure),
      icon: Gauge,
    },
    {
      title: "Visibility",
      value: visibility !== undefined ? distance(visibility) : "—",
      hint: visibilityText(visibility),
      icon: Eye,
    },
    {
      title: "Cloud cover",
      value: clouds ? `${clouds.all}%` : "—",
      hint: cloudText(clouds?.all),
      icon: Cloud,
    },
    ...(uv !== undefined
      ? [{ title: "UV index", value: String(Math.round(uv)), hint: uvText(uv), icon: Sun }]
      : []),
    ...(rainToday !== undefined
      ? [
          {
            title: "Rest of today",
            value: rainToday >= 0.1 ? precip(rainToday) : "None",
            hint: rainToday >= 0.1 ? "Rain expected" : "Staying dry",
            icon: CloudRain,
          },
        ]
      : []),
  ];

  return (
    <Panel className={className} title="Conditions" meta="Right now">
      {/* Daylight */}
      <div>
        <div className="tabular flex items-end justify-between text-sm">
          <div>
            <p className="label flex items-center gap-1.5">
              <Sunrise className="size-3.5" aria-hidden /> Sunrise
            </p>
            <p className="mt-0.5 text-lg font-medium">{formatLocal(sys.sunrise, timezone, "h:mm a")}</p>
          </div>
          <p className="pb-1 text-xs text-muted-foreground">
            {durationLabel(sys.sunset - sys.sunrise)} of daylight
          </p>
          <div className="text-right">
            <p className="label flex items-center justify-end gap-1.5">
              Sunset <Sunset className="size-3.5" aria-hidden />
            </p>
            <p className="mt-0.5 text-lg font-medium">{formatLocal(sys.sunset, timezone, "h:mm a")}</p>
          </div>
        </div>
        <div
          className="relative mt-3 h-1 rounded-full bg-surface-2"
          role="progressbar"
          aria-label="Daylight elapsed"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
        >
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-ember/70"
            style={{ width: `${progress * 100}%` }}
          />
          {isDay && (
            <span
              className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-ember"
              style={{ left: `${progress * 100}%` }}
            />
          )}
        </div>
      </div>

      <dl className="tabular mt-5 grid grid-cols-2 border-t">
        {tiles.map((tile, i) => (
          <div
            key={tile.title}
            className={cn("border-b py-3.5", i % 2 === 1 ? "border-l pl-4" : "pr-4", i >= tiles.length - 2 && "border-b-0 pb-0")}
          >
            <dt className="label flex items-center gap-1.5">
              <tile.icon className="size-3.5" style={tile.iconStyle} aria-hidden />
              {tile.title}
            </dt>
            <dd className="mt-1 text-lg font-medium">{tile.value}</dd>
            <dd className="text-xs text-muted-foreground">{tile.hint}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
};

export default WeatherDetails;
