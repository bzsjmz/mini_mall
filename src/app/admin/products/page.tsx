import { AdminNav } from "@/features/admin/admin-nav";
import { requireAdminPage } from "@/features/admin/auth";
import { ProductManager } from "@/features/admin/product-manager";
import { getAdminCategories, getAdminProducts } from "@/features/admin/service";

export default async function AdminProductsPage() {
  await requireAdminPage("/admin/products");
  const [products, categories] = await Promise.all([getAdminProducts(), getAdminCategories()]);

  return (
    <main className="min-h-screen bg-[#f7f5f1] px-6 py-12 text-zinc-950">
      <div className="mx-auto max-w-7xl">
        <AdminNav />
        <h1 className="mt-8 text-4xl font-semibold">商品管理</h1>
        <p className="mt-2 text-zinc-600">新增、编辑、上下架或删除商品。</p>
        <ProductManager initialProducts={products} categories={categories} />
      </div>
    </main>
  );
}
