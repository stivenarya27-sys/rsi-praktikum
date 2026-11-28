import { z } from 'zod';

// Validasi ID pada parameter URL
export const idParamSchema = z.object({
  id: z.coerce.number().int().positive('ID harus berupa bilangan positif'),
});

// Validasi query GET /stalls
export const getStallsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().max(50).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

// Validasi pembuatan warung
export const createStallSchema = z.object({
  name: z.string().trim().min(3, 'Nama minimal 3 karakter').max(100),
  category: z.string().trim().max(50).optional(),
  location: z.string().trim().max(100).optional(),
  description: z.string().trim().max(1000).optional(),
});

// Validasi update warung: semua field opsional
export const updateStallSchema = createStallSchema.partial();

// Validasi register
export const registerSchema = z.object({
  name: z.string().trim().min(3, 'Nama minimal 3 karakter').max(100),
  email: z.email().trim().toLowerCase().max(150),
  password: z.string().min(8, 'Password minimal 8 karakter').max(72),
});

// Validasi login
export const loginSchema = z.object({
  email: z.email().trim().toLowerCase().max(150),
  password: z.string().min(1, 'Password wajib diisi'),
});

// Validasi review
export const createReviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional(),
});

// Validasi like
export const createLikeSchema = z.object({
  reviewId: z.coerce.number().int().positive('reviewId harus bilangan positif'),
});

// ---------------------------------------------------------------- Audit log

// Tanggal harus berformat YYYY-MM-DD dan benar-benar ada di kalender
function isRealDate(value: string): boolean {
  const [year, month, day] = value.split('-').map(Number) as [number, number, number];
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

const dateOnly = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal harus YYYY-MM-DD')
  .refine(isRealDate, 'Tanggal tidak ada di kalender');

// Validasi query GET /audit-logs. Parameter yang tidak dikenal ditolak (strict).
export const getAuditLogsQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1, 'page minimal 1').default(1),
    pageSize: z.coerce
      .number()
      .int()
      .min(1, 'pageSize minimal 1')
      .max(100, 'pageSize maksimal 100')
      .default(20),
    action: z.string().trim().min(1).max(50, 'action maksimal 50 karakter').optional(),
    targetTable: z
      .string()
      .trim()
      .min(1)
      .max(50, 'targetTable maksimal 50 karakter')
      .optional(),
    targetId: z.coerce
      .number()
      .int()
      .positive('targetId harus bilangan bulat positif')
      .optional(),
    userId: z.coerce
      .number()
      .int()
      .positive('userId harus bilangan bulat positif')
      .optional(),
    from: dateOnly.optional(),
    to: dateOnly.optional(),
  })
  .strict()
  .refine((query) => !query.from || !query.to || query.from <= query.to, {
    message: 'from tidak boleh lebih besar dari to',
    path: ['from'],
  });

export type GetAuditLogsQuery = z.infer<typeof getAuditLogsQuerySchema>;