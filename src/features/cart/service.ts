import { prisma } from "@/lib/prisma";

export class CartError extends Error {
  constructor(
    message: string,
    public readonly code: "NOT_FOUND" | "OUT_OF_STOCK",
  ) {
    super(message);
  }
}

const cartItemSelect = {
  id: true,
  quantity: true,
  product: {
    select: {
      id: true,
      name: true,
      imageUrl: true,
      price: true,
      stock: true,
      isPublished: true,
    },
  },
} as const;

export async function getCart(userId: string) {
  const items = await prisma.cartItem.findMany({
    where: { userId },
    select: cartItemSelect,
    orderBy: { createdAt: "desc" },
  });

  const availableItems = items.filter(({ product }) => product.isPublished);
  return {
    items: availableItems,
    total: availableItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    ),
  };
}

export async function addCartItem(userId: string, productId: string, quantity: number) {
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.findFirst({
      where: { id: productId, isPublished: true },
      select: { stock: true },
    });
    if (!product) throw new CartError("商品不存在或已下架", "NOT_FOUND");

    const existingItem = await tx.cartItem.findUnique({
      where: { userId_productId: { userId, productId } },
      select: { id: true, quantity: true },
    });
    const nextQuantity = (existingItem?.quantity ?? 0) + quantity;

    if (nextQuantity > product.stock) {
      throw new CartError(`库存不足，当前最多可购买 ${product.stock} 件`, "OUT_OF_STOCK");
    }

    return tx.cartItem.upsert({
      where: { userId_productId: { userId, productId } },
      update: { quantity: nextQuantity },
      create: { userId, productId, quantity },
      select: cartItemSelect,
    });
  });
}

export async function updateCartItem(userId: string, itemId: string, quantity: number) {
  return prisma.$transaction(async (tx) => {
    const item = await tx.cartItem.findFirst({
      where: { id: itemId, userId },
      select: { id: true, product: { select: { stock: true, isPublished: true } } },
    });
    if (!item || !item.product.isPublished) {
      throw new CartError("购物车商品不存在", "NOT_FOUND");
    }
    if (quantity > item.product.stock) {
      throw new CartError(`库存不足，当前最多可购买 ${item.product.stock} 件`, "OUT_OF_STOCK");
    }

    return tx.cartItem.update({
      where: { id: item.id },
      data: { quantity },
      select: cartItemSelect,
    });
  });
}

export async function deleteCartItem(userId: string, itemId: string) {
  const result = await prisma.cartItem.deleteMany({ where: { id: itemId, userId } });
  if (result.count === 0) throw new CartError("购物车商品不存在", "NOT_FOUND");
}
