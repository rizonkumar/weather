import { formatDistanceStrict } from "date-fns";
import { Bookmark, CloudOff, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import type { Coordinates, GeocodingResponse } from "@/api/type";
import { WeatherApiError } from "@/api/weather";
import CurrentWeather from "@/components/CurrentWeather";
import { AirQuality } from "@/components/air-quality";
import { WeatherMapCard } from "@/components/weather-map-card";
import { WeatherSkeleton } from "@/components/loading-skeleton";
import { Button } from "@/components/ui/button";
import { useFavorites } from "@/hooks/use-favorite";
import { useNow } from "@/hooks/use-now";
import {
  useAirForecastQuery,
  useAirQualityQuery,
  useForecastQuery,
  useHistoryQuery,
  useMeteoQuery,
  useWeatherQuery,
} from "@/hooks/use-weather";
import { cn } from "@/lib/utils";
import HourlyTemperature from "@/pages/hourly-temperature";
import WeatherDetails from "@/pages/weather-details";
import WeatherForecast from "@/pages/weather-forecast";
import { fromOpenMeteo, fromOpenWeather, upcomingHours, withCurrent } from "@/lib/forecast";
import { buildOutlook } from "@/lib/outlook";
import { buildAlerts } from "@/lib/alerts";
import { formatLocal, localDayKey } from "@/lib/weather";
import { HistoryCard } from "@/components/history-card";
import { WeatherAlerts } from "@/components/weather-alerts";

interface WeatherViewProps {
  coordinates: Coordinates;
  location?: Partial<GeocodingResponse>;
  isCurrentLocation?: boolean;
  /** Extra work to do on manual refresh (e.g. re-request GPS). */
  onRefresh?: () => void;
}

export function WeatherView({
  coordinates,
  location,
  isCurrentLocation,
  onRefresh,
}: WeatherViewProps) {
  const weatherQuery = useWeatherQuery(coordinates);
  const forecastQuery = useForecastQuery(coordinates);
  const airQuery = useAirQualityQuery(coordinates);
  const airForecastQuery = useAirForecastQuery(coordinates);
  // Open-Meteo gives the 7-day, hourly and UV data; OpenWeather's 5-day is the fallback.
  const meteoQuery = useMeteoQuery(coordinates);
  const tz = weatherQuery.data?.timezone;
  const todayKey =
    weatherQuery.data && tz !== undefined ? localDayKey(weatherQuery.data.dt, tz) : null;
  const historyQuery = useHistoryQuery(coordinates, todayKey);
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const now = useNow();

  const isFetching =
    weatherQuery.isFetching || forecastQuery.isFetching || meteoQuery.isFetching;

  const refresh = () => {
    onRefresh?.();
    weatherQuery.refetch();
    forecastQuery.refetch();
    meteoQuery.refetch();
    airQuery.refetch();
    airForecastQuery.refetch();
  };

  const error = weatherQuery.error || forecastQuery.error;
  if (error && !weatherQuery.data) {
    const auth = error instanceof WeatherApiError && error.status === 401;
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <CloudOff className="mx-auto size-7 text-muted-foreground" aria-hidden />
        <h1 className="mt-4 text-xl font-semibold">Weather is unavailable right now</h1>
        <p className="mt-2 text-muted-foreground">
          {auth
            ? "The weather service rejected the API key. Check VITE_OPENWEATHER_API_KEY in your environment."
            : error.message || "We couldn't reach the weather service. Check your connection and try again."}
        </p>
        <Button onClick={refresh} disabled={isFetching} className="mt-6">
          <RefreshCw className={cn(isFetching && "animate-spin")} />
          Try again
        </Button>
      </div>
    );
  }

  // Wait for Open-Meteo to answer or fail, so the numbers don't swap after first paint.
  const meteoSettled = meteoQuery.isSuccess || meteoQuery.isError;
  if (!weatherQuery.data || !meteoSettled || (!meteoQuery.data && !forecastQuery.data)) {
    return <WeatherSkeleton />;
  }

  const weather = weatherQuery.data;
  const name = location?.name || weather.name;
  const saved = isFavorite(coordinates.lat, coordinates.lon);
  const place = {
    name,
    lat: coordinates.lat,
    lon: coordinates.lon,
    country: location?.country || weather.sys.country,
    state: location?.state,
  };

  const current = {
    dt: weather.dt,
    temp: weather.main.temp,
    icon: weather.weather[0]?.icon ?? "03d",
    description: weather.weather[0]?.description ?? "",
  };
  const forecast = withCurrent(
    meteoQuery.data ? fromOpenMeteo(meteoQuery.data) : fromOpenWeather(forecastQuery.data!),
    current,
  );
  const { days } = forecast;
  const today = days.find((d) => d.key === localDayKey(weather.dt, forecast.tz));
  const range = {
    min: Math.min(...days.map((d) => d.min)),
    max: Math.max(...days.map((d) => d.max)),
    days: days.length,
  };
  // Chance of rain over the next 3 hours.
  const nextPop = Math.round(
    Math.max(0, ...upcomingHours(forecast, weather.dt, forecast.step === 1 ? 3 : 1).map((h) => h.pop)) * 100,
  );
  const alerts = buildAlerts(forecast, weather.dt, airForecastQuery.data);

  const toggleSaved = () => {
    if (saved) {
      removeFavorite.mutate(`${coordinates.lat}-${coordinates.lon}`);
      toast(`Removed ${name}`, {
        action: { label: "Undo", onClick: () => addFavorite.mutate(place) },
      });
    } else {
      addFavorite.mutate(place);
      toast(`Saved ${name}`);
    }
  };

  const updated = weatherQuery.dataUpdatedAt;
  const updatedLabel = isFetching
    ? "Updating…"
    : now - updated < 60_000
      ? "Updated just now"
      : `Updated ${formatDistanceStrict(updated, now, { addSuffix: true })}`;

  const actions = (
    <>
      <span className="hidden text-xs text-muted-foreground md:inline" aria-live="polite">
        {updatedLabel}
      </span>
      <Button
        variant="outline"
        size="icon"
        onClick={refresh}
        disabled={isFetching}
        aria-label={`Refresh. ${updatedLabel}`}
        title={updatedLabel}
      >
        <RefreshCw className={cn(isFetching && "animate-spin")} />
      </Button>
      <Button
        variant={saved ? "default" : "outline"}
        onClick={toggleSaved}
        aria-pressed={saved}
        className="min-w-[5.5rem]"
      >
        <Bookmark className={cn(saved && "fill-current")} />
        {saved ? "Saved" : "Save"}
      </Button>
    </>
  );

  return (
    <div className="animate-in fade-in-0 space-y-10 duration-300 sm:space-y-12">
      <CurrentWeather
        data={weather}
        locationName={place}
        isCurrentLocation={isCurrentLocation}
        range={range}
        today={today && { min: today.min, max: today.max }}
        outlook={buildOutlook(forecast, weather.dt)}
        nextPop={nextPop}
        actions={actions}
      />

      <div className="space-y-4 sm:space-y-5">
        <WeatherAlerts alerts={alerts} />

        <HourlyTemperature forecast={forecast} />

        <div className="grid gap-4 sm:gap-5 lg:grid-cols-12">
          <WeatherForecast forecast={forecast} className="lg:col-span-7" />
          <WeatherDetails
            data={weather}
            uv={forecast.uvNow}
            rainToday={forecast.source === "open-meteo" ? today?.rain : undefined}
            className="lg:col-span-5"
          />
        </div>

        <div className="grid gap-4 sm:gap-5 lg:grid-cols-12">
          <HistoryCard
            data={historyQuery.data}
            isLoading={historyQuery.isLoading}
            isError={historyQuery.isError}
            todayKey={todayKey!}
            dateLabel={formatLocal(weather.dt, weather.timezone, "MMMM d")}
            today={today && { min: today.min, max: today.max }}
            className="lg:col-span-7"
          />
          <AirQuality data={airQuery.data} isLoading={airQuery.isLoading} className="lg:col-span-5" />
        </div>

        <WeatherMapCard lat={coordinates.lat} lon={coordinates.lon} />
      </div>
    </div>
  );
}
