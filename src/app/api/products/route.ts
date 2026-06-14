import { NextResponse } from "next/server";

import { parseProductQuery } from "@/features/catalog/schemas";
import { getProducts } from "@/features/catalog/service";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const parsedQuery = parseProductQuery({
    search: searchParams.get("search") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    page: searchParams.get("page") ?? undefined,
  });

  if (!parsedQuery.success) {
    return NextResponse.json(
      { message: "查询参数无效", issues: parsedQuery.error.issues },
      { status: 400 },
    );
  }

  return NextResponse.json(await getProducts(parsedQuery.data));
}
