import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getProductById } from "@/features/catalog/service";
import { formatPrice } from "@/lib/money";

type ProductDetailProps = {
  params: Promise<{ id: string }>;
};

export default async function ProductDetail({ params }: ProductDetailProps) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#f7f5f1] px-6 py-8 text-zinc-950">
      <div className="mx-auto max-w-7xl">
        <Link href="/" className="text-sm font-medium text-zinc-600 hover:text-zinc-950">
          ← 返回商品列表
        </Link>

        <div className="mt-8 grid overflow-hidden rounded-[2rem] border border-black/10 bg-white lg:grid-cols-2">
          <div className="relative min-h-[420px] bg-zinc-100 lg:min-h-[640px]">
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <section className="flex flex-col justify-center p-8 sm:p-14">
            <Link
              href={`/?category=${product.category.slug}`}
              className="text-sm font-medium tracking-widest text-orange-600"
            >
              {product.category.name}
            </Link>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
              {product.name}
            </h1>
            <p className="mt-5 text-3xl font-semibold text-zinc-950">
              {formatPrice(product.price)}
            </p>
            <p className="mt-8 text-lg leading-8 text-zinc-600">{product.description}</p>
            <div className="mt-10 flex items-center justify-between border-y border-zinc-200 py-5">
              <span className="text-sm text-zinc-500">库存状态</span>
              <span className="font-medium">
                {product.stock > 0 ? `现货 ${product.stock} 件` : "暂时缺货"}
              </span>
            </div>
            <button
              type="button"
              disabled
              title="购物车功能将在后续阶段开放"
              className="mt-8 rounded-full bg-zinc-950 px-6 py-4 text-base font-semibold text-white opacity-70"
            >
              加入购物车
            </button>
          </section>
        </div>
      </div>
    </main>
  );
}
