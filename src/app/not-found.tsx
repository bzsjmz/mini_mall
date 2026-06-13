import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f5f1] px-6 text-center">
      <div>
        <p className="text-sm font-medium tracking-[0.3em] text-orange-600">404</p>
        <h1 className="mt-4 text-4xl font-semibold">没有找到这个商品</h1>
        <p className="mt-3 text-zinc-600">它可能已经下架，或者链接有误。</p>
        <Link
          href="/"
          className="mt-8 inline-block rounded-full bg-zinc-950 px-6 py-3 font-medium text-white"
        >
          返回商品列表
        </Link>
      </div>
    </main>
  );
}
