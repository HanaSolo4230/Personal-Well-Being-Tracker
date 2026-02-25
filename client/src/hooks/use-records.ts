import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type RecordInput, type RecordUpdateInput } from "@shared/routes";

// GET /api/records
export function useRecords(params?: { startDate?: string; endDate?: string }) {
  return useQuery({
    queryKey: [api.records.list.path, params],
    queryFn: async () => {
      const url = new URL(api.records.list.path, window.location.origin);
      if (params?.startDate) url.searchParams.append("startDate", params.startDate);
      if (params?.endDate) url.searchParams.append("endDate", params.endDate);
      
      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch records");
      return api.records.list.responses[200].parse(await res.json());
    },
  });
}

// GET /api/records/:date
export function useRecordByDate(date: string) {
  return useQuery({
    queryKey: [api.records.get.path, date],
    queryFn: async () => {
      if (!date) return null;
      const url = buildUrl(api.records.get.path, { date });
      const res = await fetch(url, { credentials: "include" });
      
      if (res.status === 404) return null; // Expected if no record for this date exists yet
      if (!res.ok) throw new Error("Failed to fetch record");
      
      return api.records.get.responses[200].parse(await res.json());
    },
    enabled: !!date,
  });
}

// POST /api/records
export function useCreateRecord() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: RecordInput) => {
      const res = await fetch(api.records.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.records.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create record");
      }
      return api.records.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.records.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.records.get.path, variables.date] });
    },
  });
}

// PUT /api/records/:id
export function useUpdateRecord() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & RecordUpdateInput) => {
      const url = buildUrl(api.records.update.path, { id });
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.records.update.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to update record");
      }
      return api.records.update.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.records.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.records.get.path, data.date] });
    },
  });
}

// DELETE /api/records/:id
export function useDeleteRecord() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.records.delete.path, { id });
      const res = await fetch(url, {
        method: "DELETE",
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to delete record");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.records.list.path] });
      // We don't have the date here easily, so invalidating all gets is safest,
      // or we can just rely on the user navigating away.
      queryClient.invalidateQueries({ queryKey: [api.records.get.path] });
    },
  });
}
