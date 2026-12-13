import type { Coordinates } from "@/api/type";
import { useCallback, useEffect, useState } from "react";

export type GeoErrorKind = "denied" | "unavailable" | "timeout" | "unsupported";

interface GeoLocationState {
  coordinates: Coordinates | null;
  error: string | null;
  errorKind: GeoErrorKind | null;
  isLoading: boolean;
}

const LAST_KEY = "last-known-location";
const supported = typeof navigator !== "undefined" && "geolocation" in navigator;

function readLastKnown(): Coordinates | null {
  try {
    const raw = localStorage.getItem(LAST_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return typeof parsed?.lat === "number" && typeof parsed?.lon === "number"
      ? parsed
      : null;
  } catch {
    return null;
  }
}

/**
 * Resolves the user's position. The last known position is used immediately
 * so returning visitors see their weather straight away while a fresh fix is
 * requested in the background.
 */
export function useGeoLocation() {
  const [state, setState] = useState<GeoLocationState>(() => {
    const last = readLastKnown();
    if (!supported) {
      return {
        coordinates: last,
        error: "Your browser doesn't support location.",
        errorKind: "unsupported",
        isLoading: false,
      };
    }
    return { coordinates: last, error: null, errorKind: null, isLoading: !last };
  });

  /** Ask the browser for a fix. Only updates state from async callbacks. */
  const requestPosition = useCallback(() => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        // ~1 km precision is plenty for weather and keeps cache keys stable.
        const coordinates = {
          lat: Math.round(coords.latitude * 100) / 100,
          lon: Math.round(coords.longitude * 100) / 100,
        };
        try {
          localStorage.setItem(LAST_KEY, JSON.stringify(coordinates));
        } catch {
          /* ignore */
        }
        setState({ coordinates, error: null, errorKind: null, isLoading: false });
      },
      (error) => {
        const map: Record<number, [GeoErrorKind, string]> = {
          [error.PERMISSION_DENIED]: [
            "denied",
            "Location access is turned off for this site.",
          ],
          [error.POSITION_UNAVAILABLE]: [
            "unavailable",
            "We couldn't determine your location right now.",
          ],
          [error.TIMEOUT]: ["timeout", "Finding your location took too long."],
        };
        const [errorKind, message] = map[error.code] ?? [
          "unavailable",
          "Something went wrong while finding your location.",
        ];
        setState((prev) => ({
          // Keep showing the last known place if we have one.
          coordinates: prev.coordinates,
          error: message,
          errorKind,
          isLoading: false,
        }));
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 10 * 60_000 },
    );
  }, []);

  /** User-initiated retry: shows a loading state, then requests a fix. */
  const getLocation = useCallback(() => {
    if (!supported) return;
    setState((prev) => ({
      ...prev,
      isLoading: !prev.coordinates,
      error: null,
      errorKind: null,
    }));
    requestPosition();
  }, [requestPosition]);

  useEffect(() => {
    if (supported) requestPosition();
  }, [requestPosition]);

  return { ...state, getLocation };
}
