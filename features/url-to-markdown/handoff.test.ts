import { describe, expect, test } from "vitest";

import {
  CUSTOM_PROMPT,
  HANDOFF_URL_LIMIT,
  downloadFileName,
  exportMarkdown,
  handoffText,
  planHandoff,
  promptText,
} from "./handoff";
import { isWebUrl, type ConvertedPage } from "./page";

const page: ConvertedPage = {
  url: "https://stephango.com/file-over-app",
  title: "File over app",
  author: "Steph Ango",
  site: "Steph Ango",
  published: "2023-07-01T00:00:00+00:00",
  wordCount: 376,
  markdown: "*File over app* is a philosophy.",
};

describe("isWebUrl (AC 3)", () => {
  test.each([
    ["https://example.com/a", true],
    ["http://example.com", true],
    ["example.com", false],
    ["ftp://example.com", false],
    ["https://localhost", false],
    ["https://", false],
  ])("%s → %s", (value, expected) => {
    expect(isWebUrl(value)).toBe(expected);
  });
});

test("내보낼 Markdown은 # 제목 한 줄 뒤에 본문이다", () => {
  expect(exportMarkdown(page)).toBe(
    "# File over app\n\n*File over app* is a philosophy."
  );
});

describe("넘기는 내용 (AC 16)", () => {
  test("프롬프트가 있으면 프롬프트 + 빈 줄 + --- + 빈 줄 + 본문", () => {
    expect(handoffText("요약해줘", "# T\n\nbody")).toBe(
      "요약해줘\n\n---\n\n# T\n\nbody"
    );
  });
  test("프롬프트가 없으면 본문만", () => {
    expect(handoffText("", "# T")).toBe("# T");
  });
  test("직접 입력이 비어 있으면 프롬프트 없음", () => {
    expect(promptText(CUSTOM_PROMPT, "   ")).toBe("");
    expect(promptText(CUSTOM_PROMPT, " 표로 ")).toBe("표로");
    expect(promptText("요약해줘", "무시")).toBe("요약해줘");
    expect(promptText(null, "")).toBe("");
  });
});

describe("LLM으로 넘기기 (AC 17, 18)", () => {
  test("한도 안이면 q 파라미터로 내용을 담는다", () => {
    expect(planHandoff("chatgpt", "a b")).toEqual({
      kind: "url",
      url: "https://chatgpt.com/?q=a%20b",
    });
    expect(planHandoff("claude", "a b")).toEqual({
      kind: "url",
      url: "https://claude.ai/new?q=a%20b",
    });
  });
  test("인코딩 길이가 한도를 넘으면 빈 새 대화와 클립보드로 넘긴다", () => {
    const atLimit = "a".repeat(HANDOFF_URL_LIMIT);
    expect(planHandoff("claude", atLimit).kind).toBe("url");
    // 한글은 인코딩하면 9배가 된다
    const long = "가".repeat(Math.ceil(HANDOFF_URL_LIMIT / 9) + 1);
    expect(planHandoff("chatgpt", long)).toEqual({
      kind: "clipboard",
      url: "https://chatgpt.com/",
    });
    expect(planHandoff("claude", long)).toEqual({
      kind: "clipboard",
      url: "https://claude.ai/new",
    });
  });
});

describe("다운로드 파일 이름", () => {
  test("제목에서 쓸 수 없는 문자를 뺀다", () => {
    expect(
      downloadFileName({ ...page, title: 'A/B: "C"? <D> | E*' })
    ).toBe("AB C D E.md");
  });
  test("제목이 없으면 도메인 이름", () => {
    expect(downloadFileName({ ...page, title: "" })).toBe("stephango.com.md");
  });
});
