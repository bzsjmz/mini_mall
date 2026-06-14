import { prisma } from "@/lib/prisma";

import type { ProductQuery } from "./schemas";

export const PRODUCTS_PER_PAGE = 9;

const productSummarySelect = {
  id: true,
  name: true,
  description: true,
  imageUrl: true,
  price: true,
  stock: true,
  category: {
    select: {
      name: true,
      slug: true,
    },
  },
} as const;

export async function getProducts(query: ProductQuery) {
  const where = {
    isPublished: true,
    category: {
      isActive: true,
      ...(query.category ? { slug: query.category } : {}),
    },
    ...(query.search
      ? {
          OR: [
            { name: { contains: query.search } },
            { description: { contains: query.search } },
          ],
        }
      : {}),
  };

  const total = await prisma.product.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / PRODUCTS_PER_PAGE));
  const page = Math.min(query.page, totalPages);
  const products = await prisma.product.findMany({
    where,
    select: productSummarySelect,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * PRODUCTS_PER_PAGE,
    take: PRODUCTS_PER_PAGE,
  });

  return {
    products,
    pagination: { page, pageSize: PRODUCTS_PER_PAGE, total, totalPages },
  };
}

export function getProductById(id: string) {
  return prisma.product.findFirst({
    where: {
      id,
      isPublished: true,
      category: { isActive: true },
    },
    select: {
      ...productSummarySelect,
      categoryId: true,
    },
  });
}

export async function getCategories() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    select: {
      id: true,
      name: true,
      slug: true,
      _count: {
        select: {
          products: { where: { isPublished: true } },
        },
      },
    },
    orderBy: { name: "asc" },
  });

  return categories.map(({ _count, ...category }) => ({
    ...category,
    productCount: _count.products,
  }));
}
