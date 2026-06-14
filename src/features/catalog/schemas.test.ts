import { describe, expect, it } from "vitest";

import { parseProductQuery } from "./schemas";

describe("parseProductQuery", () => {
  it("normalizes valid query parameters", () => {
    const result = parseProductQuery({
      search: "  耳机  ",
      category: "electronics",
      page: "2",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        search: "耳机",
        category: "electronics",
        page: 2,
      });
    }
  });

  it("rejects oversized search and category values", () => {
    expect(parseProductQuery({ search: "a".repeat(101) }).success).toBe(false);
    expect(parseProductQuery({ category: "a".repeat(101) }).success).toBe(false);
  });

  it("falls back to page one for invalid page values", () => {
    const result = parseProductQuery({ page: "not-a-page" });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(1);
    }
  });
});
