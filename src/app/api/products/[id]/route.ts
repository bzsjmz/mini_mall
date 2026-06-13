import { NextResponse } from "next/server";

import { getProductById } from "@/features/catalog/service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    return NextResponse.json({ message: "商品不存在" }, { status: 404 });
  }

  return NextResponse.json(product);
}
