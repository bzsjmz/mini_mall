import { NextResponse } from "next/server";

import { adminCrudErrorResponse } from "@/features/admin/api";
import { requireApiAdmin } from "@/features/admin/auth";
import { deleteAdminCategory } from "@/features/admin/service";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiAdmin();
  if (!auth.user) return auth.response;
  try {
    await deleteAdminCategory((await params).id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return adminCrudErrorResponse(error);
  }
}
