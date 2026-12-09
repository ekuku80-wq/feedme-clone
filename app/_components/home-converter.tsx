"use client";

import { useEffect, useState } from "react";

import { SaveArticle, takePendingSave, type ArticleSnapshot } from "@/features/saved-articles";
import { Converter } from "@/features/url-to-markdown";

/** The converter with a save button; restores and saves the result left behind for sign-in. */
export function HomeConverter() {
  const [restored, setRestored] = useState<ArticleSnapshot | null>(null);

  useEffect(() => {
    // sessionStorage exists only in the browser, so read it after hydration.
    const pending = takePendingSave();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from browser storage
    if (pending) setRestored(pending);
  }, []);

  return (
    <Converter
      key={restored ? "restored" : "fresh"}
      initialPage={restored ?? undefined}
      saveSlot={(page) => (
        <SaveArticle article={page} autoSave={page === restored} />
      )}
    />
  );
}
