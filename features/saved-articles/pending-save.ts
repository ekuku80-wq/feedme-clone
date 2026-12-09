import type { ArticleSnapshot } from "./types";

// sessionStorage is per tab, so only the tab that went to sign in saves on return.
const KEY = "feedme:pending-save";

export function storePendingSave(article: ArticleSnapshot) {
  sessionStorage.setItem(KEY, JSON.stringify(article));
}

/** Returns and forgets the conversion result waiting to be saved after sign-in. */
export function takePendingSave(): ArticleSnapshot | null {
  const raw = sessionStorage.getItem(KEY);
  if (raw === null) return null;
  sessionStorage.removeItem(KEY);
  try {
    return JSON.parse(raw) as ArticleSnapshot;
  } catch {
    return null;
  }
}

/** Where the save button sends a signed-out visitor. */
export const SAVE_LOGIN_PATH = "/auth/login?next=%2F&reason=save";
