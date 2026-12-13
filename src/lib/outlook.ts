import type { Forecast } from "@/lib/forecast";
import { formatLocal, localDayKey } from "@/lib/weather";

/** Unit-free look ahead; the hero formats the temperatures. */
export interface Outlook {
  /** e.g. "Rain likely Wednesday morning." */
  precip: string;
  /** Tomorrow's high and today's high, both °C, for the comparison line. */
  tomorrow?: { max: number; todayMax: number };
}

const LIKELY = 0.5;
const DAYS_AHEAD = 7;

function partOfDay(hour: number) {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}

function when(dt: number, nowDt: number, tz: number) {
  const part = partOfDay(Number(formatLocal(dt, tz, "H")));
  const dayKey = localDayKey(dt, tz);
  if (dayKey === localDayKey(nowDt, tz)) return part === "night" ? "tonight" : `this ${part}`;
  if (dayKey === localDayKey(nowDt + 86_400, tz)) {
    // Early hours after midnight still read as "tonight".
    if (part === "night" && Number(formatLocal(dt, tz, "H")) < 5) return "overnight";
    return `tomorrow ${part}`;
  }
  return `${formatLocal(dt, tz, "EEEE")} ${part}`;
}

export function buildOutlook(forecast: Forecast, nowDt: number): Outlook {
  const { tz, days } = forecast;
  // Skip hours already past (Open-Meteo's hourly list starts at midnight).
  const next = forecast.hours.find((h) => h.dt + 3600 > nowDt && h.pop >= LIKELY);

  let precip = `No rain expected in the next ${Math.min(days.length, DAYS_AHEAD)} days.`;
  if (next) {
    const glyph = next.icon.slice(0, 2);
    const kind = glyph === "13" ? "Snow" : glyph === "11" ? "Storms" : "Rain";
    precip =
      next.dt - nowDt < 3 * 3600
        ? `${kind} likely in the next few hours.`
        : `${kind} likely ${when(next.dt, nowDt, tz)}.`;
  }

  const todayKey = localDayKey(nowDt, tz);
  const i = days.findIndex((d) => d.key === todayKey);
  const today = days[i];
  const tomorrow = i >= 0 ? days[i + 1] : undefined;

  return {
    precip,
    tomorrow: today && tomorrow ? { max: tomorrow.max, todayMax: today.max } : undefined,
  };
}
