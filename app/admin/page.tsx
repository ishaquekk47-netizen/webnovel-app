"use client";

import { useState, useEffect } from "react";

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [novels, setNovels] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [synopsis, setSynopsis] = useState("");
  const [bundlePrice, setBundlePrice] = useState("");
  const [unlockCode, setUnlockCode] = useState("");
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

  // Edit Novel States
  const [editNovelId, setEditNovelId] = useState("");
  const [editNovelTitle, setEditNovelTitle] = useState("");
  const [editNovelSlug, setEditNovelSlug] = useState("");
  const [editNovelSynopsis, setEditNovelSynopsis] = useState("");
  const [editBundlePrice, setEditBundlePrice] = useState("");
  const [editUnlockCode, setEditUnlockCode] = useState("");
  const [updatingNovel, setUpdatingNovel] = useState(false);

  // Edit Chapter States
  const [editChapterNovelId, setEditChapterNovelId] = useState("");
  const [editChaptersList, setEditChaptersList] = useState<any[]>([]);
  const [selectedEditChapterId, setSelectedEditChapterId] = useState("");
  const [editChapterNumber, setEditChapterNumber] = useState(1);
  const [editChapterTitle, setEditChapterTitle] = useState("");
  const [editChapterContent, setEditChapterContent] = useState("");
  const [editIsFree, setEditIsFree] = useState(true);
  const [updatingChapter, setUpdatingChapter] = useState(false);

  // Delete Chapter States
  const [deleteChapterNovelId, setDeleteChapterNovelId] = useState("");
  const [chaptersList, setChaptersList] = useState<any[]>([]);
  const [selectedDeleteChapterId, setSelectedDeleteChapterId] = useState("");
  const [deletingChapter, setDeletingChapter] = useState(false);

  const [deleteNovelId, setDeleteNovelId] = useState("");
  const [deletingNovel, setDeletingNovel] = useState(false);

  const generateSlug = (text: string) =>
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === process.env.NEXT_PUBLIC_ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      fetchNovels(password);
    } else {
      alert("Wrong password!");
    }
  };

  const populateEditNovelFields = (novel: any) => {
    if (!novel) {
      setEditNovelId("");
      setEditNovelTitle("");
      setEditNovelSlug("");
      setEditNovelSynopsis("");
      setEditBundlePrice("");
      setEditUnlockCode("");
      return;
    }
    setEditNovelId(novel.id);
    setEditNovelTitle(novel.title);
    setEditNovelSlug(novel.slug);
    setEditNovelSynopsis(novel.synopsis);
    setEditBundlePrice(novel.bundle_price || "");
    setEditUnlockCode(novel.unlock_code || "");
  };

  const populateEditFields = (chapter: any) => {
    if (!chapter) {
      setSelectedEditChapterId("");
      setEditChapterNumber(1);
      setEditChapterTitle("");
      setEditChapterContent("");
      setEditIsFree(true);
      return;
    }
    setSelectedEditChapterId(chapter.id);
    setEditChapterNumber(chapter.chapter_number);
    setEditChapterTitle(chapter.title);
    setEditChapterContent(chapter.content);
    setEditIsFree(chapter.is_free);
  };

  const fetchEditChapters = async (novelId: string, adminPass = password) => {
    if (!novelId) {
      setEditChaptersList([]);
      populateEditFields(null);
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
      const fetched = result.chapters || [];
      setEditChaptersList(fetched);
      if (fetched.length > 0) {
        populateEditFields(fetched[0]);
      } else {
        populateEditFields(null);
      }
    } catch (err) {
      console.error("Failed to fetch chapters for edit:", err);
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
          const firstNovel = result.novels[0];
          const firstId = firstNovel.id;
          setSelectedNovelId(firstId);
          setUpdateCoverNovelId(firstId);
          setDeleteNovelId(firstId);

          const targetEditNovel =
            result.novels.find((n: any) => n.id === editNovelId) || firstNovel;
          populateEditNovelFields(targetEditNovel);

          const targetEditId = editChapterNovelId || firstId;
          setEditChapterNovelId(targetEditId);
          fetchEditChapters(targetEditId, adminPass);

          const targetDeleteId = deleteChapterNovelId || firstId;
          setDeleteChapterNovelId(targetDeleteId);
          fetchChapters(targetDeleteId, adminPass);
        } else {
          setSelectedNovelId("");
          setUpdateCoverNovelId("");
          populateEditNovelFields(null);
          setEditChapterNovelId("");
          setDeleteChapterNovelId("");
          setDeleteNovelId("");
          setEditChaptersList([]);
          setChaptersList([]);
          setSelectedDeleteChapterId("");
          populateEditFields(null);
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

      const formattedSlug = generateSlug(slug || title);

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
            bundle_price: bundlePrice || null,
            unlock_code: unlockCode || null,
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
      setBundlePrice("");
      setUnlockCode("");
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
      const nextNum = Number(chapterNumber) + 1;
      setChapterNumber(nextNum);
      setIsFree(nextNum <= 25);
      setChapterTitle("");
      setChapterContent("");
      if (editChapterNovelId === selectedNovelId) {
        fetchEditChapters(selectedNovelId, password);
      }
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

  const handleUpdateNovel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editNovelId) return alert("Select a novel first!");
    setUpdatingNovel(true);

    try {
      const formattedSlug = generateSlug(editNovelSlug || editNovelTitle);

      const res = await fetch("/api/admin-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_novel",
          password,
          data: {
            novel_id: editNovelId,
            title: editNovelTitle,
            slug: formattedSlug,
            synopsis: editNovelSynopsis,
            bundle_price: editBundlePrice,
            unlock_code: editUnlockCode,
          },
        }),
      });

      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || "Failed to update novel");

      alert("Novel details & bundle settings updated!");
      fetchNovels(password);
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setUpdatingNovel(false);
    }
  };

  const handleUpdateChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEditChapterId) return alert("Select a chapter first!");
    setUpdatingChapter(true);

    try {
      const res = await fetch("/api/admin-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_chapter",
          password,
          data: {
            chapter_id: selectedEditChapterId,
            chapter_number: Number(editChapterNumber),
            title: editChapterTitle,
            content: editChapterContent,
            is_free: editIsFree,
          },
        }),
      });

      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || "Failed to update chapter");

      alert("Chapter updated successfully!");
      fetchEditChapters(editChapterNovelId, password);
      if (deleteChapterNovelId === editChapterNovelId) {
        fetchChapters(editChapterNovelId, password);
      }
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setUpdatingChapter(false);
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
      if (editChapterNovelId === deleteChapterNovelId) {
        fetchEditChapters(deleteChapterNovelId, password);
      }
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
            setSlug(generateSlug(e.target.value));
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Bundle Price (e.g. Ch. 26–50 Bundle — $3.99)"
            value={bundlePrice}
            onChange={(e) => setBundlePrice(e.target.value)}
            className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700 text-sm"
          />
          <input
            type="text"
            placeholder="Bundle Unlock Code (e.g. VELVET26)"
            value={unlockCode}
            onChange={(e) => setUnlockCode(e.target.value)}
            className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700 text-sm"
          />
        </div>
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
            onChange={(e) => {
              const num = Number(e.target.value);
              setChapterNumber(num);
              setIsFree(num <= 25);
            }}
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

      {/* 4. Edit Novel Details & Bundle Pricing Form */}
      <form
        onSubmit={handleUpdateNovel}
        className="bg-zinc-900 p-6 rounded-xl border border-cyan-900/40 space-y-4"
      >
        <h2 className="text-lg font-semibold text-cyan-400">
          4. Edit Novel Details & Bundle Price
        </h2>
        <select
          value={editNovelId}
          onChange={(e) => {
            const selected = novels.find((n) => n.id === e.target.value);
            populateEditNovelFields(selected || null);
          }}
          className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700"
        >
          {novels.map((n) => (
            <option key={n.id} value={n.id}>
              {n.title}
            </option>
          ))}
        </select>

        {editNovelId && (
          <>
            <input
              type="text"
              placeholder="Novel Title"
              value={editNovelTitle}
              onChange={(e) => {
                setEditNovelTitle(e.target.value);
                setEditNovelSlug(generateSlug(e.target.value));
              }}
              className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700"
              required
            />
            <input
              type="text"
              placeholder="URL Slug"
              value={editNovelSlug}
              onChange={(e) => setEditNovelSlug(e.target.value)}
              className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700"
              required
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Bundle Price (e.g. Ch. 26–50 Bundle — $3.99)"
                value={editBundlePrice}
                onChange={(e) => setEditBundlePrice(e.target.value)}
                className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700 text-sm"
              />
              <input
                type="text"
                placeholder="Bundle Unlock Code (e.g. VELVET26)"
                value={editUnlockCode}
                onChange={(e) => setEditUnlockCode(e.target.value)}
                className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700 text-sm"
              />
            </div>
            <textarea
              placeholder="Edit Synopsis / Description..."
              value={editNovelSynopsis}
              onChange={(e) => setEditNovelSynopsis(e.target.value)}
              rows={4}
              className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700"
              required
            />
          </>
        )}

        <button
          type="submit"
          disabled={updatingNovel || !editNovelId}
          className="w-full py-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 font-semibold disabled:opacity-50"
        >
          {updatingNovel ? "Saving Novel Changes..." : "Save Novel Changes"}
        </button>
      </form>

      {/* 5. Edit Chapter Form */}
      <form
        onSubmit={handleUpdateChapter}
        className="bg-zinc-900 p-6 rounded-xl border border-indigo-900/40 space-y-4"
      >
        <h2 className="text-lg font-semibold text-indigo-400">5. Edit Chapter</h2>
        <select
          value={editChapterNovelId}
          onChange={(e) => {
            setEditChapterNovelId(e.target.value);
            fetchEditChapters(e.target.value, password);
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
          value={selectedEditChapterId}
          onChange={(e) => {
            const chId = e.target.value;
            const found = editChaptersList.find((c) => c.id === chId);
            populateEditFields(found || null);
          }}
          className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700"
        >
          {editChaptersList.length === 0 ? (
            <option value="">No chapters available</option>
          ) : (
            editChaptersList.map((ch) => (
              <option key={ch.id} value={ch.id}>
                Chapter {ch.chapter_number}: {ch.title}
              </option>
            ))
          )}
        </select>

        {selectedEditChapterId && (
          <>
            <div className="flex gap-4">
              <input
                type="number"
                placeholder="Chapter #"
                value={editChapterNumber}
                onChange={(e) => setEditChapterNumber(Number(e.target.value))}
                className="w-1/3 p-3 rounded-lg bg-zinc-800 border border-zinc-700"
                required
              />
              <input
                type="text"
                placeholder="Chapter Title"
                value={editChapterTitle}
                onChange={(e) => setEditChapterTitle(e.target.value)}
                className="w-2/3 p-3 rounded-lg bg-zinc-800 border border-zinc-700"
                required
              />
            </div>
            <textarea
              placeholder="Edit chapter content..."
              value={editChapterContent}
              onChange={(e) => setEditChapterContent(e.target.value)}
              rows={8}
              className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700"
              required
            />
            <label className="flex items-center gap-2 text-sm text-zinc-300">
              <input
                type="checkbox"
                checked={editIsFree}
                onChange={(e) => setEditIsFree(e.target.checked)}
                className="w-4 h-4 accent-indigo-600"
              />
              Free Chapter (Uncheck for Paid / Locked)
            </label>
          </>
        )}

        <button
          type="submit"
          disabled={updatingChapter || !selectedEditChapterId}
          className="w-full py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-semibold disabled:opacity-50"
        >
          {updatingChapter ? "Saving Changes..." : "Save Edited Chapter"}
        </button>
      </form>

      {/* 6. Delete Chapter Form */}
      <form
        onSubmit={handleDeleteChapter}
        className="bg-zinc-900 p-6 rounded-xl border border-amber-900/40 space-y-4"
      >
        <h2 className="text-lg font-semibold text-amber-400">6. Delete Chapter</h2>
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

      {/* 7. Delete Novel Form */}
      <form
        onSubmit={handleDeleteNovel}
        className="bg-zinc-900 p-6 rounded-xl border border-red-900/40 space-y-4"
      >
        <h2 className="text-lg font-semibold text-red-400">7. Delete Novel</h2>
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
