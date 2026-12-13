import { API_CONFIG } from "./config";
import type {
  WeatherData,
  ForecastData,
  GeocodingResponse,
  Coordinates,
  AirPollutionData,
} from "./type";

export class WeatherApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "WeatherApiError";
  }
}

class WeatherAPI {
  private createUrl(endpoint: string, params: Record<string, string | number>) {
    const searchParams = new URLSearchParams({
      appid: API_CONFIG.API_KEY,
      ...Object.fromEntries(
        Object.entries(params).map(([k, v]) => [k, String(v)]),
      ),
    });
    return `${endpoint}?${searchParams.toString()}`;
  }

  private async fetchData<T>(url: string, signal?: AbortSignal): Promise<T> {
    const response = await fetch(url, { signal });

    if (!response.ok) {
      const friendly =
        response.status === 401
          ? "The weather service rejected the API key."
          : response.status === 429
            ? "Too many requests. Please wait a moment and try again."
            : response.status === 404
              ? "No weather data for this location."
              : `Weather service error (${response.status}).`;
      throw new WeatherApiError(friendly, response.status);
    }

    return response.json();
  }

  getCurrentWeather({ lat, lon }: Coordinates, signal?: AbortSignal) {
    const url = this.createUrl(`${API_CONFIG.BASE_URL}/weather`, {
      lat,
      lon,
      units: "metric",
    });
    return this.fetchData<WeatherData>(url, signal);
  }

  getForecast({ lat, lon }: Coordinates, signal?: AbortSignal) {
    const url = this.createUrl(`${API_CONFIG.BASE_URL}/forecast`, {
      lat,
      lon,
      units: "metric",
    });
    return this.fetchData<ForecastData>(url, signal);
  }

  getAirPollution({ lat, lon }: Coordinates, signal?: AbortSignal) {
    const url = this.createUrl(`${API_CONFIG.BASE_URL}/air_pollution`, {
      lat,
      lon,
    });
    return this.fetchData<AirPollutionData>(url, signal);
  }

  /** Hourly air quality for about the next 4 days. */
  getAirPollutionForecast({ lat, lon }: Coordinates, signal?: AbortSignal) {
    const url = this.createUrl(`${API_CONFIG.BASE_URL}/air_pollution/forecast`, {
      lat,
      lon,
    });
    return this.fetchData<AirPollutionData>(url, signal);
  }

  reverseGeocode({ lat, lon }: Coordinates, signal?: AbortSignal) {
    const url = this.createUrl(`${API_CONFIG.GEO}/reverse`, {
      lat,
      lon,
      limit: 1,
    });
    return this.fetchData<GeocodingResponse[]>(url, signal);
  }

  searchLocations(query: string, signal?: AbortSignal) {
    const url = this.createUrl(`${API_CONFIG.GEO}/direct`, {
      q: query,
      limit: 6,
    });
    return this.fetchData<GeocodingResponse[]>(url, signal);
  }
}

export const weatherAPI = new WeatherAPI();
