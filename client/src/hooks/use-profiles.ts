import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertProfile } from "@shared/schema";

export function useProfile() {
  return useQuery({
    queryKey: [api.profiles.get.path],
    queryFn: async () => {
      const res = await fetch(api.profiles.get.path, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch profile");
      return api.profiles.get.responses[200].parse(await res.json());
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<InsertProfile>) => {
      const res = await fetch(api.profiles.update.path, {
        method: api.profiles.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update profile");
      return api.profiles.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.profiles.get.path] });
    },
  });
}

export function useUpdateLocation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { lat: number; lng: number }) => {
      const res = await fetch(api.profiles.updateLocation.path, {
        method: api.profiles.updateLocation.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update location");
      return api.profiles.updateLocation.responses[200].parse(await res.json());
    },
    // Don't invalidate aggressively to prevent flickering, just update local if needed
    // or rely on periodic refreshes
  });
}

export function useNearbyPhotographers(lat: number | undefined, lng: number | undefined, radius: number = 5) {
  return useQuery({
    queryKey: [api.profiles.getNearbyPhotographers.path, lat, lng, radius],
    enabled: !!lat && !!lng,
    queryFn: async () => {
      if (!lat || !lng) return [];
      const url = buildUrl(api.profiles.getNearbyPhotographers.path) + 
        `?lat=${lat}&lng=${lng}&radius=${radius}`;
      
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch nearby photographers");
      return api.profiles.getNearbyPhotographers.responses[200].parse(await res.json());
    },
    // Refresh often for live movement
    refetchInterval: 10000, 
  });
}
