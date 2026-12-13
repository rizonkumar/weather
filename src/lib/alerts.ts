import type { AirPollutionData } from "@/api/type";
import type { Forecast } from "@/lib/forecast";
import { formatLocal, localDayKey } from "@/lib/weather";

/**
 * Heads-ups worked out from the forecast. OpenWeather's official alerts need
 * its paid One Call plan, so these are labelled as forecast-based in the UI.
 */
export type AlertKind = "storm" | "snow" | "wind" | "rain" | "frost" | "heat" | "air" | "uv";

export interface Alert {
  kind: AlertKind;
  /** "today", "tomorrow", "Wednesday" … */
  when: string;
  /** Unit-free value for the message: °C, m/s, mm, UV index or AQI level. */
  value: number;
}

const GUST = 17.5; // m/s, about 63 km/h: a gale
const HEAVY_RAIN = 15; // mm in a day
const FROST = 0; // °C
const HEAT = 30; // °C
const HIGH_UV = 6;
const POOR_AIR = 4; // OpenWeather AQI 4 = Poor

function dayName(dt: number, nowDt: number, tz: number) {
  const key = localDayKey(dt, tz);
  if (key === localDayKey(nowDt, tz)) return "today";
  if (key === localDayKey(nowDt + 86_400, tz)) return "tomorrow";
  return formatLocal(dt, tz, "EEEE");
}

export function buildAlerts(
  forecast: Forecast,
  nowDt: number,
  airForecast?: AirPollutionData,
): Alert[] {
  const { tz } = forecast;
  const found = new Map<AlertKind, Alert>();
  const add = (kind: AlertKind, dt: number, value: number) => {
    if (!found.has(kind)) found.set(kind, { kind, when: dayName(dt, nowDt, tz), value });
  };

  for (const day of forecast.days) {
    const glyph = day.icon.slice(0, 2);
    if (glyph === "11" && day.pop >= 0.3) add("storm", day.dt, 0);
    if (glyph === "13" && day.pop >= 0.3 && day.max < 3) add("snow", day.dt, 0);
    if (day.gust >= GUST) add("wind", day.dt, day.gust);
    if (day.rain >= HEAVY_RAIN) add("rain", day.dt, day.rain);
    if (day.min <= FROST) add("frost", day.dt, day.min);
    if (day.max >= HEAT) add("heat", day.dt, day.max);
    if ((day.uv ?? 0) >= HIGH_UV) add("uv", day.dt, day.uv!);
  }

  // Air quality forecast is hourly for ~4 days; look at the next 48 hours.
  const poor = airForecast?.list.find(
    (entry) => entry.dt > nowDt && entry.dt - nowDt <= 48 * 3600 && entry.main.aqi >= POOR_AIR,
  );
  if (poor) add("air", poor.dt, poor.main.aqi);

  const order: AlertKind[] = ["storm", "snow", "wind", "rain", "frost", "heat", "air", "uv"];
  return order.flatMap((k) => (found.has(k) ? [found.get(k)!] : [])).slice(0, 3);
}
