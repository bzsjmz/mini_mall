import { randomBytes } from "node:crypto";

import { prisma } from "@/lib/prisma";

import { calculateDiscountedTotal, getMembershipLevel } from "./membership";

export const ORDER_EXPIRY_MS = 30 * 60 * 1000;

export class OrderError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "EMPTY_CART"
      | "NOT_FOUND"
      | "OUT_OF_STOCK"
      | "INVALID_STATUS",
  ) {
    super(message);
  }
}

const orderInclude = {
  items: true,
  payment: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      membershipLevel: true,
      membershipSpend: true,
    },
  },
} as const;

function createOrderNumber() {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  return `MM${date}${randomBytes(5).toString("hex").toUpperCase()}`;
}

async function restoreOrderStock(
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
  orderId: string,
) {
  const items = await tx.orderItem.findMany({
    where: { orderId, productId: { not: null } },
    select: { productId: true, quantity: true },
  });
  for (const item of items) {
    if (item.productId) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      });
    }
  }
}

export async function expirePendingOrders() {
  const orders = await prisma.order.findMany({
    where: { status: "PENDING_PAYMENT", expiresAt: { lte: new Date() } },
    select: { id: true },
  });
  for (const order of orders) {
    await prisma.$transaction(async (tx) => {
      const updated = await tx.order.updateMany({
        where: { id: order.id, status: "PENDING_PAYMENT" },
        data: { status: "EXPIRED", cancelledAt: new Date() },
      });
      if (updated.count) await restoreOrderStock(tx, order.id);
    });
  }
}

export async function createOrder(
  userId: string,
  shipping: { shippingName: string; shippingPhone: string; shippingAddress: string },
) {
  return prisma.$transaction(async (tx) => {
    const [user, cartItems] = await Promise.all([
      tx.user.findUniqueOrThrow({
        where: { id: userId },
        select: { membershipLevel: true },
      }),
      tx.cartItem.findMany({
        where: { userId },
        select: {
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
        },
      }),
    ]);

    if (!cartItems.length) throw new OrderError("购物车为空", "EMPTY_CART");
    const pricing = calculateDiscountedTotal(
      cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
      user.membershipLevel,
    );

    for (const item of cartItems) {
      if (!item.product.isPublished) {
        throw new OrderError(`${item.product.name} 已下架`, "NOT_FOUND");
      }
      const result = await tx.product.updateMany({
        where: { id: item.product.id, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
      });
      if (!result.count) {
        throw new OrderError(`${item.product.name} 库存不足`, "OUT_OF_STOCK");
      }
    }

    const order = await tx.order.create({
      data: {
        orderNumber: createOrderNumber(),
        userId,
        ...shipping,
        ...pricing,
        expiresAt: new Date(Date.now() + ORDER_EXPIRY_MS),
        items: {
          create: cartItems.map((item) => ({
            productId: item.product.id,
            name: item.product.name,
            imageUrl: item.product.imageUrl,
            unitPrice: item.product.price,
            quantity: item.quantity,
            subtotal: item.product.price * item.quantity,
          })),
        },
      },
      include: orderInclude,
    });
    await tx.cartItem.deleteMany({ where: { userId } });
    return order;
  });
}

export async function getUserOrders(userId: string) {
  await expirePendingOrders();
  return prisma.order.findMany({
    where: { userId },
    include: orderInclude,
    orderBy: { createdAt: "desc" },
  });
}

export async function getUserOrder(userId: string, orderId: string) {
  await expirePendingOrders();
  return prisma.order.findFirst({ where: { id: orderId, userId }, include: orderInclude });
}

export async function payOrder(userId: string, orderId: string) {
  const result = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findFirst({ where: { id: orderId, userId }, include: orderInclude });
    if (!order) throw new OrderError("订单不存在", "NOT_FOUND");
    if (order.status !== "PENDING_PAYMENT") {
      throw new OrderError("订单当前状态不可支付", "INVALID_STATUS");
    }
    if (order.expiresAt <= new Date()) {
      await tx.order.update({
        where: { id: order.id },
        data: { status: "EXPIRED", cancelledAt: new Date() },
      });
      await restoreOrderStock(tx, order.id);
      return { expired: true as const, order: null };
    }

    const paidAt = new Date();
    await tx.payment.create({
      data: { orderId: order.id, amount: order.total, paidAt },
    });
    await tx.order.update({ where: { id: order.id }, data: { status: "PAID", paidAt } });
    await tx.membershipTransaction.create({
      data: { userId, orderId: order.id, amount: order.total, type: "PAYMENT" },
    });
    const user = await tx.user.update({
      where: { id: userId },
      data: { membershipSpend: { increment: order.total } },
      select: { membershipSpend: true },
    });
    await tx.user.update({
      where: { id: userId },
      data: { membershipLevel: getMembershipLevel(user.membershipSpend) },
    });

    return {
      expired: false as const,
      order: await tx.order.findUniqueOrThrow({ where: { id: order.id }, include: orderInclude }),
    };
  });
  if (result.expired) throw new OrderError("订单已过期", "INVALID_STATUS");
  return result.order;
}

export async function cancelPendingOrder(userId: string, orderId: string) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findFirst({ where: { id: orderId, userId }, select: { status: true } });
    if (!order) throw new OrderError("订单不存在", "NOT_FOUND");
    if (order.status !== "PENDING_PAYMENT") {
      throw new OrderError("只有待支付订单可以取消", "INVALID_STATUS");
    }
    await tx.order.update({
      where: { id: orderId },
      data: { status: "CANCELLED", cancelledAt: new Date() },
    });
    await restoreOrderStock(tx, orderId);
  });
}

export async function completeOrder(userId: string, orderId: string) {
  const result = await prisma.order.updateMany({
    where: { id: orderId, userId, status: "SHIPPED" },
    data: { status: "COMPLETED", completedAt: new Date() },
  });
  if (!result.count) throw new OrderError("订单不存在或当前状态不可确认收货", "INVALID_STATUS");
}

export async function getAdminOrders() {
  await expirePendingOrders();
  return prisma.order.findMany({ include: orderInclude, orderBy: { createdAt: "desc" } });
}

export async function shipOrder(orderId: string) {
  const result = await prisma.order.updateMany({
    where: { id: orderId, status: "PAID" },
    data: { status: "SHIPPED", shippedAt: new Date() },
  });
  if (!result.count) throw new OrderError("订单不存在或当前状态不可发货", "INVALID_STATUS");
}

export async function adminCancelOrder(orderId: string) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      select: { id: true, userId: true, status: true, total: true },
    });
    if (!order) throw new OrderError("订单不存在", "NOT_FOUND");
    if (!["PENDING_PAYMENT", "PAID"].includes(order.status)) {
      throw new OrderError("订单当前状态不可取消", "INVALID_STATUS");
    }

    await tx.order.update({
      where: { id: order.id },
      data: { status: "CANCELLED", cancelledAt: new Date() },
    });
    await restoreOrderStock(tx, order.id);

    if (order.status === "PAID") {
      await tx.membershipTransaction.create({
        data: {
          userId: order.userId,
          orderId: order.id,
          amount: -order.total,
          type: "CANCELLATION",
        },
      });
      const user = await tx.user.update({
        where: { id: order.userId },
        data: { membershipSpend: { decrement: order.total } },
        select: { membershipSpend: true },
      });
      const membershipSpend = Math.max(0, user.membershipSpend);
      await tx.user.update({
        where: { id: order.userId },
        data: {
          membershipSpend,
          membershipLevel: getMembershipLevel(membershipSpend),
        },
      });
    }
  });
}
