/** A web page converted to Markdown by the server. Empty strings mean defuddle left the field blank. */
export type ConvertedPage = {
  url: string;
  title: string;
  author: string;
  site: string;
  published: string;
  wordCount: number;
  markdown: string;
};

export type ConvertResponse =
  | { ok: true; page: ConvertedPage }
  | { ok: false };

/** Accepts only absolute http(s) addresses with a dotted host, e.g. https://example.com/a. */
export function isWebUrl(value: string): boolean {
  if (!/^https?:\/\//i.test(value)) return false;
  try {
    const url = new URL(value);
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      url.hostname.includes(".")
    );
  } catch {
    return false;
  }
}
