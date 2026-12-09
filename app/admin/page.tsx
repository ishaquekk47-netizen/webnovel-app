"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function AdminPage() {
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
    loadNovels();
  }, []);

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

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-white">Author Dashboard</h1>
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
