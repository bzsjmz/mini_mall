import { describe, expect, it } from "vitest";

import { checkoutSchema } from "./schemas";

describe("checkout schema", () => {
  it("accepts valid shipping information", () => {
    expect(
      checkoutSchema.safeParse({
        shippingName: "张三",
        shippingPhone: "13800138000",
        shippingAddress: "上海市浦东新区示例路 1 号",
      }).success,
    ).toBe(true);
  });

  it("rejects invalid phone numbers and short addresses", () => {
    expect(
      checkoutSchema.safeParse({
        shippingName: "张三",
        shippingPhone: "123",
        shippingAddress: "太短",
      }).success,
    ).toBe(false);
  });
});
