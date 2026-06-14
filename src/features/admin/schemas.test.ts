import { describe, expect, it } from "vitest";

import { adminCategorySchema, adminOrderStatusSchema, adminProductSchema } from "./schemas";

describe("admin schemas", () => {
  it("validates product amounts as integer cents", () => {
    const base = {
      name: "商品",
      slug: "sample-product",
      description: "商品描述",
      imageUrl: "https://example.com/product.jpg",
      stock: 1,
      categoryId: "category-id",
      isPublished: true,
    };
    expect(adminProductSchema.safeParse({ ...base, price: 9900 }).success).toBe(true);
    expect(adminProductSchema.safeParse({ ...base, price: 99.5 }).success).toBe(false);
  });

  it("rejects invalid slugs and unsupported order transitions", () => {
    expect(adminCategorySchema.safeParse({ name: "分类", slug: "Invalid Slug" }).success).toBe(false);
    expect(adminOrderStatusSchema.safeParse({ status: "COMPLETED" }).success).toBe(false);
  });
});
