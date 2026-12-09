import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, password, data } = body;

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Public action: Verify reader's bundle unlock code & return chapter content
    if (action === "unlock_chapter") {
      const { novel_id, chapter_number, code } = data || {};
      if (!novel_id || !chapter_number || !code) {
        return NextResponse.json({ error: "Missing details" }, { status: 400 });
      }

      const { data: novel } = await supabaseAdmin
        .from("novels")
        .select("unlock_code")
        .eq("id", novel_id)
        .single();

      if (
        !novel ||
        !novel.unlock_code ||
        novel.unlock_code.trim().toLowerCase() !== String(code).trim().toLowerCase()
      ) {
        return NextResponse.json({ error: "Invalid unlock code" }, { status: 403 });
      }

      const { data: chapter } = await supabaseAdmin
        .from("chapters")
        .select("content")
        .eq("novel_id", novel_id)
        .eq("chapter_number", Number(chapter_number))
        .single();

      if (!chapter) {
        return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
      }

      return NextResponse.json({ content: chapter.content });
    }

    // Admin actions below require admin password
    if (!password || password !== process.env.NEXT_PUBLIC_ADMIN_PASSWORD) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (action === "get_novels") {
      const { data: novels, error } = await supabaseAdmin
        .from("novels")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ novels: novels || [] });
    }

    if (action === "get_chapters") {
      const { data: chapters, error } = await supabaseAdmin
        .from("chapters")
        .select("*")
        .eq("novel_id", data.novel_id)
        .order("chapter_number", { ascending: true });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ chapters: chapters || [] });
    }

    if (action === "create_novel") {
      const { error } = await supabaseAdmin.from("novels").insert([data]);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true });
    }

    if (action === "update_novel") {
      const { error } = await supabaseAdmin
        .from("novels")
        .update({
          title: data.title,
          slug: data.slug,
          synopsis: data.synopsis,
          bundle_price: data.bundle_price || null,
          unlock_code: data.unlock_code || null,
        })
        .eq("id", data.novel_id);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true });
    }

    if (action === "publish_chapter") {
      const { error } = await supabaseAdmin.from("chapters").insert([data]);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true });
    }

    if (action === "update_chapter") {
      const { error } = await supabaseAdmin
        .from("chapters")
        .update({
          chapter_number: data.chapter_number,
          title: data.title,
          content: data.content,
          is_free: data.is_free,
        })
        .eq("id", data.chapter_id);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true });
    }

    if (action === "delete_chapter") {
      const { error } = await supabaseAdmin
        .from("chapters")
        .delete()
        .eq("id", data.chapter_id);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true });
    }

    if (action === "delete_novel") {
      await supabaseAdmin.from("chapters").delete().eq("novel_id", data.novel_id);
      const { error } = await supabaseAdmin
        .from("novels")
        .delete()
        .eq("id", data.novel_id);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Request failed" }, { status: 500 });
  }
}
