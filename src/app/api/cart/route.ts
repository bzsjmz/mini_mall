import { NextResponse } from "next/server";

import { addCartItemSchema } from "@/features/cart/schemas";
import { cartErrorResponse, requireApiUser } from "@/features/cart/api";
import { addCartItem, getCart } from "@/features/cart/service";

export async function GET() {
  const auth = await requireApiUser();
  if (!auth.user) return auth.response;
  return NextResponse.json(await getCart(auth.user.id));
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (!auth.user) return auth.response;

  const parsed = addCartItemSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { message: "请求参数无效", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    return NextResponse.json(
      await addCartItem(auth.user.id, parsed.data.productId, parsed.data.quantity),
      { status: 201 },
    );
  } catch (error) {
    return cartErrorResponse(error);
  }
}
