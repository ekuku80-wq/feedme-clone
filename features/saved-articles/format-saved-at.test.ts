import { expect, test } from "vitest";

import { formatSavedAt, savedAtNote } from "./format-saved-at";

// 2026-12-09 15:30 KST
const NOW = new Date("2026-12-09T06:30:00Z");

test("1분 안에 저장한 글은 '방금 전'", () => {
  expect(formatSavedAt("2026-12-09T06:29:31Z", NOW)).toBe("방금 전");
});

test("오늘 저장한 글은 '오늘 오전 9:12'처럼 한국 시간으로 보여 준다", () => {
  expect(formatSavedAt("2026-12-09T00:12:00Z", NOW)).toBe("오늘 오전 9:12");
  expect(formatSavedAt("2026-12-09T05:05:00Z", NOW)).toBe("오늘 오후 2:05");
});

test("한국 시간으로 어제면 '어제'", () => {
  // 2026-12-08 23:50 KST
  expect(formatSavedAt("2026-12-08T14:50:00Z", NOW)).toBe("어제");
});

test("그보다 오래되면 '11월 28일', 해가 다르면 연도를 붙인다", () => {
  expect(formatSavedAt("2026-11-28T03:00:00Z", NOW)).toBe("11월 28일");
  expect(formatSavedAt("2025-11-28T03:00:00Z", NOW)).toBe("2025년 11월 28일");
});

test("이미 저장한 글 안내는 '어제'에 조사를 붙이지 않는다", () => {
  expect(savedAtNote("2026-12-08T14:50:00Z", NOW)).toBe(
    "어제 저장한 글이에요. 다시 저장하면 지금 변환한 내용으로 바뀌어요."
  );
  expect(savedAtNote("2026-11-21T03:00:00Z", NOW)).toBe(
    "11월 21일에 저장한 글이에요. 다시 저장하면 지금 변환한 내용으로 바뀌어요."
  );
});
