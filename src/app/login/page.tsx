import { redirect } from "next/navigation";

import { AuthForm } from "@/features/auth/auth-form";
import { getSafeCallbackUrl } from "@/features/auth/schemas";
import { getCurrentUser } from "@/features/auth/session";

type LoginPageProps = {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  if (await getCurrentUser()) redirect("/");

  const params = await searchParams;
  const callbackUrl = getSafeCallbackUrl(
    typeof params.callbackUrl === "string" ? params.callbackUrl : undefined,
  );

  return (
    <main className="flex flex-1 items-center justify-center bg-[#f7f5f1] px-6 py-14">
      <section className="w-full max-w-md rounded-[2rem] border border-black/10 bg-white p-8 shadow-sm sm:p-10">
        <p className="text-sm font-medium tracking-[0.22em] text-orange-600">欢迎回来</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">登录 Mini Mall</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-600">登录后即可继续购物与管理订单。</p>
        <AuthForm mode="login" callbackUrl={callbackUrl} />
      </section>
    </main>
  );
}
