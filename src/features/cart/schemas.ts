import { z } from "zod";

export const addCartItemSchema = z.object({
  productId: z.string().trim().min(1, "商品 ID 不能为空"),
  quantity: z.coerce.number().int().min(1, "数量至少为 1"),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(1, "数量至少为 1"),
});
