import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  productFindFirst: vi.fn(),
  cartFindUnique: vi.fn(),
  cartFindFirst: vi.fn(),
  cartUpsert: vi.fn(),
  cartUpdate: vi.fn(),
  cartDeleteMany: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    $transaction: mocks.transaction,
    cartItem: { deleteMany: mocks.cartDeleteMany },
  },
}));

import { addCartItem, CartError, deleteCartItem, updateCartItem } from "./service";

const tx = {
  product: { findFirst: mocks.productFindFirst },
  cartItem: {
    findUnique: mocks.cartFindUnique,
    findFirst: mocks.cartFindFirst,
    upsert: mocks.cartUpsert,
    update: mocks.cartUpdate,
  },
};

describe("cart service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.transaction.mockImplementation(
      async (callback: (transaction: typeof tx) => unknown) => callback(tx),
    );
  });

  it("adds quantity to an existing cart item", async () => {
    mocks.productFindFirst.mockResolvedValue({ stock: 5 });
    mocks.cartFindUnique.mockResolvedValue({ id: "item-1", quantity: 2 });
    mocks.cartUpsert.mockResolvedValue({ id: "item-1", quantity: 4 });

    await addCartItem("user-1", "product-1", 2);

    expect(mocks.cartUpsert).toHaveBeenCalledWith(
      expect.objectContaining({ update: { quantity: 4 } }),
    );
  });

  it("rejects quantities above current stock", async () => {
    mocks.productFindFirst.mockResolvedValue({ stock: 3 });
    mocks.cartFindUnique.mockResolvedValue({ id: "item-1", quantity: 2 });

    await expect(addCartItem("user-1", "product-1", 2)).rejects.toMatchObject({
      code: "OUT_OF_STOCK",
    });
  });

  it("updates only cart items owned by the current user", async () => {
    mocks.cartFindFirst.mockResolvedValue(null);

    await expect(updateCartItem("user-1", "another-users-item", 2)).rejects.toBeInstanceOf(
      CartError,
    );
    expect(mocks.cartFindFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "another-users-item", userId: "user-1" } }),
    );
  });

  it("deletes only cart items owned by the current user", async () => {
    mocks.cartDeleteMany.mockResolvedValue({ count: 1 });

    await deleteCartItem("user-1", "item-1");

    expect(mocks.cartDeleteMany).toHaveBeenCalledWith({
      where: { id: "item-1", userId: "user-1" },
    });
  });
});
