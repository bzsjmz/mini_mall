import Image from "next/image";
import Link from "next/link";

import { formatPrice } from "@/lib/money";

type ProductCardProps = {
  product: {
    id: string;
    name: string;
    description: string;
    imageUrl: string;
    price: number;
    stock: number;
    category: {
      name: string;
    };
  };
};

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link
      href={`/products/${product.id}`}
      className="group overflow-hidden rounded-3xl border border-zinc-200 bg-white transition hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-zinc-100">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </div>
      <div className="p-5">
        <p className="text-sm text-zinc-500">{product.category.name}</p>
        <h2 className="mt-1 text-xl font-semibold text-zinc-950">{product.name}</h2>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-600">
          {product.description}
        </p>
        <div className="mt-5 flex items-end justify-between">
          <span className="text-lg font-semibold text-orange-600">
            {formatPrice(product.price)}
          </span>
          <span className="text-sm text-zinc-500">库存 {product.stock}</span>
        </div>
      </div>
    </Link>
  );
}
