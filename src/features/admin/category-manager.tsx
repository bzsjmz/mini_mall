"use client";

import { useState, type FormEvent } from "react";

type Category = { id: string; name: string; slug: string; productCount: number };

export function CategoryManager({ initialCategories }: { initialCategories: Category[] }) {
  const [categories, setCategories] = useState(initialCategories);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const response = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug }),
    });
    const data = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) return setMessage(data.message ?? "创建失败");
    setCategories((current) => [{ ...data, productCount: 0 }, ...current]);
    setName("");
    setSlug("");
    setMessage("分类已创建");
  }

  async function remove(category: Category) {
    if (!window.confirm(`确认删除分类“${category.name}”吗？`)) return;
    const response = await fetch(`/api/admin/categories/${category.id}`, { method: "DELETE" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return setMessage(data.message ?? "删除失败");
    setCategories((current) => current.filter((item) => item.id !== category.id));
    setMessage("分类已删除");
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-3">
        {categories.map((category) => (
          <article key={category.id} className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-white p-5">
            <div>
              <h2 className="font-semibold">{category.name}</h2>
              <p className="mt-1 text-sm text-zinc-500">{category.slug} · {category.productCount} 件商品</p>
            </div>
            <button onClick={() => remove(category)} className="rounded-full border border-red-200 px-4 py-2 text-sm text-red-600">删除</button>
          </article>
        ))}
      </div>
      <form onSubmit={submit} className="h-fit space-y-4 rounded-3xl border border-zinc-200 bg-white p-6">
        <h2 className="text-xl font-semibold">新增分类</h2>
        <label className="block text-sm font-medium">
          分类名称
          <input required value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2" />
        </label>
        <label className="block text-sm font-medium">
          分类 slug
          <input required value={slug} onChange={(event) => setSlug(event.target.value)} className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2" />
        </label>
        {message && <p role="status" className="text-sm text-orange-700">{message}</p>}
        <button disabled={pending} className="w-full rounded-full bg-zinc-950 px-4 py-3 font-semibold text-white disabled:opacity-50">
          {pending ? "创建中..." : "新增分类"}
        </button>
      </form>
    </div>
  );
}
