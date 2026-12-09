# 게시일 표시가 UTC 기준이라 하루 당겨질 수 있음

- 증상: `features/url-to-markdown/components/result-view.tsx`의 `formatPublished`가 `timeZone: "UTC"`로 포맷해, `2026-12-09T00:30:00+09:00` 같은 게시일이 "2026년 12월 8일"로 보입니다.
- 근거: URL→Markdown 구현의 `code-review low` 지적. 수용 기준 9(게시일 표시)는 깨지지 않아 미뤘습니다.
- 다음 단계: 원문 문자열의 날짜 부분을 그대로 쓰거나 오프셋을 보존해 포맷합니다.
