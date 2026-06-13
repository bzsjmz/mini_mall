export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-6">
      <section className="max-w-xl text-center">
        <p className="mb-3 text-sm font-medium tracking-[0.3em] text-zinc-500">
          MINI MALL
        </p>
        <h1 className="text-5xl font-semibold tracking-tight text-zinc-950">
          项目框架已就绪
        </h1>
        <p className="mt-5 text-lg leading-8 text-zinc-600">
          一个使用 Next.js、TypeScript、Prisma、SQLite 与 Tailwind CSS
          构建的微型电商项目。
        </p>
      </section>
    </main>
  );
}
