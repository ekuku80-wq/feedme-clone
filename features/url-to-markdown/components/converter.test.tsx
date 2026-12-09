import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import type { ConvertResponse } from "../page";
import { Converter } from "./converter";

const PAGE = {
  url: "https://stephango.com/file-over-app",
  title: "File over app",
  author: "",
  site: "Steph Ango",
  published: "2023-07-01T00:00:00+00:00",
  wordCount: 376,
  markdown: "## Why\n\n- Apps are ephemeral\n\n> quote\n\n`code`",
};

let respond: (value: ConvertResponse) => void;

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          respond = (value) => resolve(Response.json(value));
        })
    )
  );
});
afterEach(() => vi.unstubAllGlobals());

const input = () => screen.getByRole("textbox", { name: "웹 페이지 URL" });

function typeUrl(value: string) {
  fireEvent.change(input(), { target: { value } });
}

async function convertTo(value: ConvertResponse) {
  fireEvent.submit(input().closest("form")!);
  await act(async () => respond(value));
}

test("빈 입력이면 빈 상태 안내가 보이고 지우기 버튼이 없다 (AC 1)", () => {
  render(<Converter />);
  expect(screen.getByText("변환한 본문이 여기에 표시됩니다")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "지우기" })).not.toBeInTheDocument();
});

test("잘못된 URL은 변환하지 않고 오류를 보이며, 고치기 시작하면 사라진다 (AC 3)", () => {
  render(<Converter />);
  typeUrl("brunch.co.kr/@minseo");
  fireEvent.click(screen.getByRole("button", { name: /변환/ }));

  expect(fetch).not.toHaveBeenCalled();
  expect(
    screen.getByText("http:// 또는 https://로 시작하는 웹 페이지 주소를 입력해 주세요.")
  ).toBeInTheDocument();
  expect(input()).toHaveAttribute("aria-invalid", "true");

  typeUrl("brunch.co.kr/@minseo-");
  expect(screen.queryByText(/http:\/\/ 또는/)).not.toBeInTheDocument();
  expect(input()).toHaveAttribute("aria-invalid", "false");
});

test("Enter(폼 제출)로 변환이 시작되고 로딩 뒤 결과가 렌더링된다 (AC 4, 5, 9, 10)", async () => {
  render(<Converter />);
  typeUrl("https://stephango.com/file-over-app");
  fireEvent.submit(input().closest("form")!);

  expect(screen.getByLabelText("변환 중")).toHaveAttribute("aria-busy", "true");
  expect(fetch).toHaveBeenCalledWith(
    "/api/convert",
    expect.objectContaining({
      body: JSON.stringify({ url: "https://stephango.com/file-over-app" }),
    })
  );

  await act(async () => respond({ ok: true, page: PAGE }));

  expect(screen.getByRole("heading", { level: 2, name: "File over app" })).toBeInTheDocument();
  // 저자가 비어 있으면 줄 자체가 없다
  expect(screen.queryByText("글")).not.toBeInTheDocument();
  expect(screen.getByText("Steph Ango")).toBeInTheDocument();
  expect(screen.getByText("2023년 7월 1일")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: PAGE.url })).toHaveAttribute("href", PAGE.url);
  // 렌더링된 Markdown
  expect(screen.getByRole("heading", { level: 2, name: "Why" })).toBeInTheDocument();
  expect(screen.getByRole("listitem")).toHaveTextContent("Apps are ephemeral");
  expect(screen.getByText("code").tagName).toBe("CODE");
});

test("추출에 실패하면 알림을 보이고 내보내기는 보이지 않는다 (AC 7)", async () => {
  render(<Converter />);
  typeUrl("https://x.com/home");
  await convertTo({ ok: false });

  expect(screen.getByRole("alert")).toHaveTextContent("이 페이지에서 본문을 가져오지 못했어요");
  expect(screen.getByRole("alert")).toHaveTextContent(/접근을 막았거나.*로그인이 필요하거나.*스크립트로만/);
  expect(screen.queryByRole("button", { name: "복사" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "ChatGPT로 열기" })).not.toBeInTheDocument();
});

test("프롬프트는 하나만 고르고, 다시 누르면 해제, 직접 입력은 입력칸과 포커스를 준다 (AC 14, 15)", async () => {
  render(<Converter />);
  typeUrl(PAGE.url);
  await convertTo({ ok: true, page: PAGE });

  const group = screen.getByRole("group", { name: "프롬프트" });
  const options = within(group).getAllByRole("button");
  expect(options.map((o) => o.textContent)).toEqual([
    "요약해줘",
    "한국어로 번역해줘",
    "쉽게 설명해줘",
    "직접 입력",
  ]);

  const summary = within(group).getByRole("button", { name: "요약해줘" });
  fireEvent.click(summary);
  expect(summary).toHaveAttribute("aria-pressed", "true");

  const custom = within(group).getByRole("button", { name: "직접 입력" });
  fireEvent.click(custom);
  expect(summary).toHaveAttribute("aria-pressed", "false");
  expect(custom).toHaveAttribute("aria-pressed", "true");
  const textarea = screen.getByRole("textbox", { name: "직접 입력한 프롬프트" });
  expect(textarea).toHaveFocus();

  fireEvent.click(custom);
  expect(custom).toHaveAttribute("aria-pressed", "false");
  expect(screen.queryByRole("textbox", { name: "직접 입력한 프롬프트" })).not.toBeInTheDocument();
});

test("새 URL을 변환하면 프롬프트와 직접 입력이 초기화된다 (AC 8, 15)", async () => {
  render(<Converter />);
  typeUrl(PAGE.url);
  await convertTo({ ok: true, page: PAGE });
  fireEvent.click(screen.getByRole("button", { name: "직접 입력" }));
  fireEvent.change(screen.getByRole("textbox", { name: "직접 입력한 프롬프트" }), {
    target: { value: "표로 정리해줘" },
  });

  typeUrl("https://example.com/other");
  await convertTo({ ok: true, page: { ...PAGE, title: "Other" } });

  expect(screen.getByRole("button", { name: "직접 입력" })).toHaveAttribute("aria-pressed", "false");
  fireEvent.click(screen.getByRole("button", { name: "직접 입력" }));
  expect(screen.getByRole("textbox", { name: "직접 입력한 프롬프트" })).toHaveValue("");
});

test("지우기는 입력, 결과, 오류, 프롬프트를 모두 비우고 입력칸에 포커스를 준다 (AC 2)", async () => {
  render(<Converter />);
  typeUrl(PAGE.url);
  await convertTo({ ok: true, page: PAGE });
  fireEvent.click(screen.getByRole("button", { name: "요약해줘" }));

  fireEvent.click(screen.getByRole("button", { name: "지우기" }));

  expect(input()).toHaveValue("");
  expect(input()).toHaveFocus();
  expect(screen.getByText("변환한 본문이 여기에 표시됩니다")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "지우기" })).not.toBeInTheDocument();

  // 오류 상태도 지운다
  typeUrl("nope");
  fireEvent.submit(input().closest("form")!);
  fireEvent.click(screen.getByRole("button", { name: "지우기" }));
  expect(screen.queryByText(/http:\/\/ 또는/)).not.toBeInTheDocument();
});
