import { redirect } from "next/navigation";

import { getCurrentUser } from "@/features/auth/session";
import {
  adminCancelOrderAction,
  shipOrderAction,
} from "@/features/orders/admin-actions";
import { getAdminOrders } from "@/features/orders/service";
import { orderStatusLabel } from "@/features/orders/status";
import { formatPrice } from "@/lib/money";

export default async function AdminOrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=%2Fadmin%2Forders");
  if (user.role !== "ADMIN") redirect("/");
  const orders = await getAdminOrders();

  return (
    <main className="min-h-screen bg-[#f7f5f1] px-6 py-12 text-zinc-950">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-4xl font-semibold">订单管理</h1>
        <p className="mt-2 text-zinc-600">处理支付、发货和取消订单。</p>
        <div className="mt-8 overflow-x-auto rounded-3xl border border-zinc-200 bg-white">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-600">
              <tr>
                <th className="px-5 py-4">订单号</th>
                <th className="px-5 py-4">用户</th>
                <th className="px-5 py-4">状态</th>
                <th className="px-5 py-4">金额</th>
                <th className="px-5 py-4">商品</th>
                <th className="px-5 py-4">操作</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-zinc-100 last:border-0">
                  <td className="px-5 py-4 font-medium">{order.orderNumber}</td>
                  <td className="px-5 py-4">
                    {order.user.name}
                    <br />
                    <span className="text-zinc-500">{order.user.email}</span>
                  </td>
                  <td className="px-5 py-4">{orderStatusLabel(order.status)}</td>
                  <td className="px-5 py-4">{formatPrice(order.total)}</td>
                  <td className="max-w-60 px-5 py-4">
                    {order.items.map((item) => `${item.name} × ${item.quantity}`).join("、")}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      {order.status === "PAID" && (
                        <form action={shipOrderAction}>
                          <input type="hidden" name="orderId" value={order.id} />
                          <button className="rounded-full bg-zinc-950 px-4 py-2 text-white">
                            发货
                          </button>
                        </form>
                      )}
                      {["PENDING_PAYMENT", "PAID"].includes(order.status) && (
                        <form action={adminCancelOrderAction}>
                          <input type="hidden" name="orderId" value={order.id} />
                          <button className="rounded-full border border-zinc-300 px-4 py-2">
                            取消
                          </button>
                        </form>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
