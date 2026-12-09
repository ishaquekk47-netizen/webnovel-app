export const dynamic = "force-dynamic";
export const revalidate = 0;

import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";

export default async function ChapterReaderPage({
  params,
}: {
  params: Promise<{ slug: string; number: string }>;
}) {
  const { slug, number } = await params;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data: novel } = await supabase
    .from("novels")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!novel) notFound();

  const { data: chapter } = await supabase
    .from("chapters")
    .select("*")
    .eq("novel_id", novel.id)
    .eq("chapter_number", Number(number))
    .single();

  if (!chapter) notFound();

  const isUnlocked =
    chapter.chapter_number <= 25 && chapter.is_free !== false;

  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <header className="border-b border-zinc-800 px-6 py-4 flex justify-between items-center max-w-3xl mx-auto">
        <Link
          href={`/novel/${novel.slug}`}
          className="text-sm text-purple-400 hover:underline"
        >
          ← {novel.title}
        </Link>
        <span className="text-xs text-zinc-500">
          Chapter {chapter.chapter_number}
        </span>
      </header>

      <article className="max-w-3xl mx-auto px-6 py-10 space-y-6">
        <h1 className="text-2xl md:text-3xl font-bold text-purple-300">
          Chapter {chapter.chapter_number}: {chapter.title}
        </h1>

        {isUnlocked ? (
          <div className="text-zinc-200 text-base md:text-lg leading-relaxed whitespace-pre-line border-t border-zinc-800 pt-6">
            {chapter.content}
          </div>
        ) : (
          <div className="border border-amber-800/50 bg-gradient-to-b from-zinc-900 to-zinc-950 rounded-2xl p-8 text-center space-y-4 my-8">
            <div className="w-12 h-12 mx-auto rounded-full bg-amber-950 border border-amber-700/50 flex items-center justify-center text-2xl">
              🔒
            </div>
            <h2 className="text-xl font-bold text-amber-300">
              Chapter {chapter.chapter_number} is Locked
            </h2>
            <p className="text-zinc-400 text-sm max-w-md mx-auto leading-relaxed">
              The first 25 chapters of{" "}
              <span className="text-white font-medium">{novel.title}</span> are
              completely free to read. Full chapter access and supporter unlocks
              are coming soon!
            </p>
            <div className="pt-2">
              <Link
                href={`/novel/${novel.slug}`}
                className="inline-block px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-sm font-semibold transition"
              >
                Back to Chapter List
              </Link>
            </div>
          </div>
        )}

        <div className="flex justify-between pt-8 border-t border-zinc-800">
          {chapter.chapter_number > 1 ? (
            <Link
              href={`/novel/${novel.slug}/chapter/${chapter.chapter_number - 1}`}
              className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm"
            >
              ← Previous Chapter
            </Link>
          ) : (
            <div />
          )}

          <Link
            href={`/novel/${novel.slug}/chapter/${chapter.chapter_number + 1}`}
            className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-sm font-semibold"
          >
            Next Chapter →
          </Link>
        </div>
      </article>
    </main>
  );
}
