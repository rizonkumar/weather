import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { format } from "date-fns";
import { Clock, Loader2, LocateFixed, MapPin, Search, Star, X } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "./ui/command";
import { useLocationSearch } from "@/hooks/use-weather";
import { useSearchHistory } from "@/hooks/use-search-history";
import { useFavorites } from "@/hooks/use-favorite";
import { useDebouncedValue } from "@/hooks/use-debounce";
import { cityPath, OPEN_SEARCH_EVENT } from "@/lib/routes";

type Place = {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
};

const isMac =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);

const Subtitle = ({ state, country }: { state?: string; country: string }) => (
  <span className="truncate text-xs text-muted-foreground">
    {[state, country].filter(Boolean).join(", ")}
  </span>
);

const CitySearch = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 250);
  const navigate = useNavigate();

  const { data: locations, isFetching } = useLocationSearch(debouncedQuery);
  const { favorites } = useFavorites();
  const { history, clearHistory, addToHistory } = useSearchHistory();

  const searching = query.trim().length >= 2;
  const waiting = searching && (isFetching || query !== debouncedQuery);

  // ⌘K / Ctrl+K anywhere, or "/" when not typing in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target?.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName ?? "");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onOpen = () => setOpen(true);
    document.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_SEARCH_EVENT, onOpen);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_SEARCH_EVENT, onOpen);
    };
  }, []);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setQuery("");
  };

  const go = (place: Place, remember = true) => {
    if (remember) {
      addToHistory.mutate({
        query,
        name: place.name,
        lat: place.lat,
        lon: place.lon,
        country: place.country,
        state: place.state,
      });
    }
    handleOpenChange(false);
    navigate(cityPath(place));
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-9 w-full min-w-0 items-center gap-2 rounded-md border bg-surface px-3 text-sm text-muted-foreground transition-colors duration-150 hover:border-foreground/25 hover:text-foreground"
      >
        <Search className="size-4 shrink-0" />
        <span className="truncate">Search cities…</span>
        <kbd className="pointer-events-none ml-auto hidden h-5 items-center gap-0.5 rounded-[4px] border bg-surface-2 px-1.5 font-sans text-[11px] font-medium sm:inline-flex">
          {isMac ? "⌘" : "Ctrl"} K
        </kbd>
      </button>

      <CommandDialog
        open={open}
        onOpenChange={handleOpenChange}
        title="Search cities"
        description="Find a city to see its weather"
        commandProps={{ shouldFilter: false, loop: true }}
      >
        <div className="relative">
          <CommandInput
            placeholder="Search a city, e.g. Tokyo or Paris, FR"
            value={query}
            onValueChange={setQuery}
            className="pr-8"
          />
          {waiting && (
            <Loader2 className="absolute top-1/2 right-4 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
          )}
        </div>
        <CommandList>
          {searching ? (
            <>
              {!waiting && (
                <CommandEmpty>
                  <div className="flex flex-col items-center gap-1 py-2">
                    <MapPin className="size-5 text-muted-foreground" />
                    <p className="font-medium">No cities match “{query.trim()}”</p>
                    <p className="text-xs text-muted-foreground">
                      Check the spelling or add a country code, e.g. “Paris, FR”.
                    </p>
                  </div>
                </CommandEmpty>
              )}
              {locations && locations.length > 0 && (
                <CommandGroup heading="Results">
                  {locations.map((location) => (
                    <CommandItem
                      key={`${location.lat}-${location.lon}`}
                      value={`result-${location.lat}-${location.lon}`}
                      onSelect={() => go(location)}
                    >
                      <MapPin className="text-muted-foreground" />
                      <span className="truncate font-medium">{location.name}</span>
                      <Subtitle state={location.state} country={location.country} />
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </>
          ) : (
            <>
              <CommandGroup heading="Quick actions">
                <CommandItem
                  value="current-location"
                  onSelect={() => {
                    handleOpenChange(false);
                    navigate("/");
                  }}
                >
                  <LocateFixed className="text-ember" />
                  <span className="font-medium">My current location</span>
                </CommandItem>
              </CommandGroup>

              {favorites.length > 0 && (
                <>
                  <CommandSeparator />
                  <CommandGroup heading="Favorites">
                    {favorites.map((city) => (
                      <CommandItem
                        key={city.id}
                        value={`fav-${city.id}`}
                        onSelect={() => go(city, false)}
                      >
                        <Star className="fill-ember text-ember" />
                        <span className="truncate font-medium">{city.name}</span>
                        <Subtitle state={city.state} country={city.country} />
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </>
              )}

              {history.length > 0 && (
                <>
                  <CommandSeparator />
                  <CommandGroup
                    heading={
                      <span className="flex items-center justify-between">
                        Recent searches
                        <button
                          type="button"
                          onClick={() => clearHistory.mutate()}
                          className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
                        >
                          <X className="size-3" /> Clear
                        </button>
                      </span>
                    }
                  >
                    {history.map((item) => (
                      <CommandItem
                        key={item.id}
                        value={`recent-${item.id}`}
                        onSelect={() => go(item)}
                      >
                        <Clock className="text-muted-foreground" />
                        <span className="truncate font-medium">{item.name}</span>
                        <Subtitle state={item.state} country={item.country} />
                        <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                          {format(item.searchedAt, "MMM d")}
                        </span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </>
              )}

              {favorites.length === 0 && history.length === 0 && (
                <p className="px-4 pt-2 pb-5 text-center text-xs text-muted-foreground">
                  Start typing to search. Tip: press{" "}
                  <kbd className="rounded border bg-muted px-1">/</kbd> anytime to open search.
                </p>
              )}
            </>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
};

export default CitySearch;
