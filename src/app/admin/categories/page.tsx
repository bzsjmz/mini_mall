import { AdminNav } from "@/features/admin/admin-nav";
import { requireAdminPage } from "@/features/admin/auth";
import { CategoryManager } from "@/features/admin/category-manager";
import { getAdminCategories } from "@/features/admin/service";

export default async function AdminCategoriesPage() {
  await requireAdminPage("/admin/categories");
  const categories = await getAdminCategories();

  return (
    <main className="min-h-screen bg-[#f7f5f1] px-6 py-12 text-zinc-950">
      <div className="mx-auto max-w-5xl">
        <AdminNav />
        <h1 className="mt-8 text-4xl font-semibold">分类管理</h1>
        <p className="mt-2 text-zinc-600">创建分类；仍有关联商品的分类不能删除。</p>
        <CategoryManager initialCategories={categories} />
      </div>
    </main>
  );
}
