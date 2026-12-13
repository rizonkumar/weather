import type { Coordinates } from "@/api/type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { weatherAPI } from "@/api/weather";

const TEN_MINUTES = 10 * 60 * 1000;

export const WEATHER_KEY = {
  weather: (coords: Coordinates) => ["weather", coords] as const,
  forecast: (coords: Coordinates) => ["forecast", coords] as const,
  air: (coords: Coordinates) => ["air", coords] as const,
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
