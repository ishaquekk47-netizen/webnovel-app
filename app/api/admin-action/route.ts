import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, password, data } = body;

    if (!password || password !== process.env.NEXT_PUBLIC_ADMIN_PASSWORD) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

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
