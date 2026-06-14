import type { Metadata } from "next";

import { SiteHeader } from "@/features/auth/site-header";

import "./globals.css";

export const metadata: Metadata = {
  title: "Mini Mall",
  description: "A compact full-stack e-commerce application.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
