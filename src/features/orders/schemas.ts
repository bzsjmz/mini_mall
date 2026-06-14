import { z } from "zod";

export const checkoutSchema = z.object({
  shippingName: z.string().trim().min(2, "收货人姓名至少 2 个字符").max(30),
  shippingPhone: z.string().trim().regex(/^1\d{10}$/, "请输入有效的 11 位手机号"),
  shippingAddress: z.string().trim().min(5, "收货地址至少 5 个字符").max(200),
});
