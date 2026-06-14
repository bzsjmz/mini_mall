import { NextResponse } from "next/server";

import { adminCrudErrorResponse } from "@/features/admin/api";
import { requireApiAdmin } from "@/features/admin/auth";
import { adminProductSchema } from "@/features/admin/schemas";
import { deleteAdminProduct, updateAdminProduct } from "@/features/admin/service";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: RouteContext) {
  const auth = await requireApiAdmin();
  if (!auth.user) return auth.response;
  const parsed = adminProductSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "请求参数无效", issues: parsed.error.issues }, { status: 400 });
  }
  try {
    return NextResponse.json(await updateAdminProduct((await params).id, parsed.data));
  } catch (error) {
    return adminCrudErrorResponse(error);
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const auth = await requireApiAdmin();
  if (!auth.user) return auth.response;
  try {
    await deleteAdminProduct((await params).id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return adminCrudErrorResponse(error);
  }
}
