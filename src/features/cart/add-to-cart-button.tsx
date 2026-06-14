"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type AddToCartButtonProps = {
  productId: string;
  stock: number;
  isLoggedIn: boolean;
};

export function AddToCartButton({ productId, stock, isLoggedIn }: AddToCartButtonProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function addToCart() {
    if (!isLoggedIn) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/products/${productId}`)}`);
      return;
    }

    setPending(true);
    setMessage("");
    const response = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity: 1 }),
    });
    const result = await response.json();
    setPending(false);

    if (!response.ok) {
      setMessage(result.message ?? "加入购物车失败");
      return;
    }

    setMessage("已加入购物车");
  }

  return (
    <div className="mt-8">
      <button
        type="button"
        disabled={pending || stock < 1}
        onClick={addToCart}
        className="w-full rounded-full bg-zinc-950 px-6 py-4 text-base font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? "正在加入..." : stock > 0 ? "加入购物车" : "暂时缺货"}
      </button>
      {message && (
        <p className="mt-3 text-center text-sm text-zinc-600" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
