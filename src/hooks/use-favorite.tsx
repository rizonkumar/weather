import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { FavoriteCity } from "@/api/type";

const KEY = ["favorites"];
const STORAGE_KEY = "favorites";

function readFavorites(): FavoriteCity[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeFavorites(list: FavoriteCity[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* storage blocked: keep in memory only */
  }
  return list;
}

export function useFavorites() {
  const queryClient = useQueryClient();

  const favoritesQuery = useQuery({
    queryKey: KEY,
    queryFn: readFavorites,
    initialData: readFavorites,
    staleTime: Infinity,
  });

  // Always read the latest list at mutation time so quick successive
  // actions (e.g. remove → undo) never work from a stale snapshot.
  const current = () => queryClient.getQueryData<FavoriteCity[]>(KEY) ?? readFavorites();

  const addFavorite = useMutation({
    mutationFn: async (city: Omit<FavoriteCity, "id" | "addedAt">) => {
      const id = `${city.lat}-${city.lon}`;
      const list = current();
      if (list.some((fav) => fav.id === id)) return list;
      return writeFavorites([...list, { ...city, id, addedAt: Date.now() }]);
    },
    onSuccess: (data) => queryClient.setQueryData(KEY, data),
  });

  const removeFavorite = useMutation({
    mutationFn: async (cityId: string) =>
      writeFavorites(current().filter((city) => city.id !== cityId)),
    onSuccess: (data) => queryClient.setQueryData(KEY, data),
  });

  const favorites = favoritesQuery.data ?? [];

  return {
    favorites,
    addFavorite,
    removeFavorite,
    isFavorite: (lat: number, lon: number) =>
      favorites.some((city) => city.lat === lat && city.lon === lon),
  };
}
