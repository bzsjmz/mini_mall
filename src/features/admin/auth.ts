import { NextResponse } from "next/server";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/features/auth/session";

export async function requireAdminPage(callbackUrl: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  if (user.role !== "ADMIN") redirect("/");
  return user;
}

export async function requireApiAdmin() {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      response: NextResponse.json({ message: "请先登录" }, { status: 401 }),
    };
  }
  if (user.role !== "ADMIN") {
    return {
      user: null,
      response: NextResponse.json({ message: "无权访问后台管理" }, { status: 403 }),
    };
  }
  return { user, response: null };
}
