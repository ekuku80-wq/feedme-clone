import { Defuddle } from "defuddle/node";

import { isWebUrl, type ConvertResponse } from "./page";

const FETCH_TIMEOUT_MS = 15_000;
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";

/**
 * Fetches the page on the server (browsers are blocked by CORS) and extracts
 * its main content as Markdown with defuddle. Network errors, 4xx/5xx,
 * defuddle errors and empty extractions (wordCount 0) are all failures.
 */
export async function convertPage(url: string): Promise<ConvertResponse> {
  if (!isWebUrl(url)) return { ok: false };

  try {
    const response = await fetch(url, {
      headers: { "user-agent": USER_AGENT, accept: "text/html,*/*" },
      redirect: "follow",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!response.ok) return { ok: false };

    const html = await response.text();
    const finalUrl = response.url || url;
    const result = await Defuddle(html, finalUrl, { markdown: true });
    const markdown = (result.content ?? "").trim();
    if (!result.wordCount || !markdown) return { ok: false };

    return {
      ok: true,
      page: {
        url: finalUrl,
        title: result.title?.trim() ?? "",
        author: result.author?.trim() ?? "",
        site: result.site?.trim() ?? "",
        published: result.published?.trim() ?? "",
        wordCount: result.wordCount,
        markdown,
      },
    };
  } catch {
    return { ok: false };
  }
}
