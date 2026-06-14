import { NextResponse } from "next/server";

import { adminCrudErrorResponse } from "@/features/admin/api";
import { requireApiAdmin } from "@/features/admin/auth";
import { adminOrderStatusSchema } from "@/features/admin/schemas";
import { updateAdminOrderStatus } from "@/features/admin/service";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiAdmin();
  if (!auth.user) return auth.response;
  const parsed = adminOrderStatusSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "请求参数无效", issues: parsed.error.issues }, { status: 400 });
  }
  try {
    await updateAdminOrderStatus((await params).id, parsed.data.status);
    return NextResponse.json({ success: true });
  } catch (error) {
    return adminCrudErrorResponse(error);
  }
}
