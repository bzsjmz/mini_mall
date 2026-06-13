import { NextResponse } from "next/server";

import { productQuerySchema } from "@/features/catalog/schemas";
import { getProducts } from "@/features/catalog/service";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const query = productQuerySchema.parse({
    search: searchParams.get("search") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    page: searchParams.get("page") ?? undefined,
  });

  return NextResponse.json(await getProducts(query));
}
