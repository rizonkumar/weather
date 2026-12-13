import type { Coordinates } from "@/api/type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { weatherAPI } from "@/api/weather";
import { getMeteoArchive, getMeteoForecast } from "@/api/open-meteo";
import { historyRange } from "@/lib/history";

const TEN_MINUTES = 10 * 60 * 1000;

export const WEATHER_KEY = {
  weather: (coords: Coordinates) => ["weather", coords] as const,
  forecast: (coords: Coordinates) => ["forecast", coords] as const,
  air: (coords: Coordinates) => ["air", coords] as const,
  airForecast: (coords: Coordinates) => ["air-forecast", coords] as const,
  meteo: (coords: Coordinates) => ["meteo", coords] as const,
  history: (coords: Coordinates, day: string) => ["history", coords, day] as const,
  location: (coords: Coordinates) => ["location", coords] as const,
  search: (query: string) => ["location-search", query] as const,
} as const;

const PLACEHOLDER: Coordinates = { lat: 0, lon: 0 };

/** Live data refreshes itself every 10 minutes while the tab is open. */
const live = { refetchInterval: TEN_MINUTES } as const;

export function useWeatherQuery(coordinates: Coordinates | null) {
  return useQuery({
    queryKey: WEATHER_KEY.weather(coordinates ?? PLACEHOLDER),
    queryFn: ({ signal }) => weatherAPI.getCurrentWeather(coordinates!, signal),
    enabled: !!coordinates,
    ...live,
  });
}

export function useForecastQuery(coordinates: Coordinates | null) {
  return useQuery({
    queryKey: WEATHER_KEY.forecast(coordinates ?? PLACEHOLDER),
    queryFn: ({ signal }) => weatherAPI.getForecast(coordinates!, signal),
    enabled: !!coordinates,
    ...live,
  });
}

export function useAirQualityQuery(coordinates: Coordinates | null) {
  return useQuery({
    queryKey: WEATHER_KEY.air(coordinates ?? PLACEHOLDER),
    queryFn: ({ signal }) => weatherAPI.getAirPollution(coordinates!, signal),
    enabled: !!coordinates,
    ...live,
  });
}

export function useAirForecastQuery(coordinates: Coordinates | null) {
  return useQuery({
    queryKey: WEATHER_KEY.airForecast(coordinates ?? PLACEHOLDER),
    queryFn: ({ signal }) => weatherAPI.getAirPollutionForecast(coordinates!, signal),
    enabled: !!coordinates,
    staleTime: 60 * 60 * 1000,
  });
}

/** 7-day daily + hourly forecast and UV from Open-Meteo. */
export function useMeteoQuery(coordinates: Coordinates | null) {
  return useQuery({
    queryKey: WEATHER_KEY.meteo(coordinates ?? PLACEHOLDER),
    queryFn: ({ signal }) => getMeteoForecast(coordinates!, signal),
    enabled: !!coordinates,
    retry: 1,
    ...live,
  });
}

/** The same date over the last 10 years. Changes once a day, so it is cached for the day. */
export function useHistoryQuery(coordinates: Coordinates | null, todayKey: string | null) {
  return useQuery({
    queryKey: WEATHER_KEY.history(coordinates ?? PLACEHOLDER, todayKey ?? ""),
    queryFn: ({ signal }) => {
      const { start, end } = historyRange(todayKey!);
      return getMeteoArchive(coordinates!, start, end, signal);
    },
    enabled: !!coordinates && !!todayKey,
    staleTime: Infinity,
    gcTime: 24 * 60 * 60 * 1000,
    retry: 1,
  });
}

export function useReverseGeocodeQuery(coordinates: Coordinates | null) {
  return useQuery({
    queryKey: WEATHER_KEY.location(coordinates ?? PLACEHOLDER),
    queryFn: ({ signal }) => weatherAPI.reverseGeocode(coordinates!, signal),
    enabled: !!coordinates,
    staleTime: Infinity,
  });
}

export function useLocationSearch(query: string) {
  const q = query.trim();
  return useQuery({
    queryKey: WEATHER_KEY.search(q.toLowerCase()),
    queryFn: ({ signal }) => weatherAPI.searchLocations(q, signal),
    enabled: q.length >= 2,
    staleTime: Infinity,
    placeholderData: keepPreviousData,
  });
}
