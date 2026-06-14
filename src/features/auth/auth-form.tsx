"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { loginAction, registerAction } from "./actions";
import type { AuthActionState } from "./types";

type AuthFormProps = {
  mode: "login" | "register";
  callbackUrl: string;
};

const initialState: AuthActionState = {};

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1 text-sm text-red-600">{errors[0]}</p>;
}

function SubmitButton({ mode }: { mode: AuthFormProps["mode"] }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-2 w-full rounded-full bg-zinc-950 px-5 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "正在提交..." : mode === "login" ? "登录" : "创建账户"}
    </button>
  );
}

export function AuthForm({ mode, callbackUrl }: AuthFormProps) {
  const action = mode === "login" ? loginAction : registerAction;
  const [state, formAction] = useActionState(action, initialState);
  const switchHref =
    mode === "login"
      ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}`
      : `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`;

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />

      {mode === "register" && (
        <label className="block">
          <span className="text-sm font-medium text-zinc-700">昵称</span>
          <input
            name="name"
            autoComplete="name"
            className="mt-2 w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-zinc-950"
          />
          <FieldError errors={state.fieldErrors?.name} />
        </label>
      )}

      <label className="block">
        <span className="text-sm font-medium text-zinc-700">邮箱</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          className="mt-2 w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-zinc-950"
        />
        <FieldError errors={state.fieldErrors?.email} />
      </label>

      <label className="block">
        <span className="text-sm font-medium text-zinc-700">密码</span>
        <input
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          className="mt-2 w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-zinc-950"
        />
        {mode === "register" && (
          <p className="mt-1 text-xs text-zinc-500">至少 8 位，并同时包含字母和数字。</p>
        )}
        <FieldError errors={state.fieldErrors?.password} />
      </label>

      {mode === "register" && (
        <label className="block">
          <span className="text-sm font-medium text-zinc-700">确认密码</span>
          <input
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            className="mt-2 w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-zinc-950"
          />
          <FieldError errors={state.fieldErrors?.confirmPassword} />
        </label>
      )}

      {state.error && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <SubmitButton mode={mode} />

      <p className="text-center text-sm text-zinc-600">
        {mode === "login" ? "还没有账户？" : "已经有账户？"}
        <Link href={switchHref} className="ml-1 font-medium text-orange-600 hover:text-orange-700">
          {mode === "login" ? "立即注册" : "前往登录"}
        </Link>
      </p>
    </form>
  );
}
