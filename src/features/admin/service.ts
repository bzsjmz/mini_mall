import { Prisma } from "@prisma/client";

import { adminCancelOrder, getAdminOrders, shipOrder } from "@/features/orders/service";
import { prisma } from "@/lib/prisma";

import type { z } from "zod";
import type { adminCategorySchema, adminProductSchema } from "./schemas";

type ProductInput = z.infer<typeof adminProductSchema>;
type CategoryInput = z.infer<typeof adminCategorySchema>;

export class AdminCrudError extends Error {
  constructor(
    message: string,
    public readonly code: "CONFLICT" | "NOT_FOUND" | "INVALID_STATUS",
  ) {
    super(message);
  }
}

const adminProductInclude = {
  category: { select: { id: true, name: true, slug: true } },
} as const;

function mapPrismaError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") throw new AdminCrudError("slug 已存在", "CONFLICT");
    if (error.code === "P2025") throw new AdminCrudError("记录不存在", "NOT_FOUND");
  }
  throw error;
}

export function getAdminProducts() {
  return prisma.product.findMany({
    include: adminProductInclude,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
}

export async function createAdminProduct(input: ProductInput) {
  try {
    return await prisma.product.create({ data: input, include: adminProductInclude });
  } catch (error) {
    mapPrismaError(error);
  }
}

export async function updateAdminProduct(id: string, input: ProductInput) {
  try {
    return await prisma.product.update({ where: { id }, data: input, include: adminProductInclude });
  } catch (error) {
    mapPrismaError(error);
  }
}

export async function deleteAdminProduct(id: string) {
  try {
    await prisma.product.delete({ where: { id } });
  } catch (error) {
    mapPrismaError(error);
  }
}

export async function getAdminCategories() {
  const categories = await prisma.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
  return categories.map(({ _count, ...category }) => ({
    ...category,
    productCount: _count.products,
  }));
}

export async function createAdminCategory(input: CategoryInput) {
  try {
    return await prisma.category.create({ data: input });
  } catch (error) {
    mapPrismaError(error);
  }
}

export async function deleteAdminCategory(id: string) {
  const productCount = await prisma.product.count({ where: { categoryId: id } });
  if (productCount) throw new AdminCrudError("分类下仍有商品，无法删除", "CONFLICT");
  try {
    await prisma.category.delete({ where: { id } });
  } catch (error) {
    mapPrismaError(error);
  }
}

export { getAdminOrders };

export async function updateAdminOrderStatus(id: string, status: "SHIPPED" | "CANCELLED") {
  try {
    if (status === "SHIPPED") await shipOrder(id);
    else await adminCancelOrder(id);
  } catch (error) {
    if (error instanceof Error && "code" in error) {
      throw new AdminCrudError(error.message, "INVALID_STATUS");
    }
    throw error;
  }
}
