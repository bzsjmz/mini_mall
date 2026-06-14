import { z } from "zod";

export const adminProductSchema = z.object({
  name: z.string().trim().min(1, "请输入商品名称").max(100),
  slug: z.string().trim().min(1, "请输入商品 slug").max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug 仅支持小写字母、数字和连字符"),
  description: z.string().trim().min(1, "请输入商品描述").max(1000),
  imageUrl: z.url("请输入有效的图片 URL"),
  price: z.number().int().positive("价格必须为正整数分"),
  stock: z.number().int().nonnegative("库存不能小于 0"),
  categoryId: z.string().trim().min(1, "请选择分类"),
  isPublished: z.boolean(),
});

export const adminCategorySchema = z.object({
  name: z.string().trim().min(1, "请输入分类名称").max(50),
  slug: z.string().trim().min(1, "请输入分类 slug").max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug 仅支持小写字母、数字和连字符"),
});

export const adminOrderStatusSchema = z.object({
  status: z.enum(["SHIPPED", "CANCELLED"]),
});
