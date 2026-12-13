import type { ForecastData } from "@/api/type";
import type { MeteoForecast } from "@/api/open-meteo";
import { formatLocal, localDayKey } from "@/lib/weather";

/**
 * One forecast shape for the whole UI, whichever service it came from.
 * Units: °C, m/s, mm, probabilities 0–1.
 */
export interface HourPoint {
  dt: number;
  temp: number;
  pop: number;
  /** Rain in this step, mm (Open-Meteo only). */
  rain?: number;
  wind: number;
  icon: string;
  description: string;
  /** WMO weather code when known (Open-Meteo), for alerts. */
  code?: number;
}

export interface DayPoint {
  key: string;
  dt: number;
  min: number;
  max: number;
  pop: number;
  rain: number;
  wind: number;
  gust: number;
  humidity?: number;
  clouds?: number;
  uv?: number;
  icon: string;
  description: string;
  code?: number;
}

export interface Forecast {
  source: "open-meteo" | "openweather";
  /** UTC offset of the place, seconds. */
  tz: number;
  /** Hours between hourly points. */
  step: 1 | 3;
  hours: HourPoint[];
  days: DayPoint[];
  uvNow?: number;
}

/* ---------- Open-Meteo ---------- */

/** WMO code → [OpenWeather icon prefix, description]. */
const WMO: Record<number, [string, string]> = {
  0: ["01", "clear sky"],
  1: ["02", "mainly clear"],
  2: ["03", "partly cloudy"],
  3: ["04", "overcast"],
  45: ["50", "fog"],
  48: ["50", "freezing fog"],
  51: ["09", "light drizzle"],
  53: ["09", "drizzle"],
  55: ["09", "heavy drizzle"],
  56: ["09", "freezing drizzle"],
  57: ["09", "freezing drizzle"],
  61: ["10", "light rain"],
  63: ["10", "rain"],
  65: ["10", "heavy rain"],
  66: ["13", "freezing rain"],
  67: ["13", "freezing rain"],
  71: ["13", "light snow"],
  73: ["13", "snow"],
  75: ["13", "heavy snow"],
  77: ["13", "snow grains"],
  80: ["09", "rain showers"],
  81: ["09", "rain showers"],
  82: ["10", "heavy showers"],
  85: ["13", "snow showers"],
  86: ["13", "heavy snow showers"],
  95: ["11", "thunderstorm"],
  96: ["11", "thunderstorm with hail"],
  99: ["11", "thunderstorm with hail"],
};

const WET = new Set(["09", "10", "11", "13"]);

/**
 * Icon and words for a WMO code. A wet code with a low chance of rain is
 * shown as cloud, so a drizzle icon never sits next to "2%".
 */
export function wmo(code: number, isDay = true, pop = 1) {
  const [prefix, description] = WMO[code] ?? ["03", "cloudy"];
  if (WET.has(prefix) && pop < 0.3) return { icon: `04${isDay ? "d" : "n"}`, description: "cloudy" };
  return { icon: `${prefix}${isDay ? "d" : "n"}`, description };
}

export function fromOpenMeteo(data: MeteoForecast): Forecast {
  const tz = data.utc_offset_seconds;
  const h = data.hourly;
  const d = data.daily;

  const hours: HourPoint[] = h.time.map((dt, i) => ({
    dt,
    temp: h.temperature_2m[i],
    pop: (h.precipitation_probability[i] ?? 0) / 100,
    rain: h.precipitation[i] ?? 0,
    wind: h.wind_speed_10m[i],
    code: h.weather_code[i],
    ...wmo(h.weather_code[i], h.is_day[i] === 1, (h.precipitation_probability[i] ?? 100) / 100),
  }));

  const days: DayPoint[] = d.time.map((dt, i) => ({
    key: localDayKey(dt, tz),
    dt,
    min: d.temperature_2m_min[i],
    max: d.temperature_2m_max[i],
    pop: (d.precipitation_probability_max[i] ?? 0) / 100,
    rain: d.precipitation_sum[i] ?? 0,
    wind: d.wind_speed_10m_max[i],
    gust: d.wind_gusts_10m_max[i],
    humidity: d.relative_humidity_2m_mean[i] ?? undefined,
    clouds: d.cloud_cover_mean[i] ?? undefined,
    uv: d.uv_index_max[i] ?? undefined,
    code: d.weather_code[i],
    ...wmo(d.weather_code[i], true, (d.precipitation_probability_max[i] ?? 100) / 100),
  }));

  return { source: "open-meteo", tz, step: 1, hours, days, uvNow: data.current?.uv_index };
}

/* ---------- OpenWeather (fallback) ---------- */

const avg = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length);

export function fromOpenWeather(data: ForecastData): Forecast {
  const tz = data.city.timezone;

  const hours: HourPoint[] = data.list.map((item) => ({
    dt: item.dt,
    temp: item.main.temp,
    pop: item.pop ?? 0,
    wind: item.wind.speed,
    icon: item.weather[0]?.icon ?? "03d",
    description: item.weather[0]?.description ?? "",
  }));

  // Group 3-hourly entries into local days; the entry nearest 13:00 sets the icon.
  const groups = new Map<string, ForecastData["list"]>();
  for (const item of data.list) {
    const key = localDayKey(item.dt, tz);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }

  const days: DayPoint[] = [...groups.entries()].slice(0, 6).map(([key, items]) => {
    const rep = items.reduce((a, b) =>
      Math.abs(Number(formatLocal(b.dt, tz, "H")) - 13) <
      Math.abs(Number(formatLocal(a.dt, tz, "H")) - 13)
        ? b
        : a,
    );
    return {
      key,
      dt: items[0].dt,
      min: Math.min(...items.map((i) => i.main.temp_min)),
      max: Math.max(...items.map((i) => i.main.temp_max)),
      pop: Math.max(...items.map((i) => i.pop ?? 0)),
      rain: items.reduce((sum, i) => sum + (i.rain?.["3h"] ?? 0), 0),
      wind: Math.max(...items.map((i) => i.wind.speed)),
      gust: Math.max(...items.map((i) => i.wind.gust ?? 0)),
      humidity: avg(items.map((i) => i.main.humidity)),
      clouds: avg(items.map((i) => i.clouds?.all ?? 0)),
      icon: rep.weather[0]?.icon ?? "03d",
      description: rep.weather[0]?.description ?? "",
    };
  });

  return { source: "openweather", tz, step: 3, hours, days };
}

/* ---------- Shared ---------- */

/**
 * Make "today" describe the rest of today: the observed temperature joins
 * the range (so the hero and the daily list agree), the chance and amount of
 * rain cover only the hours still ahead, and the icon is the one observed now.
 */
export function withCurrent(
  forecast: Forecast,
  current: { dt: number; temp: number; icon: string; description: string },
): Forecast {
  const key = localDayKey(current.dt, forecast.tz);
  const ahead = forecast.hours.filter(
    (h) => h.dt + forecast.step * 3600 > current.dt && localDayKey(h.dt, forecast.tz) === key,
  );
  return {
    ...forecast,
    days: forecast.days.map((d) => {
      if (d.key !== key) return d;
      const day = {
        ...d,
        min: Math.min(d.min, current.temp),
        max: Math.max(d.max, current.temp),
        icon: current.icon,
        description: current.description,
      };
      if (forecast.source !== "open-meteo" || ahead.length === 0) return day;
      return {
        ...day,
        pop: Math.max(...ahead.map((h) => h.pop)),
        rain: ahead.reduce((sum, h) => sum + (h.rain ?? 0), 0),
      };
    }),
  };
}

/** Hourly points from the one covering `now` onward. */
export function upcomingHours(forecast: Forecast, now: number, count: number) {
  const start = forecast.hours.findLastIndex((h) => h.dt <= now);
  return forecast.hours.slice(Math.max(start, 0), Math.max(start, 0) + count);
}
