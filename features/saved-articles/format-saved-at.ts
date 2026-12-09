// Saved times are shown in Korean time so server and browser render the same text.
const TIME_ZONE = "Asia/Seoul";

const dayKey = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const clock = new Intl.DateTimeFormat("ko-KR", {
  timeZone: TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
});
const monthDay = new Intl.DateTimeFormat("ko-KR", {
  timeZone: TIME_ZONE,
  month: "long",
  day: "numeric",
});
const fullDate = new Intl.DateTimeFormat("ko-KR", {
  timeZone: TIME_ZONE,
  dateStyle: "long",
});

const DAY_MS = 24 * 60 * 60 * 1000;

/** "방금 전", "오늘 오전 9:12", "어제", "11월 28일", or "2025년 11월 28일". */
export function formatSavedAt(iso: string, now = new Date()): string {
  const saved = new Date(iso);
  if (now.getTime() - saved.getTime() < 60 * 1000) return "방금 전";

  const savedDay = dayKey.format(saved);
  if (savedDay === dayKey.format(now)) return `오늘 ${clock.format(saved)}`;
  if (savedDay === dayKey.format(new Date(now.getTime() - DAY_MS))) return "어제";
  if (savedDay.slice(0, 4) === dayKey.format(now).slice(0, 4)) {
    return monthDay.format(saved);
  }
  return fullDate.format(saved);
}

/** The note under "최신 내용으로 다시 저장". */
export function savedAtNote(iso: string, now = new Date()): string {
  const label = formatSavedAt(iso, now);
  const when = label === "어제" ? label : `${label}에`;
  return `${when} 저장한 글이에요. 다시 저장하면 지금 변환한 내용으로 바뀌어요.`;
}
