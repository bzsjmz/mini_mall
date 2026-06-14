import Link from "next/link";

import { logoutAction } from "./actions";
import { getCurrentUser } from "./session";
import { membershipLabel } from "@/features/orders/membership";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="border-b border-black/10 bg-[#f7f5f1]/95 text-zinc-950">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-6 py-5">
        <Link href="/" className="text-xl font-bold tracking-[0.18em]">
          MINI MALL
        </Link>
        {user ? (
          <div className="flex items-center gap-4 text-sm">
            <span className="text-zinc-600">
              你好，{user.name} · {membershipLabel(user.membershipLevel)}
            </span>
            <Link href="/cart" className="font-medium hover:text-orange-600">
              购物车
            </Link>
            <Link href="/orders" className="font-medium hover:text-orange-600">
              订单
            </Link>
            {user.role === "ADMIN" && (
              <Link href="/admin/products" className="font-medium hover:text-orange-600">
                管理后台
              </Link>
            )}
            <form action={logoutAction}>
              <button className="font-medium text-zinc-950 hover:text-orange-600">退出登录</button>
            </form>
          </div>
        ) : (
          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link href="/login" className="hover:text-orange-600">
              登录
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-zinc-950 px-4 py-2 text-white hover:bg-orange-600"
            >
              注册
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
