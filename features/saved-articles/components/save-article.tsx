"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { BookmarkIcon, CheckIcon, RefreshCwIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { getSaveStatus, saveArticle } from "../actions";
import { savedAtNote } from "../format-saved-at";
import { SAVE_LOGIN_PATH, storePendingSave } from "../pending-save";
import type { ArticleSnapshot } from "../types";

type State =
  | { kind: "checking" }
  | { kind: "signed-out" }
  | { kind: "idle" }
  | { kind: "exists"; savedAt: string }
  | { kind: "saving" }
  | { kind: "saved" }
  | { kind: "failed" };

type Props = {
  article: ArticleSnapshot;
  /** Save as soon as a signed-in visitor sees this result (return from sign-in). */
  autoSave?: boolean;
};

export function SaveArticle({ article, autoSave = false }: Props) {
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: "checking" });

  const save = useCallback(async () => {
    setState({ kind: "saving" });
    let result;
    try {
      result = await saveArticle(article);
    } catch {
      result = { ok: false, reason: "failed" } as const;
    }
    if (result.ok) {
      setState({ kind: "saved" });
      toast.success("저장했어요");
    } else {
      setState({ kind: result.reason === "signed-out" ? "signed-out" : "failed" });
    }
  }, [article]);

  useEffect(() => {
    let active = true;
    getSaveStatus(article.url)
      .then((status) => {
        if (!active) return;
        if (!status.signedIn) setState({ kind: "signed-out" });
        else if (autoSave) save();
        else if (status.savedAt) setState({ kind: "exists", savedAt: status.savedAt });
        else setState({ kind: "idle" });
      })
      .catch(() => active && setState({ kind: "idle" }));
    return () => {
      active = false;
    };
  }, [article.url, autoSave, save]);

  function onClick() {
    if (state.kind === "signed-out") {
      storePendingSave(article);
      router.push(SAVE_LOGIN_PATH);
      return;
    }
    save();
  }

  if (state.kind === "saved") {
    return (
      <div className="flex flex-col gap-2">
        <Button variant="outline" className="w-full" disabled>
          <CheckIcon data-icon="inline-start" />
          저장됨
        </Button>
        <p className="text-[13px] text-muted-foreground">
          저장한 글에서 언제든 다시 볼 수 있어요.{" "}
          <Link href="/saved" className="text-foreground underline underline-offset-3">
            저장한 글 보기
          </Link>
        </p>
      </div>
    );
  }

  if (state.kind === "exists") {
    return (
      <div className="flex flex-col gap-2">
        <Button variant="outline" className="w-full" onClick={onClick}>
          <RefreshCwIcon data-icon="inline-start" />
          최신 내용으로 다시 저장
        </Button>
        <p className="text-[13px] text-muted-foreground">
          {savedAtNote(state.savedAt)}
        </p>
      </div>
    );
  }

  const busy = state.kind === "checking" || state.kind === "saving";
  return (
    <div className="flex flex-col gap-2">
      <Button variant="outline" className="w-full" disabled={busy} onClick={onClick}>
        <BookmarkIcon data-icon="inline-start" />
        {state.kind === "saving" ? "저장 중..." : "저장"}
      </Button>
      {state.kind === "signed-out" && (
        <p className="text-[13px] text-muted-foreground">
          저장하려면 로그인이 필요해요.
        </p>
      )}
      {state.kind === "failed" && (
        <p role="alert" className="text-[13px] text-destructive">
          저장하지 못했어요. 잠시 후 다시 시도해 주세요.
        </p>
      )}
    </div>
  );
}
