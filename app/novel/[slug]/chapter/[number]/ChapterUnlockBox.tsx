"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function ChapterUnlockBox({
  novelId,
  novelTitle,
  novelSlug,
  chapterNumber,
  bundlePrice,
  supportUrl,
}: {
  novelId: string;
  novelTitle: string;
  novelSlug: string;
  chapterNumber: number;
  bundlePrice: string;
  supportUrl: string;
}) {
  const [code, setCode] = useState("");
  const [unlockedContent, setUnlockedContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const storageKey = `velvet_unlock_${novelId}`;

  const verifyCode = async (codeToTry: string, silent = false) => {
    if (!codeToTry.trim()) return;
    if (!silent) setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/admin-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "unlock_chapter",
          data: {
            novel_id: novelId,
            chapter_number: chapterNumber,
            code: codeToTry.trim(),
          },
        }),
      });
      const result = await res.json();
      if (res.ok && result.content) {
        localStorage.setItem(storageKey, codeToTry.trim());
        setUnlockedContent(result.content);
      } else {
        localStorage.removeItem(storageKey);
        if (!silent) {
          setErrorMsg("Invalid unlock code. Please check and try again.");
        }
      }
    } catch {
      if (!silent) setErrorMsg("Something went wrong. Please try again.");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    const savedCode = localStorage.getItem(storageKey);
    if (savedCode) {
      verifyCode(savedCode, true);
    }
  }, [novelId, chapterNumber]);

  if (unlockedContent !== null) {
    return (
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 text-xs px-3 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
          ✓ Bundle Unlocked
        </div>
        <div className="text-zinc-200 text-base md:text-lg leading-relaxed whitespace-pre-line border-t border-zinc-800 pt-6">
          {unlockedContent}
        </div>
      </div>
    );
  }

  return (
    <div className="border border-amber-800/50 bg-gradient-to-b from-zinc-900 to-zinc-950 rounded-2xl p-6 md:p-8 text-center space-y-5 my-8">
      <div className="w-12 h-12 mx-auto rounded-full bg-amber-950 border border-amber-700/50 flex items-center justify-center text-2xl">
        🔒
      </div>
      <div className="space-y-2">
        <h2 className="text-xl font-bold text-amber-300">
          Chapter {chapterNumber} is Locked
        </h2>
        <p className="text-zinc-300 text-sm font-medium">
          {bundlePrice || "Chapters 26+ Full Bundle Access"}
        </p>
        <p className="text-zinc-400 text-xs md:text-sm max-w-md mx-auto leading-relaxed">
          The first 25 chapters of{" "}
          <span className="text-white font-medium">{novelTitle}</span> are free.
          Get the bundle on Ko-fi / Patreon to receive your instant Unlock Code!
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <a
          href={supportUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-zinc-950 text-sm font-bold transition shadow-lg shadow-amber-950/30"
        >
          ✨ Buy Bundle on Ko-fi / Patreon
        </a>
        <Link
          href={`/novel/${novelSlug}`}
          className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium transition"
        >
          Back to Chapters
        </Link>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          verifyCode(code, false);
        }}
        className="max-w-sm mx-auto pt-4 border-t border-zinc-800/80 space-y-2"
      >
        <label className="block text-xs text-zinc-400">
          Already bought the bundle? Enter your Unlock Code:
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Enter Code (e.g. VELVET26)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="flex-1 px-3 py-2.5 rounded-xl bg-zinc-800 border border-zinc-700 text-sm text-white focus:outline-none focus:border-amber-500"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-sm font-semibold disabled:opacity-50"
          >
            {loading ? "..." : "Unlock"}
          </button>
        </div>
        {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}
      </form>
    </div>
  );
}
