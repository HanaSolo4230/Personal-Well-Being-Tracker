import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type PlanUpdateInput } from "@shared/routes";

// GET /api/plans
export function usePlan() {
  return useQuery({
    queryKey: [api.plans.get.path],
    queryFn: async () => {
      const res = await fetch(api.plans.get.path, { credentials: "include" });
      if (res.status === 404) return null; // Might not exist yet
      if (!res.ok) throw new Error("Failed to fetch plan");
      return api.plans.get.responses[200].parse(await res.json());
    },
  });
}

// PUT /api/plans
export function useUpdatePlan() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: PlanUpdateInput) => {
      const res = await fetch(api.plans.update.path, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.plans.update.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to update plan");
      }
      return api.plans.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.plans.get.path] });
    },
  });
}
