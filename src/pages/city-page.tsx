import { Link, useParams, useSearchParams } from "react-router";
import { ArrowLeft, MapPinOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WeatherView } from "@/components/weather-view";

export function CityPage() {
  const [searchParams] = useSearchParams();
  const { cityName = "" } = useParams();
  const lat = Number.parseFloat(searchParams.get("lat") ?? "");
  const lon = Number.parseFloat(searchParams.get("lon") ?? "");
  const valid =
    Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;

  if (!valid) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-20 text-center">
        <MapPinOff className="size-8 text-muted-foreground" />
        <h1 className="text-xl font-semibold">We couldn't find that place</h1>
        <p className="text-muted-foreground">The link looks incomplete. Try searching for the city instead.</p>
        <Button asChild>
          <Link to="/">Back to my weather</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 rounded-lg text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
      >
        <ArrowLeft className="size-4" /> My location
      </Link>
      <WeatherView
        key={`${lat},${lon}`}
        coordinates={{ lat, lon }}
        location={{
          name: decodeURIComponent(cityName),
          country: searchParams.get("country") ?? undefined,
          state: searchParams.get("state") ?? undefined,
        }}
      />
    </div>
  );
}
