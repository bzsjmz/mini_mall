import { redirect } from "next/navigation";

import { getCurrentUser } from "@/features/auth/session";
import { CartView } from "@/features/cart/cart-view";
import { getCart } from "@/features/cart/service";

export default async function CartPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=%2Fcart");

  const cart = await getCart(user.id);

  return (
    <main className="min-h-screen bg-[#f7f5f1] px-6 py-12 text-zinc-950">
      <div className="mx-auto max-w-7xl">
        <p className="text-sm font-medium tracking-[0.22em] text-orange-600">MINI MALL</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">我的购物车</h1>
        <p className="mt-2 text-zinc-600">确认商品与数量，准备进入结算流程。</p>
        <div className="mt-10">
          <CartView initialItems={cart.items} />
        </div>
      </div>
    </main>
  );
}
