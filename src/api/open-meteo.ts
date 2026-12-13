import type { Coordinates } from "./type";
import { WeatherApiError } from "./weather";

/**
 * Open-Meteo (open-meteo.com): free, no key, CC BY 4.0. It fills the gaps in
 * OpenWeather's free tier: a 7-day daily forecast, hourly steps, UV, and
 * historical data. OpenWeather stays the source for current conditions, air
 * quality, geocoding and map tiles.
 */
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const ARCHIVE_URL = "https://archive-api.open-meteo.com/v1/archive";

export interface MeteoForecast {
  utc_offset_seconds: number;
  current?: { time: number; uv_index?: number };
  hourly: {
    time: number[];
    temperature_2m: number[];
    precipitation_probability: (number | null)[];
    precipitation: (number | null)[];
    weather_code: number[];
    is_day: number[];
    wind_speed_10m: number[];
  };
  daily: {
    time: number[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: (number | null)[];
    precipitation_sum: (number | null)[];
    wind_speed_10m_max: number[];
    wind_gusts_10m_max: number[];
    uv_index_max: (number | null)[];
    relative_humidity_2m_mean: (number | null)[];
    cloud_cover_mean: (number | null)[];
  };
}

export interface MeteoArchive {
  daily: {
    time: string[];
    temperature_2m_max: (number | null)[];
    temperature_2m_min: (number | null)[];
    precipitation_sum: (number | null)[];
  };
}

async function get<T>(url: string, params: Record<string, string | number>, signal?: AbortSignal) {
  const query = new URLSearchParams(
    Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])),
  );
  const response = await fetch(`${url}?${query}`, { signal });
  if (!response.ok) {
    throw new WeatherApiError(`Forecast service error (${response.status}).`, response.status);
  }
  return (await response.json()) as T;
}

export function getMeteoForecast({ lat, lon }: Coordinates, signal?: AbortSignal) {
  return get<MeteoForecast>(
    FORECAST_URL,
    {
      latitude: lat,
      longitude: lon,
      current: "uv_index",
      hourly: "temperature_2m,precipitation_probability,precipitation,weather_code,is_day,wind_speed_10m",
      daily: [
        "weather_code",
        "temperature_2m_max",
        "temperature_2m_min",
        "precipitation_probability_max",
        "precipitation_sum",
        "wind_speed_10m_max",
        "wind_gusts_10m_max",
        "uv_index_max",
        "relative_humidity_2m_mean",
        "cloud_cover_mean",
      ].join(","),
      timezone: "auto",
      timeformat: "unixtime",
      wind_speed_unit: "ms",
      forecast_days: 7,
    },
    signal,
  );
}

/** Daily highs, lows and rain between two dates (YYYY-MM-DD), local time. */
export function getMeteoArchive(
  { lat, lon }: Coordinates,
  start: string,
  end: string,
  signal?: AbortSignal,
) {
  return get<MeteoArchive>(
    ARCHIVE_URL,
    {
      latitude: lat,
      longitude: lon,
      start_date: start,
      end_date: end,
      daily: "temperature_2m_max,temperature_2m_min,precipitation_sum",
      timezone: "auto",
    },
    signal,
  );
}
