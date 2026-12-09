// @vitest-environment node
import { afterEach, expect, test, vi } from "vitest";

import { convertPage } from "./convert-page";

const ARTICLE = `<!doctype html><html><head>
<title>File over app</title>
<meta name="author" content="Steph Ango">
<meta property="og:site_name" content="Steph Ango">
<meta property="article:published_time" content="2023-07-01T00:00:00+00:00">
</head><body><article>
<h1>File over app</h1>
<p>File over app is a philosophy: if you want to create digital artifacts that last, they must be files you can control, in formats that are easy to retrieve and read.</p>
<h2>Why</h2>
<ul><li>Apps are ephemeral</li><li>Files last</li></ul>
</article></body></html>`;

function mockFetch(impl: () => Promise<Response>) {
  vi.stubGlobal("fetch", vi.fn(impl));
}

afterEach(() => vi.unstubAllGlobals());

test("서버에서 받은 HTML을 defuddle로 Markdown과 메타데이터로 바꾼다 (AC 6, 9)", async () => {
  mockFetch(async () => new Response(ARTICLE, { status: 200 }));

  const result = await convertPage("https://stephango.com/file-over-app");

  expect(result.ok).toBe(true);
  if (!result.ok) return;
  expect(result.page).toMatchObject({
    title: "File over app",
    author: "Steph Ango",
    site: "Steph Ango",
    published: expect.stringContaining("2023-07-01"),
  });
  expect(result.page.wordCount).toBeGreaterThan(0);
  expect(result.page.markdown).toContain("## Why");
  expect(result.page.markdown).toMatch(/- Apps are ephemeral/);
});

test("4xx·5xx 응답은 실패다 (AC 7)", async () => {
  mockFetch(async () => new Response(ARTICLE, { status: 403 }));
  expect(await convertPage("https://news.hada.io/")).toEqual({ ok: false });
});

test("네트워크 오류는 실패다 (AC 7)", async () => {
  mockFetch(async () => {
    throw new TypeError("fetch failed");
  });
  expect(await convertPage("https://example.com/")).toEqual({ ok: false });
});

test("본문이 비어 있으면(wordCount 0) 실패다 (AC 7)", async () => {
  mockFetch(
    async () =>
      new Response(
        "<html><head><title>X</title></head><body><div id=root></div></body></html>",
        { status: 200 }
      )
  );
  expect(await convertPage("https://x.com/home")).toEqual({ ok: false });
});

test("웹 주소가 아니면 요청하지 않는다", async () => {
  mockFetch(async () => new Response(ARTICLE));
  expect(await convertPage("file:///etc/passwd")).toEqual({ ok: false });
  expect(fetch).not.toHaveBeenCalled();
});
