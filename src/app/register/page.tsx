import { redirect } from "next/navigation";

import { AuthForm } from "@/features/auth/auth-form";
import { getSafeCallbackUrl } from "@/features/auth/schemas";
import { getCurrentUser } from "@/features/auth/session";

type RegisterPageProps = {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
};

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  if (await getCurrentUser()) redirect("/");

  const params = await searchParams;
  const callbackUrl = getSafeCallbackUrl(
    typeof params.callbackUrl === "string" ? params.callbackUrl : undefined,
  );

  return (
    <main className="flex flex-1 items-center justify-center bg-[#f7f5f1] px-6 py-14">
      <section className="w-full max-w-md rounded-[2rem] border border-black/10 bg-white p-8 shadow-sm sm:p-10">
        <p className="text-sm font-medium tracking-[0.22em] text-orange-600">加入 MINI MALL</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">创建新账户</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-600">注册后将自动登录并返回之前的页面。</p>
        <AuthForm mode="register" callbackUrl={callbackUrl} />
      </section>
    </main>
  );
}
