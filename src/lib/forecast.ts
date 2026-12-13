import type { ForecastData } from "@/api/type";
import { formatLocal, localDayKey } from "@/lib/weather";

export interface DailyForecast {
  key: string;
  date: number;
  min: number;
  max: number;
  humidity: number[];
  wind: number;
  gust: number;
  pressure: number[];
  clouds: number[];
  pop: number;
  rain: number;
  /** Entry closest to local midday, used for the icon/description. */
  representative: ForecastData["list"][number];
  repDistance: number;
}

export const avg = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length);

/**
 * Groups 3-hourly entries into local days. Pass the current reading so
 * "today" includes the temperature right now: the hero and the 5-day list
 * then show the same high and low.
 */
export function groupByDay(data: ForecastData, current?: { dt: number; temp: number }) {
  const tz = data.city.timezone;
  const days = new Map<string, DailyForecast>();

  for (const item of data.list) {
    const key = localDayKey(item.dt, tz);
    const hour = Number(formatLocal(item.dt, tz, "H"));
    const distance = Math.abs(hour - 13);
    const day = days.get(key);

    if (!day) {
      days.set(key, {
        key,
        date: item.dt,
        min: item.main.temp_min,
        max: item.main.temp_max,
        humidity: [item.main.humidity],
        wind: item.wind.speed,
        gust: item.wind.gust ?? 0,
        pressure: [item.main.pressure],
        clouds: [item.clouds?.all ?? 0],
        pop: item.pop ?? 0,
        rain: item.rain?.["3h"] ?? 0,
        representative: item,
        repDistance: distance,
      });
      continue;
    }

    day.min = Math.min(day.min, item.main.temp_min);
    day.max = Math.max(day.max, item.main.temp_max);
    day.humidity.push(item.main.humidity);
    day.wind = Math.max(day.wind, item.wind.speed);
    day.gust = Math.max(day.gust, item.wind.gust ?? 0);
    day.pressure.push(item.main.pressure);
    day.clouds.push(item.clouds?.all ?? 0);
    day.pop = Math.max(day.pop, item.pop ?? 0);
    day.rain += item.rain?.["3h"] ?? 0;
    if (distance < day.repDistance) {
      day.representative = item;
      day.repDistance = distance;
    }
  }

  if (current) {
    const today = days.get(localDayKey(current.dt, tz));
    if (today) {
      today.min = Math.min(today.min, current.temp);
      today.max = Math.max(today.max, current.temp);
    }
  }

  return [...days.values()].slice(0, 6);
}
