import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Velvet Chapters | Web Novels & Romance",
  description: "Read exclusive romance and thriller web novels.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-zinc-950 text-zinc-100 min-h-screen antialiased">
        <nav className="border-b border-zinc-800 bg-zinc-900/80 backdrop-blur sticky top-0 z-50">
          <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
            <a href="/" className="text-xl font-bold bg-gradient-to-r from-rose-400 to-purple-500 bg-clip-text text-transparent">
              VelvetChapters
            </a>
            <div className="space-x-4 text-sm">
              <a href="/admin" className="text-zinc-400 hover:text-white">Admin</a>
            </div>
          </div>
        </nav>
        <main className="max-w-4xl mx-auto px-4 py-6">
          {children}
        </main>
      </body>
    </html>
  );
}
