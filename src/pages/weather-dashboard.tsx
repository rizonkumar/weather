import { useNavigate } from "react-router";
import { Loader2, LocateFixed, MapPinOff, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WeatherView } from "@/components/weather-view";
import { WeatherSkeleton } from "@/components/loading-skeleton";
import { useGeoLocation } from "@/hooks/use-geoLocation";
import { useReverseGeocodeQuery } from "@/hooks/use-weather";
import { cityPath, OPEN_SEARCH_EVENT } from "@/lib/routes";
import { FavoriteCities } from "./favourite-cities";

const POPULAR = [
  { name: "London", country: "GB", lat: 51.5073, lon: -0.1276 },
  { name: "New York", country: "US", state: "New York", lat: 40.7128, lon: -74.006 },
  { name: "Tokyo", country: "JP", lat: 35.6828, lon: 139.759 },
  { name: "Mumbai", country: "IN", state: "Maharashtra", lat: 19.0761, lon: 72.8775 },
  { name: "Sydney", country: "AU", state: "New South Wales", lat: -33.8688, lon: 151.2093 },
  { name: "Paris", country: "FR", lat: 48.8589, lon: 2.32 },
];

const openSearch = () => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));

const WeatherDashboard = () => {
  const { coordinates, error, errorKind, getLocation, isLoading } = useGeoLocation();
  const locationQuery = useReverseGeocodeQuery(coordinates);
  const navigate = useNavigate();

  if (isLoading && !coordinates) {
    return (
      <div className="space-y-6">
        <FavoriteCities />
        <p className="label flex items-center gap-2" role="status">
          <Loader2 className="size-3.5 animate-spin" /> Finding your location…
        </p>
        <WeatherSkeleton />
      </div>
    );
  }

  if (!coordinates) {
    return (
      <div className="space-y-6">
        <FavoriteCities />
        <section className="max-w-xl py-6 sm:py-12">
          <MapPinOff className="size-6 text-muted-foreground" aria-hidden />
          <h1 className="mt-4 text-3xl font-semibold sm:text-[2.75rem] sm:leading-[1.05]">
            {errorKind === "denied" ? "Location is off" : "Where are you?"}
          </h1>
          <p className="mt-3 text-muted-foreground">
            {error ?? "Share your location for local weather."}{" "}
            {errorKind === "denied"
              ? "Allow location in your browser's site settings, or search for a city instead."
              : "You can also search for any city."}
          </p>
          <div className="mt-8 flex flex-col gap-2 sm:flex-row">
            <Button onClick={getLocation} size="lg">
              <LocateFixed /> Use my location
            </Button>
            <Button onClick={openSearch} variant="outline" size="lg">
              <Search /> Search a city
            </Button>
          </div>

          <div className="mt-12 border-t pt-5">
            <p className="label mb-3">Or start with</p>
            <div className="flex flex-wrap gap-2">
              {POPULAR.map((city) => (
                <button
                  key={city.name}
                  type="button"
                  onClick={() => navigate(cityPath(city))}
                  className="h-9 rounded-md border bg-surface px-3 text-sm font-medium transition-colors duration-150 hover:border-foreground/25"
                >
                  {city.name}
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <FavoriteCities />
      <WeatherView
        coordinates={coordinates}
        location={locationQuery.data?.[0]}
        isCurrentLocation
        onRefresh={getLocation}
      />
    </div>
  );
};

export default WeatherDashboard;
