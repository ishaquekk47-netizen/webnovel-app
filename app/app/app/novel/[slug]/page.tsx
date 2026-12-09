"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function NovelPage({ params }: { params: { slug: string } }) {
  const [novel, setNovel] = useState<any>(null);
  const [chapters, setChapters] = useState<any[]>([]);
  const [activeChapter, setActiveChapter] = useState<any>(null);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    async function loadNovel() {
      const { data: novelData } = await supabase
        .from("novels")
        .select("*")
        .eq("slug", params.slug)
        .single();

      if (novelData) {
        setNovel(novelData);
        const { data: chData } = await supabase
          .from("chapters")
          .select("id, chapter_number, title")
          .eq("novel_id", novelData.id)
          .order("chapter_number", { ascending: true });
        if (chData) setChapters(chData);
      }
    }
    loadNovel();
  }, [params.slug]);

  async function readChapter(chNum: number) {
    if (!novel) return;
    if (chNum > novel.free_chapters_limit) {
      setIsLocked(true);
      setActiveChapter(null);
      return;
    }
    setIsLocked(false);
    const { data } = await supabase
      .from("chapters")
      .select("*")
      .eq("novel_id", novel.id)
      .eq("chapter_number", chNum)
      .single();
    if (data) setActiveChapter(data);
  }

  if (!novel) return <div className="text-zinc-400">Loading novel...</div>;

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
        <span className="text-xs uppercase text-rose-400 font-semibold">{novel.genre}</span>
        <h1 className="text-2xl font-bold text-white mt-1">{novel.title}</h1>
        <p className="text-zinc-400 text-sm mt-3">{novel.description}</p>
      </div>

      {isLocked && (
        <div className="bg-gradient-to-br from-rose-950 to-zinc-900 border border-rose-600 p-6 rounded-2xl text-center space-y-4">
          <h2 className="text-xl font-bold text-white">🔒 Premium Chapter Locked</h2>
          <p className="text-zinc-300 text-sm">
            You have reached the end of the free chapters ({novel.free_chapters_limit} chapters). Unlock VIP access to read all chapters!
          </p>
          <button
            onClick={() => alert("Payment Gateway (Stripe / Razorpay) will open here!")}
            className="px-6 py-3 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl"
          >
            Unlock Full Novel — $4.99/mo
          </button>
        </div>
      )}

      {activeChapter && (
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
          <div className="border-b border-zinc-800 pb-3">
            <span className="text-xs text-rose-400">Chapter {activeChapter.chapter_number}</span>
            <h2 className="text-xl font-bold text-white">{activeChapter.title}</h2>
          </div>
          <div className="text-zinc-300 leading-relaxed whitespace-pre-line text-base">
            {activeChapter.content}
          </div>
          <div className="pt-4 flex justify-between">
            <button
              onClick={() => setActiveChapter(null)}
              className="text-sm text-zinc-400 hover:text-white"
            >
              ← Back to Chapters
            </button>
            <button
              onClick={() => readChapter(activeChapter.chapter_number + 1)}
              className="px-4 py-2 bg-rose-600 rounded-lg text-sm font-semibold"
            >
              Next Chapter →
            </button>
          </div>
        </div>
      )}

      {!activeChapter && (
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-white">Chapters ({chapters.length})</h3>
          {chapters.map((ch) => {
            const locked = ch.chapter_number > novel.free_chapters_limit;
            return (
              <button
                key={ch.id}
                onClick={() => readChapter(ch.chapter_number)}
                className="w-full text-left bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 p-4 rounded-xl flex justify-between items-center transition"
              >
                <span>
                  <span className="text-zinc-500 mr-2">#{ch.chapter_number}</span>
                  <span className="text-white font-medium">{ch.title}</span>
                </span>
                <span className={`text-xs px-2 py-1 rounded ${locked ? "bg-rose-950 text-rose-400" : "bg-emerald-950 text-emerald-400"}`}>
                  {locked ? "🔒 VIP" : "FREE"}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
