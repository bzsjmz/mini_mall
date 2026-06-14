"use client";

import { useState, type FormEvent } from "react";

import { formatPrice } from "@/lib/money";

type Category = { id: string; name: string };
type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  price: number;
  stock: number;
  isPublished: boolean;
  categoryId: string;
  category: Category & { slug: string };
};

const blankForm = {
  name: "",
  slug: "",
  description: "",
  imageUrl: "",
  priceYuan: "",
  stock: "0",
  categoryId: "",
  isPublished: true,
};

export function ProductManager({
  initialProducts,
  categories,
}: {
  initialProducts: Product[];
  categories: Category[];
}) {
  const [products, setProducts] = useState(initialProducts);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(blankForm);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  function edit(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      slug: product.slug,
      description: product.description,
      imageUrl: product.imageUrl,
      priceYuan: (product.price / 100).toFixed(2),
      stock: String(product.stock),
      categoryId: product.categoryId,
      isPublished: product.isPublished,
    });
    setMessage("");
  }

  function reset() {
    setEditingId(null);
    setForm(blankForm);
  }

  async function refresh() {
    const response = await fetch("/api/admin/products");
    const data = await response.json();
    if (response.ok) setProducts(data.products);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const price = Math.round(Number(form.priceYuan) * 100);
    const response = await fetch(editingId ? `/api/admin/products/${editingId}` : "/api/admin/products", {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, price, stock: Number(form.stock), priceYuan: undefined }),
    });
    const data = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) return setMessage(data.message ?? "保存失败");
    await refresh();
    reset();
    setMessage(editingId ? "商品已更新" : "商品已创建");
  }

  async function remove(product: Product) {
    if (!window.confirm(`确认删除商品“${product.name}”吗？`)) return;
    const response = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return setMessage(data.message ?? "删除失败");
    setProducts((current) => current.filter((item) => item.id !== product.id));
    if (editingId === product.id) reset();
    setMessage("商品已删除");
  }

  return (
    <div className="mt-8 grid gap-8 xl:grid-cols-[1fr_420px]">
      <div className="overflow-x-auto rounded-3xl border border-zinc-200 bg-white">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-600">
            <tr>
              {["商品", "分类", "价格", "库存", "状态", "操作"].map((label) => (
                <th key={label} className="px-5 py-4">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b border-zinc-100 last:border-0">
                <td className="px-5 py-4">
                  <p className="font-medium">{product.name}</p>
                  <p className="text-xs text-zinc-500">{product.slug}</p>
                </td>
                <td className="px-5 py-4">{product.category.name}</td>
                <td className="px-5 py-4">{formatPrice(product.price)}</td>
                <td className="px-5 py-4">{product.stock}</td>
                <td className="px-5 py-4">{product.isPublished ? "已上架" : "未上架"}</td>
                <td className="px-5 py-4">
                  <div className="flex gap-2">
                    <button onClick={() => edit(product)} className="rounded-full border border-zinc-300 px-3 py-1.5">编辑</button>
                    <button onClick={() => remove(product)} className="rounded-full border border-red-200 px-3 py-1.5 text-red-600">删除</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form onSubmit={submit} className="h-fit space-y-4 rounded-3xl border border-zinc-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">{editingId ? "编辑商品" : "新增商品"}</h2>
          {editingId && <button type="button" onClick={reset} className="text-sm text-zinc-500">取消编辑</button>}
        </div>
        {[
          ["name", "商品名称"],
          ["slug", "商品 slug"],
          ["imageUrl", "图片 URL"],
          ["priceYuan", "价格（元）"],
          ["stock", "库存"],
        ].map(([name, label]) => (
          <label key={name} className="block text-sm font-medium">
            {label}
            <input
              required
              name={name}
              value={form[name as keyof typeof form] as string}
              onChange={(event) => setForm({ ...form, [name]: event.target.value })}
              type={name === "priceYuan" || name === "stock" ? "number" : "text"}
              step={name === "priceYuan" ? "0.01" : undefined}
              min={name === "stock" ? "0" : undefined}
              className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2"
            />
          </label>
        ))}
        <label className="block text-sm font-medium">
          商品描述
          <textarea required value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="mt-1 min-h-24 w-full rounded-xl border border-zinc-300 px-3 py-2" />
        </label>
        <label className="block text-sm font-medium">
          分类
          <select required value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })} className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2">
            <option value="">请选择分类</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={form.isPublished} onChange={(event) => setForm({ ...form, isPublished: event.target.checked })} />
          立即上架
        </label>
        {message && <p role="status" className="text-sm text-orange-700">{message}</p>}
        <button disabled={pending} className="w-full rounded-full bg-zinc-950 px-4 py-3 font-semibold text-white disabled:opacity-50">
          {pending ? "保存中..." : editingId ? "保存修改" : "新增商品"}
        </button>
      </form>
    </div>
  );
}
