import { createContext, useCallback, useContext, useMemo } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";

/**
 * The API is always queried in metric; conversion happens here so switching
 * units is instant and does not refetch anything.
 */
export type Units = "metric" | "imperial";

type UnitsState = {
  units: Units;
  setUnits: (units: Units) => void;
  toggleUnits: () => void;
  /** °C → number in the active unit */
  tempValue: (celsius: number) => number;
  /** °C → "23°" (rounded) */
  temp: (celsius: number) => string;
  /** °C → "23°C" */
  tempWithUnit: (celsius: number) => string;
  tempUnit: "°C" | "°F";
  /** m/s → "12 km/h" | "8 mph" */
  speed: (metersPerSecond: number) => string;
  /** metres → "10 km" | "6.2 mi" */
  distance: (meters: number) => string;
  /** mm → "1.2 mm" | "0.05 in" */
  precip: (mm: number) => string;
};

const UnitsContext = createContext<UnitsState | undefined>(undefined);

const toF = (c: number) => (c * 9) / 5 + 32;
const trim = (n: number, digits = 1) =>
  Number.isInteger(n) ? String(n) : n.toFixed(digits).replace(/\.0$/, "");

export function UnitsProvider({ children }: { children: React.ReactNode }) {
  const [units, setUnits] = useLocalStorage<Units>("units", "metric");
  const metric = units !== "imperial";

  const toggleUnits = useCallback(
    () => setUnits((u) => (u === "imperial" ? "metric" : "imperial")),
    [setUnits],
  );

  const value = useMemo<UnitsState>(() => {
    const tempValue = (c: number) => (metric ? c : toF(c));
    return {
      units: metric ? "metric" : "imperial",
      setUnits,
      toggleUnits,
      tempValue,
      temp: (c) => `${Math.round(tempValue(c))}°`,
      tempWithUnit: (c) => `${Math.round(tempValue(c))}°${metric ? "C" : "F"}`,
      tempUnit: metric ? "°C" : "°F",
      speed: (ms) =>
        metric
          ? `${Math.round(ms * 3.6)} km/h`
          : `${Math.round(ms * 2.23694)} mph`,
      distance: (m) =>
        metric ? `${trim(m / 1000)} km` : `${trim(m / 1609.344)} mi`,
      precip: (mm) =>
        metric ? `${trim(mm)} mm` : `${trim(mm / 25.4, 2)} in`,
    };
  }, [metric, setUnits, toggleUnits]);

  return (
    <UnitsContext.Provider value={value}>{children}</UnitsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useUnits() {
  const ctx = useContext(UnitsContext);
  if (!ctx) throw new Error("useUnits must be used within a UnitsProvider");
  return ctx;
}
