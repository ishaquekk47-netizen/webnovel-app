"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState("");

  const [novels, setNovels] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("CEO Romance");
  const [description, setDescription] = useState("");
  const [freeLimit, setFreeLimit] = useState(25);

  const [selectedNovel, setSelectedNovel] = useState("");
  const [chapterNum, setChapterNum] = useState(1);
  const [chapterTitle, setChapterTitle] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    const savedAuth = sessionStorage.getItem("admin_unlocked");
    if (savedAuth === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadNovels();
    }
  }, [isAuthenticated]);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const correctPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD;
    if (passwordInput === correctPassword) {
      setIsAuthenticated(true);
      sessionStorage.setItem("admin_unlocked", "true");
      setAuthError("");
    } else {
      setAuthError("തെറ്റായ പാസ്‌വേഡ് ആണ് നൽകിയത്. വീണ്ടും ശ്രമിക്കുക.");
    }
  }

  async function loadNovels() {
    const { data } = await supabase.from("novels").select("*");
    if (data) {
      setNovels(data);
      if (data.length > 0 && !selectedNovel) setSelectedNovel(data[0].id);
    }
  }

  async function createNovel(e: React.FormEvent) {
    e.preventDefault();
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const { error } = await supabase.from("novels").insert([
      { title, slug, genre, description, free_chapters_limit: Number(freeLimit) }
    ]);
    if (error) setStatus("Error: " + error.message);
    else {
      setStatus("Novel created successfully!");
      setTitle("");
      setDescription("");
      loadNovels();
    }
  }

  async function addChapter(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("chapters").insert([
      { novel_id: selectedNovel, chapter_number: Number(chapterNum), title: chapterTitle, content }
    ]);
    if (error) setStatus("Error: " + error.message);
    else {
      setStatus(`Chapter ${chapterNum} published!`);
      setChapterNum(Number(chapterNum) + 1);
      setChapterTitle("");
      setContent("");
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto mt-12 bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
        <h1 className="text-xl font-bold text-white text-center">🔒 Admin Login</h1>
        <p className="text-zinc-400 text-sm text-center">
          തുടരുന്നതിനായി അഡ്മിൻ പാസ്‌വേഡ് നൽകുക
        </p>
        {authError && (
          <div className="p-3 bg-rose-950 border border-rose-600 rounded-lg text-xs text-rose-200 text-center">
            {authError}
          </div>
        )}
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="password"
            placeholder="Enter Admin Password"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            required
            className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-lg text-white"
          />
          <button
            type="submit"
            className="w-full py-3 bg-rose-600 hover:bg-rose-700 rounded-lg font-semibold text-white"
          >
            Unlock Dashboard
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">Author Dashboard</h1>
        <button
          onClick={() => {
            sessionStorage.removeItem("admin_unlocked");
            setIsAuthenticated(false);
          }}
          className="text-xs px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg"
        >
          Lock / Logout
        </button>
      </div>
      {status && <div className="p-3 bg-rose-950 border border-rose-600 rounded-lg text-sm text-rose-200">{status}</div>}

      <form onSubmit={createNovel} className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl space-y-4">
        <h2 className="text-lg font-semibold text-rose-400">1. Create New Novel</h2>
        <input
          type="text"
          placeholder="Novel Title (e.g., Cold CEO's Secret Obsession)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-lg text-white"
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Genre (Romance / Thriller)"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg text-white"
          />
          <input
            type="number"
            placeholder="Free Chapters Limit (e.g. 25)"
            value={freeLimit}
            onChange={(e) => setFreeLimit(Number(e.target.value))}
            className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg text-white"
          />
        </div>
        <textarea
          placeholder="Novel Synopsis / Description..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-lg text-white"
        />
        <button type="submit" className="w-full py-3 bg-rose-600 hover:bg-rose-700 rounded-lg font-semibold">
          Create Novel
        </button>
      </form>

      <form onSubmit={addChapter} className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl space-y-4">
        <h2 className="text-lg font-semibold text-purple-400">2. Publish New Chapter</h2>
        <select
          value={selectedNovel}
          onChange={(e) => setSelectedNovel(e.target.value)}
          className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-lg text-white"
        >
          {novels.map((n) => (
            <option key={n.id} value={n.id}>{n.title}</option>
          ))}
        </select>
        <div className="grid grid-cols-3 gap-3">
          <input
            type="number"
            placeholder="Ch #"
            value={chapterNum}
            onChange={(e) => setChapterNum(Number(e.target.value))}
            required
            className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg text-white"
          />
          <input
            type="text"
            placeholder="Chapter Title"
            value={chapterTitle}
            onChange={(e) => setChapterTitle(e.target.value)}
            required
            className="col-span-2 p-3 bg-zinc-950 border border-zinc-800 rounded-lg text-white"
          />
        </div>
        <textarea
          placeholder="Paste chapter story here..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={8}
          required
          className="w-full p-3 bg-zinc-950 border border-zinc-800 rounded-lg text-white"
        />
        <button type="submit" className="w-full py-3 bg-purple-600 hover:bg-purple-700 rounded-lg font-semibold">
          Publish Chapter
        </button>
      </form>
    </div>
  );
}
