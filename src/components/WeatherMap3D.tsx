import { useEffect, useMemo, useRef, useState } from "react";
import { Viewer, Entity, ImageryLayer } from "resium";
import {
  Cartesian3,
  Color,
  Math as CesiumMath,
  UrlTemplateImageryProvider,
  type Viewer as CesiumViewer,
} from "cesium";
import { House, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import "cesium/Build/Cesium/Widgets/widgets.css";

export type MapLayer = "precipitation_new" | "clouds_new" | "temp_new" | "wind_new";

interface WeatherMap3DProps {
  center: [number, number]; // [longitude, latitude]
  zoom?: number;
  layer: MapLayer | null;
  className?: string;
}

const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY as string;

const baseProvider = new UrlTemplateImageryProvider({
  url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  maximumLevel: 18,
  credit: "",
});

const overlayProviders = new Map<MapLayer, UrlTemplateImageryProvider>();
function overlayFor(layer: MapLayer) {
  let provider = overlayProviders.get(layer);
  if (!provider) {
    provider = new UrlTemplateImageryProvider({
      url: `https://tile.openweathermap.org/map/${layer}/{z}/{x}/{y}.png?appid=${apiKey}`,
      maximumLevel: 18,
      credit: "",
    });
    overlayProviders.set(layer, provider);
  }
  return provider;
}

const controlClass =
  "inline-flex size-9 items-center justify-center rounded-md border bg-surface text-foreground shadow-overlay transition-colors duration-150 hover:bg-surface-2";

const WeatherMap3D = ({ center, zoom = 7, layer, className }: WeatherMap3DProps) => {
  const viewerRef = useRef<CesiumViewer | null>(null);
  const creditContainer = useMemo(() => document.createElement("div"), []);
  const [ready, setReady] = useState(false);
  const [lon, lat] = center;
  const height = zoom * 50000;

  const flyHome = (duration = 1.2) => {
    viewerRef.current?.scene.camera.flyTo({
      destination: Cartesian3.fromDegrees(lon, lat, height),
      orientation: { heading: 0, pitch: -CesiumMath.PI_OVER_TWO, roll: 0 },
      duration,
    });
  };

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    const scene = viewer.scene;
    if (scene.sun) scene.sun.show = false;
    if (scene.moon) scene.moon.show = false;
    if (scene.skyAtmosphere) scene.skyAtmosphere.show = false;
    if (scene.skyBox) scene.skyBox.show = false;
    scene.globe.enableLighting = false;
    scene.fog.enabled = false;
    scene.backgroundColor = Color.TRANSPARENT;
    flyHome(ready ? 1.2 : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lon, lat, height, ready]);

  const zoomBy = (factor: number) => {
    const camera = viewerRef.current?.scene.camera;
    if (!camera) return;
    const h = camera.positionCartographic.height;
    if (factor > 0) camera.zoomIn(h * factor);
    else camera.zoomOut(h * -factor);
  };

  return (
    <div className={cn("relative h-full w-full overflow-hidden bg-muted", className)}>
      <Viewer
        ref={(ref) => {
          if (ref?.cesiumElement && viewerRef.current !== ref.cesiumElement) {
            viewerRef.current = ref.cesiumElement;
            setReady(true);
          }
        }}
        full
        scene3DOnly
        baseLayer={false}
        baseLayerPicker={false}
        navigationHelpButton={false}
        homeButton={false}
        animation={false}
        timeline={false}
        fullscreenButton={false}
        geocoder={false}
        sceneModePicker={false}
        selectionIndicator={false}
        infoBox={false}
        creditContainer={creditContainer}
      >
        <ImageryLayer imageryProvider={baseProvider} />
        {layer && <ImageryLayer key={layer} imageryProvider={overlayFor(layer)} alpha={0.75} />}
        <Entity
          position={Cartesian3.fromDegrees(lon, lat)}
          point={{
            pixelSize: 12,
            color: Color.fromCssColorString("#d9612d"),
            outlineColor: Color.WHITE,
            outlineWidth: 3,
          }}
        />
      </Viewer>

      <div className="absolute right-3 bottom-6 z-10 flex flex-col gap-1.5">
        <button type="button" onClick={() => zoomBy(0.5)} className={controlClass} aria-label="Zoom in">
          <Plus className="size-4" />
        </button>
        <button type="button" onClick={() => zoomBy(-1)} className={controlClass} aria-label="Zoom out">
          <Minus className="size-4" />
        </button>
        <button type="button" onClick={() => flyHome()} className={controlClass} aria-label="Re-center map">
          <House className="size-4" />
        </button>
      </div>

      <p className="absolute bottom-1 left-2 z-10 text-[10px] text-black/60 [text-shadow:0_0_2px_white]">
        © OpenStreetMap contributors · OpenWeather
      </p>
    </div>
  );
};

export default WeatherMap3D;
