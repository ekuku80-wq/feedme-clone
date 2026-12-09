"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

import type { ArticleSnapshot } from "./types";

async function currentUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return { supabase, userId: data?.claims?.sub ?? null };
}

export type SaveStatus = { signedIn: boolean; savedAt: string | null };

/** Whether the visitor is signed in and, if so, when they last saved this URL. */
export async function getSaveStatus(url: string): Promise<SaveStatus> {
  const { supabase, userId } = await currentUser();
  if (!userId) return { signedIn: false, savedAt: null };
  const { data } = await supabase
    .from("saved_articles")
    .select("saved_at")
    .eq("url", url)
    .maybeSingle();
  return { signedIn: true, savedAt: data?.saved_at ?? null };
}

export type SaveResult =
  | { ok: true }
  | { ok: false; reason: "signed-out" | "failed" };

/** Saves the snapshot, replacing an earlier save of the same URL and moving it to the top. */
export async function saveArticle(article: ArticleSnapshot): Promise<SaveResult> {
  const { supabase, userId } = await currentUser();
  if (!userId) return { ok: false, reason: "signed-out" };

  const { error } = await supabase.from("saved_articles").upsert(
    {
      user_id: userId,
      url: article.url,
      title: article.title,
      author: article.author,
      site: article.site,
      published: article.published,
      word_count: article.wordCount,
      markdown: article.markdown,
      saved_at: new Date().toISOString(),
    },
    { onConflict: "user_id,url" }
  );
  if (error) return { ok: false, reason: "failed" };

  revalidatePath("/saved");
  return { ok: true };
}

export async function deleteSavedArticle(id: string): Promise<{ ok: boolean }> {
  const { supabase, userId } = await currentUser();
  if (!userId) return { ok: false };

  const { error, count } = await supabase
    .from("saved_articles")
    .delete({ count: "exact" })
    .eq("id", id);
  if (error || count !== 1) return { ok: false };

  revalidatePath("/saved");
  return { ok: true };
}
