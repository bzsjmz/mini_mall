import { NextResponse } from "next/server";

import { AdminCrudError } from "./service";

export function adminCrudErrorResponse(error: unknown) {
  if (error instanceof AdminCrudError) {
    const status = error.code === "NOT_FOUND" ? 404 : error.code === "CONFLICT" ? 409 : 400;
    return NextResponse.json({ message: error.message, code: error.code }, { status });
  }
  throw error;
}
