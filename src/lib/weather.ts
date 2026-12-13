import { format } from "date-fns";

export type Sky =
  | "clear-day"
  | "clear-night"
  | "clouds"
  | "rain"
  | "thunder"
  | "snow"
  | "mist";

/** Map an OpenWeather icon code ("01d", "10n", …) to a visual sky bucket. */
export function getSky(iconCode?: string): Sky {
  const code = iconCode?.slice(0, 2);
  const night = iconCode?.endsWith("n");
  switch (code) {
    case "01":
      return night ? "clear-night" : "clear-day";
    case "02":
      return night ? "clear-night" : "clouds";
    case "03":
    case "04":
      return "clouds";
    case "09":
    case "10":
      return "rain";
    case "11":
      return "thunder";
    case "13":
      return "snow";
    case "50":
      return "mist";
    default:
      return "clouds";
  }
}

/**
 * Format a unix timestamp in the *location's* local time, not the browser's.
 * OpenWeather gives the UTC offset of the location in seconds.
 */
export function formatLocal(
  unixSeconds: number,
  tzOffsetSeconds: number,
  pattern: string,
) {
  // Shift into the target offset, then cancel the browser's own offset so
  // date-fns (which formats in local time) prints the location's wall clock.
  const shifted = new Date((unixSeconds + tzOffsetSeconds) * 1000);
  const browserOffsetMs = shifted.getTimezoneOffset() * 60_000;
  return format(new Date(shifted.getTime() + browserOffsetMs), pattern);
}

/** "yyyy-MM-dd" in the location's local time; used to group forecasts by day. */
export const localDayKey = (unix: number, tz: number) =>
  formatLocal(unix, tz, "yyyy-MM-dd");

const DIRECTIONS = [
  "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
  "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
];

export function windDirection(degrees: number) {
  const normalized = ((degrees % 360) + 360) % 360;
  return DIRECTIONS[Math.round(normalized / 22.5) % 16];
}

export const AQI_LEVELS = [
  { label: "Good", tone: "oklch(0.72 0.17 150)", advice: "Air quality is great. Enjoy the outdoors." },
  { label: "Fair", tone: "oklch(0.8 0.15 115)", advice: "Acceptable for most people." },
  { label: "Moderate", tone: "oklch(0.8 0.15 80)", advice: "Sensitive groups should limit long outdoor exertion." },
  { label: "Poor", tone: "oklch(0.68 0.18 45)", advice: "Consider reducing prolonged outdoor activity." },
  { label: "Very poor", tone: "oklch(0.6 0.2 20)", advice: "Avoid outdoor exertion; keep windows closed." },
] as const;

/** OpenWeather AQI is 1 (good) … 5 (very poor). */
export const aqiLevel = (aqi: number) =>
  AQI_LEVELS[Math.min(Math.max(aqi, 1), 5) - 1];

/** Daylight progress 0…1 between sunrise and sunset (clamped). */
export function daylightProgress(now: number, sunrise: number, sunset: number) {
  if (sunset <= sunrise) return 0;
  return Math.min(Math.max((now - sunrise) / (sunset - sunrise), 0), 1);
}

export function durationLabel(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return `${h}h ${m}m`;
}

/** Temperature ribbon stops (°C) — the signature colour scale in DESIGN.md. */
const RIBBON: [number, string][] = [
  [-5, "var(--t-cold)"],
  [6, "var(--t-cool)"],
  [16, "var(--t-mild)"],
  [25, "var(--t-warm)"],
  [34, "var(--t-hot)"],
];

/** CSS colour for a temperature in °C, interpolated along the ribbon. */
export function ribbonColor(celsius: number) {
  if (celsius <= RIBBON[0][0]) return RIBBON[0][1];
  for (let i = 1; i < RIBBON.length; i++) {
    const [t1, c1] = RIBBON[i];
    const [t0, c0] = RIBBON[i - 1];
    if (celsius <= t1) {
      const p = Math.round(((celsius - t0) / (t1 - t0)) * 100);
      return `color-mix(in oklch, ${c1} ${p}%, ${c0})`;
    }
  }
  return RIBBON[RIBBON.length - 1][1];
}

/** WHO UV index bands. */
export const uvText = (uv: number) =>
  uv < 3 ? "Low" : uv < 6 ? "Moderate" : uv < 8 ? "High" : uv < 11 ? "Very high" : "Extreme";
