"use client";

import { useState, useEffect } from "react";

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [novels, setNovels] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [synopsis, setSynopsis] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [creatingNovel, setCreatingNovel] = useState(false);

  const [selectedNovelId, setSelectedNovelId] = useState("");
  const [chapterNumber, setChapterNumber] = useState(1);
  const [chapterTitle, setChapterTitle] = useState("");
  const [chapterContent, setChapterContent] = useState("");
  const [isFree, setIsFree] = useState(true);
  const [publishingChapter, setPublishingChapter] = useState(false);

  const [updateCoverNovelId, setUpdateCoverNovelId] = useState("");
  const [newCoverFile, setNewCoverFile] = useState<File | null>(null);
  const [updatingCover, setUpdatingCover] = useState(false);

  const [deleteChapterNovelId, setDeleteChapterNovelId] = useState("");
  const [chaptersList, setChaptersList] = useState<any[]>([]);
  const [selectedDeleteChapterId, setSelectedDeleteChapterId] = useState("");
  const [deletingChapter, setDeletingChapter] = useState(false);

  const [deleteNovelId, setDeleteNovelId] = useState("");
  const [deletingNovel, setDeletingNovel] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === process.env.NEXT_PUBLIC_ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      fetchNovels(password);
    } else {
      alert("Wrong password!");
    }
  };

  const fetchChapters = async (novelId: string, adminPass = password) => {
    if (!novelId) {
      setChaptersList([]);
      setSelectedDeleteChapterId("");
      return;
    }
    try {
      const res = await fetch("/api/admin-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "get_chapters",
          password: adminPass,
          data: { novel_id: novelId },
        }),
      });
      const result = await res.json();
      const fetchedChapters = result.chapters || [];
      setChaptersList(fetchedChapters);
      if (fetchedChapters.length > 0) {
        setSelectedDeleteChapterId(fetchedChapters[0].id);
      } else {
        setSelectedDeleteChapterId("");
      }
    } catch (err) {
      console.error("Failed to fetch chapters:", err);
    }
  };

  const fetchNovels = async (adminPass = password) => {
    try {
      const res = await fetch("/api/admin-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "get_novels",
          password: adminPass,
        }),
      });
      const result = await res.json();
      if (result.novels) {
        setNovels(result.novels);
        if (result.novels.length > 0) {
          const firstId = result.novels[0].id;
          setSelectedNovelId(firstId);
          setUpdateCoverNovelId(firstId);
          setDeleteNovelId(firstId);
          const targetManageId = deleteChapterNovelId || firstId;
          setDeleteChapterNovelId(targetManageId);
          fetchChapters(targetManageId, adminPass);
        } else {
          setSelectedNovelId("");
          setUpdateCoverNovelId("");
          setDeleteChapterNovelId("");
          setDeleteNovelId("");
          setChaptersList([]);
          setSelectedDeleteChapterId("");
        }
      }
    } catch (err) {
      console.error("Failed to fetch novels:", err);
    }
  };

  useEffect(() => {
    if (isAuthenticated && password) {
      fetchNovels(password);
    }
  }, [isAuthenticated]);

  const handleCreateNovel = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingNovel(true);

    try {
      let coverUrl = "";

      if (coverFile) {
        const formData = new FormData();
        formData.append("file", coverFile);
        formData.append("password", password);

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) {
          throw new Error(uploadData.error || "Cover upload failed");
        }
        coverUrl = uploadData.url;
      }

      const formattedSlug = slug
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-");

      const res = await fetch("/api/admin-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_novel",
          password,
          data: {
            title,
            slug: formattedSlug,
            synopsis,
            cover_url: coverUrl || null,
          },
        }),
      });

      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || "Failed to create novel");

      alert("Novel created successfully!");
      setTitle("");
      setSlug("");
      setSynopsis("");
      setCoverFile(null);
      fetchNovels(password);
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setCreatingNovel(false);
    }
  };

  const handlePublishChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNovelId) return alert("Select a novel first!");
    setPublishingChapter(true);

    try {
      const res = await fetch("/api/admin-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "publish_chapter",
          password,
          data: {
            novel_id: selectedNovelId,
            chapter_number: Number(chapterNumber),
            title: chapterTitle,
            content: chapterContent,
            is_free: isFree,
          },
        }),
      });

      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || "Failed to publish chapter");

      alert("Chapter published!");
      setChapterNumber((prev) => Number(prev) + 1);
      setChapterTitle("");
      setChapterContent("");
      if (deleteChapterNovelId === selectedNovelId) {
        fetchChapters(selectedNovelId, password);
      }
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setPublishingChapter(false);
    }
  };

  const handleUpdateCover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateCoverNovelId) return alert("Select a novel first!");
    if (!newCoverFile) return alert("Please select a new cover image!");
    setUpdatingCover(true);

    try {
      const formData = new FormData();
      formData.append("file", newCoverFile);
      formData.append("password", password);
      formData.append("novelId", updateCoverNovelId);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) {
        throw new Error(uploadData.error || "Failed to update cover");
      }

      alert("Cover updated successfully!");
      setNewCoverFile(null);
      fetchNovels(password);
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setUpdatingCover(false);
    }
  };

  const handleDeleteChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeleteChapterId) return alert("Select a chapter first!");
    if (!confirm("Are you sure you want to delete this selected chapter?")) return;
    setDeletingChapter(true);

    try {
      const res = await fetch("/api/admin-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete_chapter",
          password,
          data: { chapter_id: selectedDeleteChapterId },
        }),
      });

      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || "Failed to delete chapter");

      alert("Selected chapter deleted!");
      fetchChapters(deleteChapterNovelId, password);
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setDeletingChapter(false);
    }
  };

  const handleDeleteNovel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteNovelId) return alert("Select a novel first!");
    if (!confirm("Are you sure you want to delete this novel and all its chapters?")) return;
    setDeletingNovel(true);

    try {
      const res = await fetch("/api/admin-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete_novel",
          password,
          data: { novel_id: deleteNovelId },
        }),
      });

      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || "Failed to delete novel");

      alert("Novel deleted successfully!");
      fetchNovels(password);
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setDeletingNovel(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="bg-zinc-900 p-6 rounded-xl border border-zinc-800 w-full max-w-sm space-y-4"
        >
          <h1 className="text-xl font-bold text-purple-400">Admin Access</h1>
          <input
            type="password"
            placeholder="Enter Admin Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700 text-white"
            required
          />
          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-purple-600 hover:bg-purple-500 font-semibold"
          >
            Login
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-4 md:p-8 max-w-3xl mx-auto space-y-10">
      <h1 className="text-2xl font-bold text-purple-400">VelvetChapters Admin</h1>

      {/* 1. Create Novel Form */}
      <form
        onSubmit={handleCreateNovel}
        className="bg-zinc-900 p-6 rounded-xl border border-zinc-800 space-y-4"
      >
        <h2 className="text-lg font-semibold">1. Create New Novel</h2>
        <input
          type="text"
          placeholder="Novel Title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
          }}
          className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700"
          required
        />
        <input
          type="text"
          placeholder="URL Slug (e.g. midnight-vow)"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700"
          required
        />
        <div>
          <label className="block text-sm text-zinc-400 mb-1">
            Cover Image (Optional)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
            className="w-full p-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-300"
          />
        </div>
        <textarea
          placeholder="Synopsis / Description"
          value={synopsis}
          onChange={(e) => setSynopsis(e.target.value)}
          rows={3}
          className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700"
          required
        />
        <button
          type="submit"
          disabled={creatingNovel}
          className="w-full py-3 rounded-lg bg-purple-600 hover:bg-purple-500 font-semibold disabled:opacity-50"
        >
          {creatingNovel ? "Uploading & Creating..." : "Create Novel"}
        </button>
      </form>

      {/* 2. Add Chapter Form */}
      <form
        onSubmit={handlePublishChapter}
        className="bg-zinc-900 p-6 rounded-xl border border-zinc-800 space-y-4"
      >
        <h2 className="text-lg font-semibold">2. Add New Chapter</h2>
        <select
          value={selectedNovelId}
          onChange={(e) => setSelectedNovelId(e.target.value)}
          className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700"
        >
          {novels.map((n) => (
            <option key={n.id} value={n.id}>
              {n.title}
            </option>
          ))}
        </select>
        <div className="flex gap-4">
          <input
            type="number"
            placeholder="Chapter #"
            value={chapterNumber}
            onChange={(e) => setChapterNumber(Number(e.target.value))}
            className="w-1/3 p-3 rounded-lg bg-zinc-800 border border-zinc-700"
            required
          />
          <input
            type="text"
            placeholder="Chapter Title"
            value={chapterTitle}
            onChange={(e) => setChapterTitle(e.target.value)}
            className="w-2/3 p-3 rounded-lg bg-zinc-800 border border-zinc-700"
            required
          />
        </div>
        <textarea
          placeholder="Paste chapter content here..."
          value={chapterContent}
          onChange={(e) => setChapterContent(e.target.value)}
          rows={8}
          className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700"
          required
        />
        <label className="flex items-center gap-2 text-sm text-zinc-300">
          <input
            type="checkbox"
            checked={isFree}
            onChange={(e) => setIsFree(e.target.checked)}
            className="w-4 h-4 accent-purple-600"
          />
          Free Chapter (Uncheck for Paid / Locked)
        </label>
        <button
          type="submit"
          disabled={publishingChapter}
          className="w-full py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold disabled:opacity-50"
        >
          {publishingChapter ? "Publishing..." : "Publish Chapter"}
        </button>
      </form>

      {/* 3. Change Novel Cover Form */}
      <form
        onSubmit={handleUpdateCover}
        className="bg-zinc-900 p-6 rounded-xl border border-zinc-800 space-y-4"
      >
        <h2 className="text-lg font-semibold">3. Change Novel Cover</h2>
        <select
          value={updateCoverNovelId}
          onChange={(e) => setUpdateCoverNovelId(e.target.value)}
          className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700"
        >
          {novels.map((n) => (
            <option key={n.id} value={n.id}>
              {n.title}
            </option>
          ))}
        </select>
        <div>
          <label className="block text-sm text-zinc-400 mb-1">
            Select New Cover Image
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setNewCoverFile(e.target.files?.[0] || null)}
            className="w-full p-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm text-zinc-300"
            required
          />
        </div>
        <button
          type="submit"
          disabled={updatingCover}
          className="w-full py-3 rounded-lg bg-blue-600 hover:bg-blue-500 font-semibold disabled:opacity-50"
        >
          {updatingCover ? "Updating Cover..." : "Update Cover"}
        </button>
      </form>

      {/* 4. Delete Chapter Form */}
      <form
        onSubmit={handleDeleteChapter}
        className="bg-zinc-900 p-6 rounded-xl border border-amber-900/40 space-y-4"
      >
        <h2 className="text-lg font-semibold text-amber-400">4. Delete Chapter</h2>
        <select
          value={deleteChapterNovelId}
          onChange={(e) => {
            setDeleteChapterNovelId(e.target.value);
            fetchChapters(e.target.value, password);
          }}
          className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700"
        >
          {novels.map((n) => (
            <option key={n.id} value={n.id}>
              {n.title}
            </option>
          ))}
        </select>

        <select
          value={selectedDeleteChapterId}
          onChange={(e) => setSelectedDeleteChapterId(e.target.value)}
          className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700"
        >
          {chaptersList.length === 0 ? (
            <option value="">No chapters available</option>
          ) : (
            chaptersList.map((ch) => (
              <option key={ch.id} value={ch.id}>
                Chapter {ch.chapter_number}: {ch.title}
              </option>
            ))
          )}
        </select>

        <button
          type="submit"
          disabled={deletingChapter || !selectedDeleteChapterId}
          className="w-full py-3 rounded-lg bg-amber-600 hover:bg-amber-500 font-semibold disabled:opacity-50"
        >
          {deletingChapter ? "Deleting..." : "Delete Selected Chapter"}
        </button>
      </form>

      {/* 5. Delete Novel Form */}
      <form
        onSubmit={handleDeleteNovel}
        className="bg-zinc-900 p-6 rounded-xl border border-red-900/40 space-y-4"
      >
        <h2 className="text-lg font-semibold text-red-400">5. Delete Novel</h2>
        <select
          value={deleteNovelId}
          onChange={(e) => setDeleteNovelId(e.target.value)}
          className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700"
        >
          {novels.map((n) => (
            <option key={n.id} value={n.id}>
              {n.title}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={deletingNovel}
          className="w-full py-3 rounded-lg bg-red-600 hover:bg-red-500 font-semibold disabled:opacity-50"
        >
          {deletingNovel ? "Deleting..." : "Delete Selected Novel"}
        </button>
      </form>
    </div>
  );
}
