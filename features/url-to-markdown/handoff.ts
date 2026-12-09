import type { ConvertedPage } from "./page";

export const PRESET_PROMPTS = [
  "요약해줘",
  "한국어로 번역해줘",
  "쉽게 설명해줘",
] as const;
export const CUSTOM_PROMPT = "직접 입력";

/** Encoded length the ?q= link may carry before we fall back to the clipboard. */
export const HANDOFF_URL_LIMIT = 8000;

export type LlmService = "chatgpt" | "claude";

const SERVICES: Record<LlmService, { name: string; base: string }> = {
  chatgpt: { name: "ChatGPT", base: "https://chatgpt.com/" },
  claude: { name: "Claude", base: "https://claude.ai/new" },
};

export function serviceName(service: LlmService): string {
  return SERVICES[service].name;
}

/** The Markdown we export: a `# title` line followed by the body. */
export function exportMarkdown(page: ConvertedPage): string {
  return page.title ? `# ${page.title}\n\n${page.markdown}` : page.markdown;
}

/** Resolves the prompt to send; an empty custom prompt means no prompt. */
export function promptText(selected: string | null, custom: string): string {
  if (selected === CUSTOM_PROMPT) return custom.trim();
  return selected ?? "";
}

export function handoffText(prompt: string, markdown: string): string {
  return prompt ? `${prompt}\n\n---\n\n${markdown}` : markdown;
}

export type HandoffPlan =
  | { kind: "url"; url: string }
  | { kind: "clipboard"; url: string };

/** Prefills the new chat through ?q= when it fits, otherwise opens a blank chat for pasting. */
export function planHandoff(service: LlmService, text: string): HandoffPlan {
  const { base } = SERVICES[service];
  const encoded = encodeURIComponent(text);
  if (encoded.length <= HANDOFF_URL_LIMIT) {
    return { kind: "url", url: `${base}?q=${encoded}` };
  }
  return { kind: "clipboard", url: base };
}

/** File name from the title without characters file systems reject; falls back to the domain. */
export function downloadFileName(page: ConvertedPage): string {
  const cleaned = page.title
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\.+|\.+$/g, "");
  if (cleaned) return `${cleaned}.md`;
  try {
    return `${new URL(page.url).hostname}.md`;
  } catch {
    return "page.md";
  }
}
