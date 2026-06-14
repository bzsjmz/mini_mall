"use server";

import { redirect } from "next/navigation";

import { loginSchema, registerSchema, getSafeCallbackUrl } from "./schemas";
import { authenticateUser, registerUser } from "./service";
import { createSession, deleteCurrentSession } from "./session";
import type { AuthActionState } from "./types";

function formValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function loginAction(
  _state: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const result = loginSchema.safeParse({
    email: formValue(formData, "email"),
    password: formValue(formData, "password"),
    callbackUrl: formValue(formData, "callbackUrl"),
  });

  if (!result.success) {
    return { fieldErrors: result.error.flatten().fieldErrors };
  }

  const user = await authenticateUser(result.data.email, result.data.password);
  if (!user) {
    return { error: "邮箱或密码错误" };
  }

  await createSession(user.id);
  redirect(getSafeCallbackUrl(result.data.callbackUrl));
}

export async function registerAction(
  _state: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const result = registerSchema.safeParse({
    name: formValue(formData, "name"),
    email: formValue(formData, "email"),
    password: formValue(formData, "password"),
    confirmPassword: formValue(formData, "confirmPassword"),
    callbackUrl: formValue(formData, "callbackUrl"),
  });

  if (!result.success) {
    return { fieldErrors: result.error.flatten().fieldErrors };
  }

  const registration = await registerUser(result.data);
  if (!registration.success) {
    return { error: registration.error };
  }

  await createSession(registration.user.id);
  redirect(getSafeCallbackUrl(result.data.callbackUrl));
}

export async function logoutAction() {
  await deleteCurrentSession();
  redirect("/");
}
