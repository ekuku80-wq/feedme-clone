import { createClient } from "@/lib/supabase/server";

import type { SavedArticle } from "./types";

const COLUMNS =
  "id, url, title, author, site, published, word_count, markdown, saved_at";

type Row = {
  id: string;
  url: string;
  title: string;
  author: string;
  site: string;
  published: string;
  word_count: number;
  markdown: string;
  saved_at: string;
};

function toArticle(row: Row): SavedArticle {
  return {
    id: row.id,
    url: row.url,
    title: row.title,
    author: row.author,
    site: row.site,
    published: row.published,
    wordCount: row.word_count,
    markdown: row.markdown,
    savedAt: row.saved_at,
  };
}

/** The signed-in user's saved articles, newest save first. RLS limits rows to the owner. */
export async function listSavedArticles(): Promise<SavedArticle[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("saved_articles")
    .select(COLUMNS)
    .order("saved_at", { ascending: false });
  return (data ?? []).map(toArticle);
}

/** One saved article, or null when it does not exist or belongs to someone else. */
export async function getSavedArticle(id: string): Promise<SavedArticle | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("saved_articles")
    .select(COLUMNS)
    .eq("id", id)
    .maybeSingle();
  return data ? toArticle(data) : null;
}
