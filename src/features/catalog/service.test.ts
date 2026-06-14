import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMocks = vi.hoisted(() => ({
  count: vi.fn(),
  findMany: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    product: prismaMocks,
  },
}));

import { getProducts } from "./service";

describe("getProducts", () => {
  beforeEach(() => {
    prismaMocks.count.mockReset();
    prismaMocks.findMany.mockReset();
    prismaMocks.count.mockResolvedValue(12);
    prismaMocks.findMany.mockResolvedValue([]);
  });

  it("uses a stable unique ordering for pagination", async () => {
    await getProducts({ search: "", category: "", page: 2 });

    expect(prismaMocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: 9,
        take: 9,
      }),
    );
  });
});
