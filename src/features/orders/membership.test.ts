import { describe, expect, it } from "vitest";

import {
  calculateDiscountedTotal,
  getMembershipLevel,
  MEMBERSHIP_LEVELS,
} from "./membership";

describe("membership pricing", () => {
  it("uses the configured cumulative paid amount thresholds", () => {
    expect(getMembershipLevel(799_999)).toBe("STANDARD");
    expect(getMembershipLevel(800_000)).toBe("XINYUE_1");
    expect(getMembershipLevel(8_000_000)).toBe("XINYUE_2");
    expect(getMembershipLevel(80_000_000)).toBe("XINYUE_3");
  });

  it("calculates integer-cent totals using the current level", () => {
    expect(calculateDiscountedTotal(10_001, "XINYUE_1")).toEqual({
      subtotal: 10_001,
      discountRate: MEMBERSHIP_LEVELS.XINYUE_1.discountRate,
      discountAmount: 201,
      total: 9_800,
    });
  });
});
