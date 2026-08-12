// ============================================================
// Validation Schemas (Zod)
// ============================================================

import { z } from 'zod';

export const aliasSchema = z
  .string()
  .trim()
  .min(2, 'Nama alias minimal 2 karakter')
  .max(50, 'Nama alias maksimal 50 karakter');

export const teacherLoginSchema = z.object({
  password: z.string().min(1, 'Password wajib diisi'),
});
