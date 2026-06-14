"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/features/auth/session";

import { adminCancelOrder, shipOrder } from "./service";

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=%2Fadmin%2Forders");
  if (user.role !== "ADMIN") redirect("/");
}

function orderId(formData: FormData) {
  const value = formData.get("orderId");
  return typeof value === "string" ? value : "";
}

export async function shipOrderAction(formData: FormData) {
  await requireAdmin();
  await shipOrder(orderId(formData));
  revalidatePath("/admin/orders");
  revalidatePath("/orders");
}

export async function adminCancelOrderAction(formData: FormData) {
  await requireAdmin();
  await adminCancelOrder(orderId(formData));
  revalidatePath("/admin/orders");
  revalidatePath("/orders");
}
