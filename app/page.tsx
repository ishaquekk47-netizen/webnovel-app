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
      </header>

      <section className="max-w-5xl mx-auto px-6 py-8">
        <div className="rounded-2xl bg-gradient-to-r from-purple-950/60 via-zinc-900 to-indigo-950/60 border border-purple-800/30 p-8 mb-10">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Trending Korean-Style Web Novels
          </h1>
          <p className="text-zinc-300 text-sm md:text-base">
            Read the first 25 chapters free. Unlock full access anytime.
          </p>
        </div>

        {!novels || novels.length === 0 ? (
          <div className="text-center py-16 text-zinc-400">
            <p>New stories coming soon. Stay tuned!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {novels.map((novel) => (
              <Link
                key={novel.id}
                href={`/novel/${novel.slug}`}
                className="group bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-purple-500/50 transition"
              >
                {novel.cover_url ? (
                  <img
                    src={novel.cover_url}
                    alt={novel.title}
                    className="w-full h-64 object-cover group-hover:scale-105 transition duration-300"
                  />
                ) : (
                  <div className="w-full h-64 bg-gradient-to-br from-purple-900/40 to-zinc-800 flex items-center justify-center text-zinc-500 text-sm">
                    No Cover
                  </div>
                )}
                <div className="p-4">
                  <h2 className="text-lg font-bold group-hover:text-purple-400 transition">
                    {novel.title}
                  </h2>
                  <p className="text-zinc-400 text-sm line-clamp-2 mt-1">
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
