import { z } from "zod";

export const productQuerySchema = z.object({
  search: z.string().trim().max(100).optional().default(""),
  category: z.string().trim().max(100).optional().default(""),
  page: z.coerce.number().int().positive().catch(1),
});

export type ProductQuery = z.infer<typeof productQuerySchema>;
