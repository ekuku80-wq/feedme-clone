"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CopyIcon, DownloadIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import {
  CUSTOM_PROMPT,
  PRESET_PROMPTS,
  downloadFileName,
  exportMarkdown,
  handoffText,
  planHandoff,
  promptText,
  serviceName,
  type LlmService,
} from "../handoff";
import type { ConvertedPage } from "../page";

const PROMPT_OPTIONS = [...PRESET_PROMPTS, CUSTOM_PROMPT];

type Props = {
  page: ConvertedPage;
  /** Shown above the export actions, e.g. the save button. */
  header?: ReactNode;
  /** Shown below the export actions, e.g. the delete button. */
  footer?: ReactNode;
};

/** Copy, download, and LLM handoff. The chosen prompt is one-off and lives only while this panel is mounted. */
export function ExportPanel({ page, header, footer }: Props) {
  const [prompt, setPrompt] = useState<string | null>(null);
  const [customPrompt, setCustomPrompt] = useState("");
  const customRef = useRef<HTMLTextAreaElement>(null);
  const markdown = exportMarkdown(page);

  useEffect(() => {
    if (prompt === CUSTOM_PROMPT) customRef.current?.focus();
  }, [prompt]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown);
      toast.success("Markdown을 복사했어요");
    } catch {
      toast.error("클립보드에 복사하지 못했어요");
    }
  }

  function download() {
    const fileName = downloadFileName(page);
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(href);
    toast.success("파일을 저장했어요", { description: fileName });
  }

  async function openIn(service: LlmService) {
    const name = serviceName(service);
    const prompt_ = promptText(prompt, customPrompt);
    const text = handoffText(prompt_, markdown);
    const plan = planHandoff(service, text);

    if (plan.kind === "url") {
      window.open(plan.url, "_blank", "noopener,noreferrer");
      toast.success(`${name}를 새 탭에서 열었어요`, {
        description: prompt_
          ? `프롬프트 “${prompt_}”를 앞에 붙였어요.`
          : "본문만 보냈어요.",
      });
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      toast.error("클립보드에 복사하지 못했어요", {
        description: "글이 길어서 링크로 보낼 수 없어요. 다시 시도해 주세요.",
      });
      return;
    }
    window.open(plan.url, "_blank", "noopener,noreferrer");
    toast.success("글이 길어서 클립보드에 복사했어요", {
      description: `새 탭의 ${name} 입력창에 붙여넣기(Ctrl+V)만 하면 돼요.`,
    });
  }

  return (
    <Card size="sm" className="gap-4 px-4 lg:sticky lg:top-6">
      {header}
      <div>
        <p className="text-sm font-semibold">Markdown 내보내기</p>
        <p className="mt-0.5 text-[13px] text-muted-foreground">
          제목과 본문이 함께 들어갑니다.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={copy}>
          <CopyIcon data-icon="inline-start" />
          복사
        </Button>
        <Button variant="outline" onClick={download}>
          <DownloadIcon data-icon="inline-start" />
          .md 다운로드
        </Button>
      </div>
      <Separator />
      <div className="flex flex-col gap-2">
        <div>
          <p className="text-sm font-semibold">LLM에서 열기</p>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            프롬프트를 고르면 본문 앞에 붙여서 보냅니다.
          </p>
        </div>
        <ToggleGroup
          aria-label="프롬프트"
          variant="outline"
          size="sm"
          spacing={1.5}
          className="w-full flex-wrap"
          value={prompt ? [prompt] : []}
          onValueChange={(value) => setPrompt(value[0] ?? null)}
        >
          {PROMPT_OPTIONS.map((option) => (
            <ToggleGroupItem
              key={option}
              value={option}
              className="rounded-full font-normal aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {option}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {prompt === CUSTOM_PROMPT && (
          <Textarea
            ref={customRef}
            aria-label="직접 입력한 프롬프트"
            placeholder="예: 핵심 수치만 표로 정리해줘"
            value={customPrompt}
            onChange={(event) => setCustomPrompt(event.target.value)}
          />
        )}
        <div className="grid grid-cols-2 gap-2">
          <Button onClick={() => openIn("chatgpt")}>ChatGPT로 열기</Button>
          <Button onClick={() => openIn("claude")}>Claude로 열기</Button>
        </div>
      </div>
      {footer}
    </Card>
  );
}
