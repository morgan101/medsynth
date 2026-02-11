import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type errorSchemas } from "@shared/routes";
import { type InsertQuery, type QueryWithResponses } from "@shared/schema";
import { z } from "zod";

export function useCreateQuery() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertQuery) => {
      const res = await fetch(api.queries.create.path, {
        method: api.queries.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = await res.json();
          // Ideally parse with errorSchemas.validation, but keeping it simple for now
          throw new Error(error.message || "Validation failed");
        }
        throw new Error("Failed to create query");
      }
      
      return api.queries.create.responses[201].parse(await res.json());
    },
    // We don't necessarily need to invalidate queries here since we usually 
    // redirect or just start polling the specific ID returned
  });
}

export function useQueryDetails(id: number | null) {
  return useQuery({
    queryKey: [api.queries.get.path, id],
    queryFn: async () => {
      if (!id) throw new Error("ID is required");
      
      const url = buildUrl(api.queries.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch query details");
      
      const data = await res.json();
      return api.queries.get.responses[200].parse(data);
    },
    enabled: !!id,
    // Poll every 2 seconds if the query is not completed yet
    refetchInterval: (query) => {
      const data = query.state.data;
      if (!data) return false;
      if (data.status === "completed" || data.status === "failed") {
        return false;
      }
      return 2000; 
    },
  });
}
