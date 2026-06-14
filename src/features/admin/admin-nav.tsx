import Link from "next/link";

export function AdminNav() {
  return (
    <nav className="flex flex-wrap gap-2" aria-label="后台管理导航">
      {[
        ["/admin/products", "商品管理"],
        ["/admin/orders", "订单管理"],
        ["/admin/categories", "分类管理"],
      ].map(([href, label]) => (
        <Link
          key={href}
          href={href}
          className="rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-medium hover:border-zinc-950"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
