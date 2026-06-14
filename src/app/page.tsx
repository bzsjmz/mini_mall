import Link from "next/link";

import { defaultProductQuery, parseProductQuery } from "@/features/catalog/schemas";
import { ProductCard } from "@/features/catalog/product-card";
import { getCategories, getProducts } from "@/features/catalog/service";

type HomeProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function catalogHref(
  query: { search: string; category: string },
  changes: { search?: string; category?: string; page?: number },
) {
  const params = new URLSearchParams();
  const search = changes.search ?? query.search;
  const category = changes.category ?? query.category;

  if (search) params.set("search", search);
  if (category) params.set("category", category);
  if (changes.page && changes.page > 1) params.set("page", String(changes.page));

  const value = params.toString();
  return value ? `/?${value}` : "/";
}

export default async function Home({ searchParams }: HomeProps) {
  const rawParams = await searchParams;
  const parsedQuery = parseProductQuery({
    search: typeof rawParams.search === "string" ? rawParams.search : undefined,
    category: typeof rawParams.category === "string" ? rawParams.category : undefined,
    page: typeof rawParams.page === "string" ? rawParams.page : undefined,
  });
  const query = parsedQuery.success ? parsedQuery.data : defaultProductQuery;
  const [{ products, pagination }, categories] = await Promise.all([
    getProducts(query),
    getCategories(),
  ]);

  return (
    <main className="min-h-screen bg-[#f7f5f1] text-zinc-950">
      <header className="border-b border-black/10 bg-[#f7f5f1]/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-xl font-bold tracking-[0.18em]">
            MINI MALL
          </Link>
          <span className="text-sm text-zinc-500">精选日常好物</span>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-14">
        <div className="max-w-3xl">
          <p className="text-sm font-medium tracking-[0.24em] text-orange-600">
            简单、实用、值得拥有
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">
            为日常挑选一点好东西
          </h1>
          <p className="mt-5 text-lg leading-8 text-zinc-600">
            浏览 Mini Mall 精选商品，按分类筛选，或搜索你正在寻找的物品。
          </p>
        </div>

        <form className="mt-10 flex max-w-2xl gap-3" action="/">
          {query.category && <input type="hidden" name="category" value={query.category} />}
          <input
            name="search"
            defaultValue={query.search}
            placeholder="搜索商品名称或描述"
            className="min-w-0 flex-1 rounded-full border border-zinc-300 bg-white px-5 py-3 outline-none transition focus:border-zinc-950"
          />
          <button className="rounded-full bg-zinc-950 px-6 py-3 font-medium text-white transition hover:bg-orange-600">
            搜索
          </button>
        </form>

        <nav className="mt-8 flex flex-wrap gap-2" aria-label="商品分类">
          <Link
            href={catalogHref(query, { category: "", page: 1 })}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              !query.category
                ? "bg-zinc-950 text-white"
                : "border border-zinc-300 bg-white hover:border-zinc-950"
            }`}
          >
            全部商品
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={catalogHref(query, { category: category.slug, page: 1 })}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                query.category === category.slug
                  ? "bg-zinc-950 text-white"
                  : "border border-zinc-300 bg-white hover:border-zinc-950"
              }`}
            >
              {category.name} · {category.productCount}
            </Link>
          ))}
        </nav>

        <div className="mt-12 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">商品列表</h2>
            <p className="mt-1 text-sm text-zinc-500">共找到 {pagination.total} 件商品</p>
          </div>
          {query.search && (
            <Link
              href={catalogHref(query, { search: "", page: 1 })}
              className="text-sm font-medium text-orange-600 hover:text-orange-700"
            >
              清除搜索
            </Link>
          )}
        </div>

        {products.length > 0 ? (
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-3xl border border-dashed border-zinc-300 bg-white py-20 text-center">
            <p className="text-lg font-medium">没有找到匹配的商品</p>
            <p className="mt-2 text-sm text-zinc-500">试试其他关键词或分类吧。</p>
          </div>
        )}

        {pagination.totalPages > 1 && (
          <nav className="mt-12 flex items-center justify-center gap-3" aria-label="商品分页">
            {pagination.page > 1 && (
              <Link
                href={catalogHref(query, { page: pagination.page - 1 })}
                className="rounded-full border border-zinc-300 bg-white px-5 py-2 text-sm font-medium hover:border-zinc-950"
              >
                上一页
              </Link>
            )}
            <span className="text-sm text-zinc-500">
              第 {pagination.page} / {pagination.totalPages} 页
            </span>
            {pagination.page < pagination.totalPages && (
              <Link
                href={catalogHref(query, { page: pagination.page + 1 })}
                className="rounded-full border border-zinc-300 bg-white px-5 py-2 text-sm font-medium hover:border-zinc-950"
              >
                下一页
              </Link>
            )}
          </nav>
        )}
      </section>
    </main>
  );
}
