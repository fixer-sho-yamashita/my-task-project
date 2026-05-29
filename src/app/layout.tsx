import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ドッジボール大会管理",
  description: "小学生ドッジボール大会の試合管理アプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
