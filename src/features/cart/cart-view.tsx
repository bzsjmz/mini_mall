"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { formatPrice } from "@/lib/money";

type CartItem = {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    imageUrl: string;
    price: number;
    stock: number;
  };
};

export function CartView({ initialItems }: { initialItems: CartItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  async function updateQuantity(item: CartItem, quantity: number) {
    if (quantity < 1) return;
    setPendingId(item.id);
    setError("");

    const response = await fetch(`/api/cart/${item.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    });
    const result = await response.json();
    setPendingId(null);

    if (!response.ok) {
      setError(result.message ?? "更新数量失败");
      return;
    }

    setItems((current) =>
      current.map((currentItem) =>
        currentItem.id === item.id ? { ...currentItem, quantity: result.quantity } : currentItem,
      ),
    );
  }

  async function removeItem(itemId: string) {
    setPendingId(itemId);
    setError("");
    const response = await fetch(`/api/cart/${itemId}`, { method: "DELETE" });
    setPendingId(null);

    if (!response.ok) {
      const result = await response.json();
      setError(result.message ?? "删除失败");
      return;
    }
    setItems((current) => current.filter(({ id }) => id !== itemId));
  }

  if (items.length === 0) {
    return (
      <div className="rounded-[2rem] border border-dashed border-zinc-300 bg-white py-20 text-center">
        <h1 className="text-3xl font-semibold">购物车还是空的</h1>
        <p className="mt-3 text-zinc-600">去挑选一些喜欢的商品吧。</p>
        <Link
          href="/"
          className="mt-8 inline-block rounded-full bg-zinc-950 px-6 py-3 font-semibold text-white hover:bg-orange-600"
        >
          浏览商品
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4">
        {error && (
          <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {items.map((item) => (
          <article
            key={item.id}
            className="grid gap-5 rounded-3xl border border-zinc-200 bg-white p-5 sm:grid-cols-[140px_1fr]"
          >
            <Link
              href={`/products/${item.product.id}`}
              className="relative aspect-square overflow-hidden rounded-2xl bg-zinc-100"
            >
              <Image src={item.product.imageUrl} alt={item.product.name} fill className="object-cover" />
            </Link>
            <div className="flex min-w-0 flex-col justify-between gap-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Link
                    href={`/products/${item.product.id}`}
                    className="text-xl font-semibold hover:text-orange-600"
                  >
                    {item.product.name}
                  </Link>
                  <p className="mt-1 text-sm text-zinc-500">
                    单价 {formatPrice(item.product.price)} · 库存 {item.product.stock}
                  </p>
                </div>
                <button
                  onClick={() => removeItem(item.id)}
                  disabled={pendingId === item.id}
                  className="text-sm text-zinc-500 hover:text-red-600 disabled:opacity-50"
                >
                  删除
                </button>
              </div>
              <div className="flex items-end justify-between gap-4">
                <div className="flex items-center rounded-full border border-zinc-300">
                  <button
                    aria-label={`减少 ${item.product.name} 数量`}
                    onClick={() => updateQuantity(item, item.quantity - 1)}
                    disabled={pendingId === item.id || item.quantity <= 1}
                    className="px-4 py-2 disabled:opacity-30"
                  >
                    −
                  </button>
                  <span className="min-w-10 text-center text-sm font-medium">{item.quantity}</span>
                  <button
                    aria-label={`增加 ${item.product.name} 数量`}
                    onClick={() => updateQuantity(item, item.quantity + 1)}
                    disabled={pendingId === item.id || item.quantity >= item.product.stock}
                    className="px-4 py-2 disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
                <p className="text-lg font-semibold text-orange-600">
                  {formatPrice(item.product.price * item.quantity)}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <aside className="h-fit rounded-3xl border border-zinc-200 bg-white p-6 lg:sticky lg:top-6">
        <h2 className="text-xl font-semibold">购物车汇总</h2>
        <div className="mt-6 flex justify-between border-t border-zinc-200 pt-6">
          <span className="text-zinc-600">商品总价</span>
          <span className="text-2xl font-semibold">{formatPrice(total)}</span>
        </div>
        <button
          disabled
          title="订单模块将在下一阶段实现"
          className="mt-6 w-full rounded-full bg-zinc-950 px-5 py-3 font-semibold text-white opacity-60"
        >
          提交订单
        </button>
        <p className="mt-3 text-center text-xs text-zinc-500">订单功能将在下一阶段开放</p>
      </aside>
    </div>
  );
}
