import { NextResponse } from "next/server";

import { requireApiAdmin } from "@/features/admin/auth";
import { getAdminOrders } from "@/features/admin/service";

export async function GET() {
  const auth = await requireApiAdmin();
  if (!auth.user) return auth.response;
  return NextResponse.json({ orders: await getAdminOrders() });
}
