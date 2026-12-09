"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const [novels, setNovels] = useState<any[]>([]);
  const [ageVerified, setAgeVerified] = useState(false);

  useEffect(() => {
    const verified = localStorage.getItem("age_verified");
    if (verified === "true") setAgeVerified(true);

    async function fetchNovels() {
      const { data } = await supabase.from("novels").select("*").order("created_at", { ascending: false });
      if (data) setNovels(data);
    }
    fetchNovels();
  }, []);

  const handleVerify = () => {
    localStorage.setItem("age_verified", "true");
    setAgeVerified(true);
  };

  if (!ageVerified) {
    return (
      <div className="fixed inset-0 bg-black/95 flex items-center justify-center p-4 z-50">
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl max-w-md text-center space-y-4">
          <h2 className="text-2xl font-bold text-rose-500">18+ Mature Content Warning</h2>
          <p className="text-zinc-400 text-sm">
            This platform contains romantic, mature, and intense thriller fiction intended strictly for adults aged 18 and above.
          </p>
          <button
            onClick={handleVerify}
            className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl transition"
          >
            I am 18 or older — Enter
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-rose-950/60 to-purple-950/60 border border-rose-900/30 p-6 rounded-2xl">
        <h1 className="text-2xl font-bold text-white">Trending Korean-Style Web Novels</h1>
        <p className="text-zinc-400 text-sm mt-1">Read the first 25 chapters free. Unlock full access anytime.</p>
      </div>

      {novels.length === 0 ? (
        <div className="text-center py-12 text-zinc-500">
          No novels published yet. Go to <a href="/admin" className="text-rose-400 underline">/admin</a> to add your first story!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {novels.map((novel) => (
            <a
              key={novel.id}
              href={`/novel/${novel.slug}`}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 hover:border-rose-500/50 transition block"
            >
              <span className="text-xs uppercase tracking-wider text-rose-400 font-semibold">{novel.genre}</span>
              <h2 className="text-lg font-bold text-white mt-1">{novel.title}</h2>
              <p className="text-zinc-400 text-sm mt-2 line-clamp-2">{novel.description}</p>
              <div className="mt-4 text-xs text-zinc-500">
                First {novel.free_chapters_limit} Chapters Free
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
