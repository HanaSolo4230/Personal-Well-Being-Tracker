import { z } from 'zod';
import { insertRecordSchema, insertPlanSchema, records, plans } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
};

export const api = {
  records: {
    list: {
      method: 'GET' as const,
      path: '/api/records' as const,
      input: z.object({
        startDate: z.string().optional(),
        endDate: z.string().optional()
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof records.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/records/:date' as const,
      responses: {
        200: z.custom<typeof records.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/records' as const,
      input: insertRecordSchema,
      responses: {
        201: z.custom<typeof records.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/records/:id' as const,
      input: insertRecordSchema.partial(),
      responses: {
        200: z.custom<typeof records.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/records/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  plans: {
    get: {
      method: 'GET' as const,
      path: '/api/plans' as const,
      responses: {
        200: z.custom<typeof plans.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/plans' as const,
      input: insertPlanSchema.partial(),
      responses: {
        200: z.custom<typeof plans.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type RecordInput = z.infer<typeof api.records.create.input>;
export type RecordResponse = z.infer<typeof api.records.create.responses[201]>;
export type RecordUpdateInput = z.infer<typeof api.records.update.input>;
export type RecordsListResponse = z.infer<typeof api.records.list.responses[200]>;

export type PlanResponse = z.infer<typeof api.plans.get.responses[200]>;
export type PlanUpdateInput = z.infer<typeof api.plans.update.input>;
