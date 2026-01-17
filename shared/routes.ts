import { z } from 'zod';
import { insertProfileSchema, insertRequestSchema, insertMessageSchema, profiles, requests, messages, users } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  profiles: {
    get: {
      method: 'GET' as const,
      path: '/api/profile',
      responses: {
        200: z.custom<typeof profiles.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/profile',
      input: insertProfileSchema.partial(),
      responses: {
        200: z.custom<typeof profiles.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    updateLocation: {
        method: 'POST' as const,
        path: '/api/profile/location',
        input: z.object({ lat: z.number(), lng: z.number() }),
        responses: {
            200: z.custom<typeof profiles.$inferSelect>(),
            400: errorSchemas.validation
        }
    },
    getNearbyPhotographers: {
        method: 'GET' as const,
        path: '/api/photographers/nearby',
        input: z.object({ lat: z.string(), lng: z.string(), radius: z.string().optional() }), // Query params
        responses: {
            200: z.array(z.custom<typeof profiles.$inferSelect & { user: typeof users.$inferSelect }>()),
        }
    }
  },
  requests: {
    list: {
      method: 'GET' as const,
      path: '/api/requests',
      responses: {
        200: z.array(z.custom<typeof requests.$inferSelect & { client: typeof users.$inferSelect, photographer?: typeof users.$inferSelect }>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/requests/:id',
      responses: {
        200: z.custom<typeof requests.$inferSelect & { messages: typeof messages.$inferSelect[] }>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/requests',
      input: insertRequestSchema.pick({ lat: true, lng: true }),
      responses: {
        201: z.custom<typeof requests.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/requests/:id/status',
      input: z.object({ status: z.enum(["accepted", "completed", "cancelled"]) }),
      responses: {
        200: z.custom<typeof requests.$inferSelect>(),
        403: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
  messages: {
    list: {
        method: 'GET' as const,
        path: '/api/requests/:requestId/messages',
        responses: {
            200: z.array(z.custom<typeof messages.$inferSelect>()),
            404: errorSchemas.notFound,
        }
    },
    create: {
      method: 'POST' as const,
      path: '/api/requests/:requestId/messages',
      input: z.object({ content: z.string() }),
      responses: {
        201: z.custom<typeof messages.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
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
