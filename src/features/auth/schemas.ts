import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .email("请输入有效的邮箱地址")
  .transform((email) => email.toLowerCase());

const passwordSchema = z
  .string()
  .min(8, "密码至少需要 8 位")
  .regex(/[A-Za-z]/, "密码必须包含字母")
  .regex(/\d/, "密码必须包含数字");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "请输入密码"),
  callbackUrl: z.string().optional(),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "昵称至少需要 2 个字符").max(30, "昵称不能超过 30 个字符"),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    callbackUrl: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "两次输入的密码不一致",
    path: ["confirmPassword"],
  });

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function getSafeCallbackUrl(value: string | null | undefined) {
  if (!value || !value.startsWith("/")) return "/";

  const url = new URL(value, "http://mini-mall.local");
  if (url.origin !== "http://mini-mall.local") return "/";

  return `${url.pathname}${url.search}${url.hash}`;
}
