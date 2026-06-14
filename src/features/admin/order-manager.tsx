"use client";

import { useState } from "react";

import { formatPrice } from "@/lib/money";
import { orderStatusLabel } from "@/features/orders/status";

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  user: { name: string; email: string };
  items: { id: string; name: string; quantity: number }[];
};

export function OrderManager({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [message, setMessage] = useState("");

  async function update(id: string, status: "SHIPPED" | "CANCELLED") {
    setMessage("");
    const response = await fetch(`/api/admin/orders/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return setMessage(data.message ?? "更新失败");
    setOrders((current) => current.map((order) => order.id === id ? { ...order, status } : order));
    setMessage("订单状态已更新");
  }

  return (
    <>
      {message && <p role="status" className="mt-5 rounded-2xl bg-white px-4 py-3 text-sm text-orange-700">{message}</p>}
      <div className="mt-8 overflow-x-auto rounded-3xl border border-zinc-200 bg-white">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-600">
            <tr>
              {["订单号", "用户", "状态", "金额", "商品", "操作"].map((label) => <th key={label} className="px-5 py-4">{label}</th>)}
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b border-zinc-100 last:border-0">
                <td className="px-5 py-4 font-medium">{order.orderNumber}</td>
                <td className="px-5 py-4">{order.user.name}<br /><span className="text-zinc-500">{order.user.email}</span></td>
                <td className="px-5 py-4">{orderStatusLabel(order.status)}</td>
                <td className="px-5 py-4">{formatPrice(order.total)}</td>
                <td className="max-w-60 px-5 py-4">{order.items.map((item) => `${item.name} × ${item.quantity}`).join("、")}</td>
                <td className="px-5 py-4">
                  <div className="flex gap-2">
                    {order.status === "PAID" && <button onClick={() => update(order.id, "SHIPPED")} className="rounded-full bg-zinc-950 px-4 py-2 text-white">发货</button>}
                    {["PENDING_PAYMENT", "PAID"].includes(order.status) && <button onClick={() => update(order.id, "CANCELLED")} className="rounded-full border border-zinc-300 px-4 py-2">取消</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
