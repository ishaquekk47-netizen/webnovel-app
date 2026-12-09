export const dynamic = "force-dynamic";
export const revalidate = 0;

import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";

export default async function NovelPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data: novel } = await supabase
    .from("novels")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!novel) return notFound();

  const { data: chapters } = await supabase
    .from("chapters")
    .select("*")
    .eq("novel_id", novel.id)
    .order("chapter_number", { ascending: true });

  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <header className="border-b border-zinc-800 px-6 py-4 max-w-4xl mx-auto flex justify-between items-center">
        <Link href="/" className="text-purple-400 text-sm hover:underline">
          ← Back to Novels
        </Link>
        <span className="text-xs text-zinc-400">First 25 Chapters Free</span>
      </header>

      <section className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex flex-col md:flex-row gap-6 items-start mb-10">
          {novel.cover_url && (
            <img
              src={novel.cover_url}
              alt={novel.title}
              className="w-44 h-64 object-cover rounded-xl border border-zinc-800 shrink-0"
            />
          )}
          <div>
            <h1 className="text-3xl font-bold mb-3">{novel.title}</h1>
            <p className="text-zinc-300 leading-relaxed whitespace-pre-line">
              {novel.synopsis}
            </p>
          </div>
        </div>

        <h2 className="text-xl font-semibold mb-4 border-b border-zinc-800 pb-2">
          Chapters ({chapters?.length || 0})
        </h2>

        {!chapters || chapters.length === 0 ? (
          <p className="text-zinc-400 text-sm">No chapters published yet.</p>
        ) : (
          <div className="space-y-3">
            {chapters.map((chapter) => {
              const isUnlocked =
                chapter.chapter_number <= 25 && chapter.is_free !== false;

              return (
                <Link
                  key={chapter.id}
                  href={`/novel/${novel.slug}/chapter/${chapter.chapter_number}`}
                  className="flex justify-between items-center p-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-purple-500/50 transition"
                >
                  <div>
                    <span className="text-purple-400 font-medium mr-2">
                      Ch. {chapter.chapter_number}
                    </span>
                    <span>{chapter.title}</span>
                  </div>
                  {isUnlocked ? (
                    <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
                      Free
                    </span>
                  ) : (
                    <span className="text-xs px-2.5 py-1 rounded-full bg-amber-950 text-amber-400 border border-amber-800">
                      🔒 Locked
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
