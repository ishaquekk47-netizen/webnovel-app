export const dynamic = "force-dynamic";
export const revalidate = 0;

import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

export default async function HomePage() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data: novels } = await supabase
    .from("novels")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <header className="border-b border-zinc-800 px-6 py-4 flex justify-between items-center max-w-5xl mx-auto">
        <Link href="/" className="text-xl font-bold text-purple-400">
          VelvetChapters
        </Link>
        <Link href="/admin" className="text-sm text-zinc-400 hover:text-white">
          Admin
        </Link>
      </header>

      <section className="max-w-5xl mx-auto px-6 py-8">
        <div className="rounded-2xl bg-gradient-to-r from-rose-950 via-purple-950 to-zinc-900 p-8 border border-purple-800/30 mb-10">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            Trending Korean-Style Web Novels
          </h1>
          <p className="text-zinc-300 text-sm md:text-base">
            Read the first 25 chapters free. Unlock full access anytime.
          </p>
        </div>

        {!novels || novels.length === 0 ? (
          <p className="text-center text-zinc-400 py-12">
            No novels published yet. Go to{" "}
            <Link href="/admin" className="text-purple-400 underline">
              /admin
            </Link>{" "}
            to add your first story!
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {novels.map((novel) => (
              <Link
                key={novel.id}
                href={`/novel/${novel.slug}`}
                className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-purple-500/50 transition flex flex-col"
              >
                {novel.cover_url ? (
                  <img
                    src={novel.cover_url}
                    alt={novel.title}
                    className="w-full h-64 object-cover"
                  />
                ) : (
                  <div className="w-full h-64 bg-gradient-to-br from-purple-900/40 to-zinc-800 flex items-center justify-center text-zinc-500 text-sm">
                    No Cover
                  </div>
                )}
                <div className="p-5 flex-1 flex flex-col">
                  <h2 className="text-lg font-bold mb-2 line-clamp-1">
                    {novel.title}
                  </h2>
                  <p className="text-zinc-400 text-sm line-clamp-3">
                    {novel.synopsis}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
