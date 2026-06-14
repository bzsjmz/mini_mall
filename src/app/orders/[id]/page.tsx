import Image from "next/image";
import { notFound, redirect } from "next/navigation";

import { getCurrentUser } from "@/features/auth/session";
import {
  cancelOrderAction,
  completeOrderAction,
  payOrderAction,
} from "@/features/orders/actions";
import { getUserOrder } from "@/features/orders/service";
import { orderStatusLabel } from "@/features/orders/status";
import { formatPrice } from "@/lib/money";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  const { id } = await params;
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent(`/orders/${id}`)}`);
  const order = await getUserOrder(user.id, id);
  if (!order) notFound();

  return (
    <main className="min-h-screen bg-[#f7f5f1] px-6 py-12 text-zinc-950">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <p className="text-sm text-zinc-500">{order.orderNumber}</p>
            <h1 className="mt-2 text-4xl font-semibold">{orderStatusLabel(order.status)}</h1>
          </div>
          <div className="flex gap-3">
            {order.status === "PENDING_PAYMENT" && (
              <>
                <form action={cancelOrderAction}>
                  <input type="hidden" name="orderId" value={order.id} />
                  <button className="rounded-full border border-zinc-300 px-5 py-2 font-medium">
                    取消订单
                  </button>
                </form>
                <form action={payOrderAction}>
                  <input type="hidden" name="orderId" value={order.id} />
                  <button className="rounded-full bg-zinc-950 px-5 py-2 font-medium text-white">
                    模拟支付
                  </button>
                </form>
              </>
            )}
            {order.status === "SHIPPED" && (
              <form action={completeOrderAction}>
                <input type="hidden" name="orderId" value={order.id} />
                <button className="rounded-full bg-zinc-950 px-5 py-2 font-medium text-white">
                  确认收货
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
          <section className="space-y-4">
            {order.items.map((item) => (
              <article
                key={item.id}
                className="flex gap-4 rounded-3xl border border-zinc-200 bg-white p-5"
              >
                <div className="relative size-24 overflow-hidden rounded-2xl bg-zinc-100">
                  <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                </div>
                <div className="flex flex-1 items-center justify-between gap-4">
                  <div>
                    <h2 className="font-semibold">{item.name}</h2>
                    <p className="mt-1 text-sm text-zinc-500">
                      {formatPrice(item.unitPrice)} × {item.quantity}
                    </p>
                  </div>
                  <p className="font-semibold">{formatPrice(item.subtotal)}</p>
                </div>
              </article>
            ))}
          </section>
          <aside className="h-fit rounded-3xl border border-zinc-200 bg-white p-6">
            <h2 className="text-xl font-semibold">订单信息</h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="text-zinc-500">收货信息</dt>
                <dd className="mt-1">
                  {order.shippingName} · {order.shippingPhone}
                  <br />
                  {order.shippingAddress}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">商品小计</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">
                  会员折扣（{(order.discountRate / 1000).toFixed(1)} 折）
                </dt>
                <dd>- {formatPrice(order.discountAmount)}</dd>
              </div>
              <div className="flex justify-between border-t border-zinc-200 pt-4 text-lg font-semibold">
                <dt>实付金额</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </main>
  );
}
