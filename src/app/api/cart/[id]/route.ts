import { NextResponse } from "next/server";

import { cartErrorResponse, requireApiUser } from "@/features/cart/api";
import { updateCartItemSchema } from "@/features/cart/schemas";
import { deleteCartItem, updateCartItem } from "@/features/cart/service";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: RouteContext) {
  const auth = await requireApiUser();
  if (!auth.user) return auth.response;

  const parsed = updateCartItemSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { message: "请求参数无效", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    return NextResponse.json(
      await updateCartItem(auth.user.id, (await params).id, parsed.data.quantity),
    );
  } catch (error) {
    return cartErrorResponse(error);
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const auth = await requireApiUser();
  if (!auth.user) return auth.response;

  try {
    await deleteCartItem(auth.user.id, (await params).id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return cartErrorResponse(error);
  }
}
