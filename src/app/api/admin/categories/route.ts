import { NextResponse } from "next/server";

import { adminCrudErrorResponse } from "@/features/admin/api";
import { requireApiAdmin } from "@/features/admin/auth";
import { adminCategorySchema } from "@/features/admin/schemas";
import { createAdminCategory, getAdminCategories } from "@/features/admin/service";

export async function GET() {
  const auth = await requireApiAdmin();
  if (!auth.user) return auth.response;
  return NextResponse.json({ categories: await getAdminCategories() });
}

export async function POST(request: Request) {
  const auth = await requireApiAdmin();
  if (!auth.user) return auth.response;
  const parsed = adminCategorySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "请求参数无效", issues: parsed.error.issues }, { status: 400 });
  }
  try {
    return NextResponse.json(await createAdminCategory(parsed.data), { status: 201 });
  } catch (error) {
    return adminCrudErrorResponse(error);
  }
}
