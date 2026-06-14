import { AdminNav } from "@/features/admin/admin-nav";
import { requireAdminPage } from "@/features/admin/auth";
import { OrderManager } from "@/features/admin/order-manager";
import { getAdminOrders } from "@/features/admin/service";

export default async function AdminOrdersPage() {
  await requireAdminPage("/admin/orders");
  const orders = await getAdminOrders();

  return (
    <main className="min-h-screen bg-[#f7f5f1] px-6 py-12 text-zinc-950">
      <div className="mx-auto max-w-7xl">
        <AdminNav />
        <h1 className="mt-8 text-4xl font-semibold">订单管理</h1>
        <p className="mt-2 text-zinc-600">处理支付、发货和取消订单。</p>
        <OrderManager initialOrders={orders} />
      </div>
    </main>
  );
}
