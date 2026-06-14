import Image from "next/image";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/features/auth/session";
import { getCart } from "@/features/cart/service";
import { CheckoutForm } from "@/features/orders/checkout-form";
import { getDiscountRate, membershipLabel } from "@/features/orders/membership";
import { formatPrice } from "@/lib/money";

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=%2Fcheckout");
  const cart = await getCart(user.id);
  if (!cart.items.length) redirect("/cart");

  const discountRate = getDiscountRate(user.membershipLevel);
  const total = Math.floor((cart.total * discountRate) / 10000);

  return (
    <main className="min-h-screen bg-[#f7f5f1] px-6 py-12 text-zinc-950">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_420px]">
        <section className="rounded-3xl border border-zinc-200 bg-white p-8">
          <h1 className="text-3xl font-semibold">填写收货信息</h1>
          <p className="mt-2 text-zinc-600">收货信息将作为订单快照保存。</p>
          <div className="mt-8">
            <CheckoutForm />
          </div>
        </section>
        <aside className="h-fit rounded-3xl border border-zinc-200 bg-white p-6">
          <h2 className="text-xl font-semibold">订单商品</h2>
          <div className="mt-5 space-y-4">
            {cart.items.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="relative size-16 overflow-hidden rounded-xl bg-zinc-100">
                  <Image src={item.product.imageUrl} alt={item.product.name} fill className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.product.name}</p>
                  <p className="text-sm text-zinc-500">数量 {item.quantity}</p>
                </div>
                <span className="text-sm font-medium">
                  {formatPrice(item.product.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-6 space-y-3 border-t border-zinc-200 pt-5 text-sm">
            <div className="flex justify-between">
              <span className="text-zinc-600">商品小计</span>
              <span>{formatPrice(cart.total)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-600">{membershipLabel(user.membershipLevel)}折扣</span>
              <span>- {formatPrice(cart.total - total)}</span>
            </div>
            <div className="flex justify-between pt-2 text-lg font-semibold">
              <span>应付金额</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
