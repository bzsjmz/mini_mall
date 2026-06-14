import { describe, expect, it } from "vitest";

import { addCartItemSchema, updateCartItemSchema } from "./schemas";

describe("cart schemas", () => {
  it("accepts positive integer quantities", () => {
    expect(addCartItemSchema.parse({ productId: "product-1", quantity: "2" })).toEqual({
      productId: "product-1",
      quantity: 2,
    });
  });

  it("rejects zero, negative and fractional quantities", () => {
    expect(updateCartItemSchema.safeParse({ quantity: 0 }).success).toBe(false);
    expect(updateCartItemSchema.safeParse({ quantity: -1 }).success).toBe(false);
    expect(updateCartItemSchema.safeParse({ quantity: 1.5 }).success).toBe(false);
  });
});
