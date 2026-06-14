import { NextResponse } from "next/server";

import { getCurrentUser } from "@/features/auth/session";

import { CartError } from "./service";

export async function requireApiUser() {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      response: NextResponse.json({ message: "请先登录" }, { status: 401 }),
    };
  }
  return { user, response: null };
}

export function cartErrorResponse(error: unknown) {
  if (error instanceof CartError) {
    return NextResponse.json(
      { message: error.message, code: error.code },
      { status: error.code === "NOT_FOUND" ? 404 : 409 },
    );
  }
  throw error;
}
