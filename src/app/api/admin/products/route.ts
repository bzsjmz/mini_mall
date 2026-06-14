import { NextResponse } from "next/server";

import { adminCrudErrorResponse } from "@/features/admin/api";
import { requireApiAdmin } from "@/features/admin/auth";
import { adminProductSchema } from "@/features/admin/schemas";
import { createAdminProduct, getAdminProducts } from "@/features/admin/service";

export async function GET() {
  const auth = await requireApiAdmin();
  if (!auth.user) return auth.response;
  return NextResponse.json({ products: await getAdminProducts() });
}

export async function POST(request: Request) {
  const auth = await requireApiAdmin();
  if (!auth.user) return auth.response;
  const parsed = adminProductSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "请求参数无效", issues: parsed.error.issues }, { status: 400 });
  }
  try {
    return NextResponse.json(await createAdminProduct(parsed.data), { status: 201 });
  } catch (error) {
    return adminCrudErrorResponse(error);
  }
}
