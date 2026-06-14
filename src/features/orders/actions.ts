"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/features/auth/session";

import { checkoutSchema } from "./schemas";
import {
  cancelPendingOrder,
  completeOrder,
  createOrder,
  OrderError,
  payOrder,
} from "./service";

export type CheckoutState = {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

function formValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function checkoutAction(
  _state: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=%2Fcheckout");

  const result = checkoutSchema.safeParse({
    shippingName: formValue(formData, "shippingName"),
    shippingPhone: formValue(formData, "shippingPhone"),
    shippingAddress: formValue(formData, "shippingAddress"),
  });
  if (!result.success) return { fieldErrors: result.error.flatten().fieldErrors };

  try {
    const order = await createOrder(user.id, result.data);
    redirect(`/orders/${order.id}`);
  } catch (error) {
    if (error instanceof OrderError) return { error: error.message };
    throw error;
  }
}

async function currentUserOrLogin(callbackUrl: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  return user;
}

export async function payOrderAction(formData: FormData) {
  const orderId = formValue(formData, "orderId");
  const user = await currentUserOrLogin(`/orders/${orderId}`);
  await payOrder(user.id, orderId);
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/orders");
}

export async function cancelOrderAction(formData: FormData) {
  const orderId = formValue(formData, "orderId");
  const user = await currentUserOrLogin(`/orders/${orderId}`);
  await cancelPendingOrder(user.id, orderId);
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/orders");
}

export async function completeOrderAction(formData: FormData) {
  const orderId = formValue(formData, "orderId");
  const user = await currentUserOrLogin(`/orders/${orderId}`);
  await completeOrder(user.id, orderId);
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/orders");
}
