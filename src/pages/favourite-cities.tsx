import { useNavigate } from "react-router";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import type { FavoriteCity } from "@/api/type";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import WeatherIcon from "@/components/weather-icon";
import { useUnits } from "@/context/units-provider";
import { useFavorites } from "@/hooks/use-favorite";
import { useWeatherQuery } from "@/hooks/use-weather";
import { cityPath } from "@/lib/routes";

function FavoriteCityTile({
  city,
  onRemove,
}: {
  city: FavoriteCity;
  onRemove: (city: FavoriteCity) => void;
}) {
  const navigate = useNavigate();
  const { temp } = useUnits();
  const { data: weather, isLoading } = useWeatherQuery({ lat: city.lat, lon: city.lon });
  const open = () => navigate(cityPath(city));

  return (
    <motion.li
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.18 } }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      className="group relative"
    >
      <button
        type="button"
        onClick={open}
        className="flex h-11 items-center gap-2.5 rounded-md border bg-surface pr-9 pl-3 text-left transition-colors duration-150 hover:border-foreground/25"
      >
        {isLoading || !weather ? (
          <>
            <Skeleton className="size-5 rounded-full" />
            <span className="text-sm font-medium">{city.name}</span>
            <Skeleton className="h-4 w-7" />
          </>
        ) : (
          <>
            <WeatherIcon iconCode={weather.weather[0].icon} size={20} label={weather.weather[0].description} />
            <span className="max-w-[10rem] truncate text-sm font-medium">{city.name}</span>
            <span className="tabular text-sm text-muted-foreground">{temp(weather.main.temp)}</span>
          </>
        )}
      </button>
      <button
        type="button"
        onClick={() => onRemove(city)}
        aria-label={`Remove ${city.name} from favorites`}
        className="absolute top-1/2 right-1.5 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-[4px] text-muted-foreground transition-colors duration-150 hover:bg-surface-2 hover:text-foreground"
      >
        <X className="size-3.5" />
      </button>
    </motion.li>
  );
}

export function FavoriteCities() {
  const { favorites, removeFavorite, addFavorite } = useFavorites();

  if (!favorites.length) return null;

  const remove = (city: FavoriteCity) => {
    removeFavorite.mutate(city.id);
    toast(`Removed ${city.name}`, {
      action: {
        label: "Undo",
        onClick: () =>
          addFavorite.mutate({
            name: city.name,
            lat: city.lat,
            lon: city.lon,
            country: city.country,
            state: city.state,
          }),
      },
    });
  };

  return (
    <section aria-labelledby="favorites-heading">
      <h2 id="favorites-heading" className="label mb-2 font-sans tracking-normal">
        Saved places
      </h2>
      <ScrollArea className="-mx-1 w-[calc(100%+0.5rem)]">
        <ul className="flex gap-2 p-1 pb-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {favorites.map((city) => (
              <FavoriteCityTile key={city.id} city={city} onRemove={remove} />
            ))}
          </AnimatePresence>
        </ul>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </section>
  );
}
