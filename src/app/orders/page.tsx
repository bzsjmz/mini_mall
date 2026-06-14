import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/features/auth/session";
import { getUserOrders } from "@/features/orders/service";
import { orderStatusLabel } from "@/features/orders/status";
import { formatPrice } from "@/lib/money";

export default async function OrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=%2Forders");
  const orders = await getUserOrders(user.id);

  return (
    <main className="min-h-screen bg-[#f7f5f1] px-6 py-12 text-zinc-950">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-4xl font-semibold">我的订单</h1>
        <div className="mt-8 space-y-4">
          {orders.length ? (
            orders.map((order) => (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="block rounded-3xl border border-zinc-200 bg-white p-6 hover:border-zinc-400"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-zinc-500">{order.orderNumber}</p>
                    <p className="mt-1 font-medium">
                      {order.items.map((item) => item.name).join("、")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-orange-600">{orderStatusLabel(order.status)}</p>
                    <p className="mt-1 text-lg font-semibold">{formatPrice(order.total)}</p>
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="rounded-3xl border border-dashed border-zinc-300 bg-white py-20 text-center">
              <p className="text-xl font-medium">还没有订单</p>
              <Link href="/" className="mt-5 inline-block text-orange-600">
                去逛逛商品
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
