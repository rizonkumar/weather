import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { CloudRain, Cloud, Map as MapIcon, Thermometer, Wind } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MapLayer } from "./WeatherMap3D";

// Cesium is several megabytes: only download it when the map scrolls into view.
const WeatherMap3D = lazy(() => import("./WeatherMap3D"));

const LAYERS: { id: MapLayer; label: string; icon: typeof Cloud }[] = [
  { id: "precipitation_new", label: "Rain", icon: CloudRain },
  { id: "clouds_new", label: "Clouds", icon: Cloud },
  { id: "temp_new", label: "Temp", icon: Thermometer },
  { id: "wind_new", label: "Wind", icon: Wind },
];

interface WeatherMapCardProps {
  lat: number;
  lon: number;
  className?: string;
}

export function WeatherMapCard({ lat, lon, className }: WeatherMapCardProps) {
  const [layer, setLayer] = useState<MapLayer | null>("precipitation_new");
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    const io = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setVisible(true),
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible]);

  return (
    <section aria-labelledby="panel-map" className={cn("flex flex-col overflow-hidden rounded-xl border bg-surface", className)}>
      <header className="flex flex-col gap-3 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <h2 id="panel-map" className="text-base font-semibold">Map</h2>
        <div
          role="radiogroup"
          aria-label="Map layer"
          className="flex w-fit gap-0.5 overflow-x-auto rounded-md border p-[3px] [scrollbar-width:none]"
        >
          {LAYERS.map((l) => {
            const active = layer === l.id;
            return (
              <button
                key={l.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setLayer(active ? null : l.id)}
                className={cn(
                  "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-[4px] px-2.5 text-sm font-medium transition-colors duration-150",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
                )}
              >
                <l.icon className="size-3.5 max-xs:hidden" aria-hidden />
                {l.label}
              </button>
            );
          })}
        </div>
      </header>
      <div className="relative min-h-[340px] flex-1 sm:min-h-[380px] lg:min-h-[340px]">
        <div ref={ref} className="absolute inset-0">
          {visible ? (
            <Suspense fallback={<MapPlaceholder label="Loading map…" />}>
              <WeatherMap3D center={[lon, lat]} zoom={8} layer={layer} />
            </Suspense>
          ) : (
            <MapPlaceholder label="Map loads when visible" />
          )}
        </div>
      </div>
    </section>
  );
}

function MapPlaceholder({ label }: { label: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-surface-2 text-sm text-muted-foreground">
      <MapIcon className="size-5" />
      {label}
    </div>
  );
}
