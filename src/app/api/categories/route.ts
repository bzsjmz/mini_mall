import { NextResponse } from "next/server";

import { getCategories } from "@/features/catalog/service";

export async function GET() {
  return NextResponse.json({ categories: await getCategories() });
}
