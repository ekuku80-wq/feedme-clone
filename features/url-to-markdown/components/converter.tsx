"use client";

import { useRef, useState, type ReactNode } from "react";
import { CircleAlertIcon, FileTextIcon, LinkIcon, XIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldError } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

import { isWebUrl, type ConvertResponse, type ConvertedPage } from "../page";
import { ExportPanel } from "./export-panel";
import { ResultView } from "./result-view";

const SAMPLES = [
  { label: "짧은 블로그 글", url: "https://stephango.com/file-over-app" },
  {
    label: "긴 기술 블로그 글",
    url: "https://overreacted.io/a-complete-guide-to-useeffect/",
  },
  { label: "로그인이 필요한 페이지", url: "https://x.com/home" },
];

type View =
  | { status: "empty" }
  | { status: "loading" }
  | { status: "failed" }
  | { status: "done"; page: ConvertedPage };

type Props = {
  /** A result to show right away instead of the empty state. */
  initialPage?: ConvertedPage;
  /** Rendered at the top of the export panel for each result, e.g. a save button. */
  saveSlot?: (page: ConvertedPage) => ReactNode;
};

export function Converter({ initialPage, saveSlot }: Props = {}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const requestId = useRef(0);
  const [url, setUrl] = useState(initialPage?.url ?? "");
  const [invalid, setInvalid] = useState(false);
  const [view, setView] = useState<View>(
    initialPage ? { status: "done", page: initialPage } : { status: "empty" }
  );

  async function convert(value: string) {
    const target = value.trim();
    if (!isWebUrl(target)) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    setView({ status: "loading" });

    const id = ++requestId.current;
    let result: ConvertResponse;
    try {
      const response = await fetch("/api/convert", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: target }),
      });
      result = response.ok ? await response.json() : { ok: false };
    } catch {
      result = { ok: false };
    }
    if (id !== requestId.current) return;
    setView(result.ok ? { status: "done", page: result.page } : { status: "failed" });
  }

  function reset() {
    requestId.current++;
    setUrl("");
    setInvalid(false);
    setView({ status: "empty" });
    inputRef.current?.focus();
  }

  function pickSample(sample: string) {
    setUrl(sample);
    convert(sample);
  }

  return (
    <div className="flex flex-col gap-8">
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          convert(url);
        }}
      >
        <Field className="gap-2">
          <InputGroup className="h-14.5 overflow-hidden rounded-[calc(var(--radius)*1.4)] border-2 border-foreground bg-background pl-2 dark:bg-background">
            <InputGroupAddon>
              <LinkIcon className="size-4.5 text-foreground" />
            </InputGroupAddon>
            <InputGroupInput
              ref={inputRef}
              type="url"
              inputMode="url"
              autoComplete="off"
              placeholder="https://example.com/article"
              aria-label="웹 페이지 URL"
              aria-invalid={invalid}
              aria-describedby={invalid ? "url-error" : undefined}
              className="text-base"
              value={url}
              onChange={(event) => {
                setUrl(event.target.value);
                if (invalid) setInvalid(false);
              }}
            />
            {url !== "" && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-sm"
                  aria-label="지우기"
                  title="지우기"
                  onClick={reset}
                >
                  <XIcon />
                </InputGroupButton>
              </InputGroupAddon>
            )}
            <Button
              type="submit"
              className="order-last h-auto self-stretch rounded-none px-6 text-[15px] font-semibold"
            >
              <span className="max-sm:hidden">Markdown으로</span>변환
            </Button>
          </InputGroup>
          {invalid && (
            <FieldError id="url-error">
              http:// 또는 https://로 시작하는 웹 페이지 주소를 입력해 주세요.
            </FieldError>
          )}
        </Field>
      </form>

      {view.status === "empty" && <EmptyState onSample={pickSample} />}
      {view.status === "loading" && <LoadingState />}
      {view.status === "failed" && <FailedState />}
      {view.status === "done" && (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="max-lg:order-last">
            <ResultView page={view.page} />
          </div>
          <ExportPanel
            page={view.page}
            header={
              saveSlot && (
                <>
                  {saveSlot(view.page)}
                  <Separator />
                </>
              )
            }
          />
        </div>
      )}
    </div>
  );
}

function EmptyState({ onSample }: { onSample: (url: string) => void }) {
  return (
    <Empty className="gap-3 border border-dashed py-12">
      <EmptyHeader>
        <EmptyMedia className="mb-0 text-muted-foreground">
          <FileTextIcon className="size-7" strokeWidth={1.5} />
        </EmptyMedia>
        <EmptyTitle className="text-[15px]">
          변환한 본문이 여기에 표시됩니다
        </EmptyTitle>
        <EmptyDescription>
          기사, 블로그 글, 문서 페이지처럼 본문이 있는 페이지에서 잘 동작해요.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex-row flex-wrap justify-center gap-1.5 text-[13px] text-muted-foreground">
        <span>예시:</span>
        {SAMPLES.map((sample) => (
          <Button
            key={sample.url}
            variant="link"
            size="xs"
            className="h-auto px-1 text-[13px] text-muted-foreground underline underline-offset-3"
            onClick={() => onSample(sample.url)}
          >
            {sample.label}
          </Button>
        ))}
      </EmptyContent>
    </Empty>
  );
}

function LoadingState() {
  return (
    <div
      aria-busy="true"
      aria-label="변환 중"
      className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]"
    >
      <Card className="gap-0 py-0 max-lg:order-last">
        <div className="flex flex-col gap-2 border-b px-6 py-5">
          <Skeleton className="h-3.5 w-2/5" />
          <Skeleton className="h-6 w-[85%]" />
          <Skeleton className="h-3.5 w-[30%]" />
        </div>
        <div className="flex flex-col gap-2 px-6 py-5">
          {["w-full", "w-[96%]", "w-[92%]", "w-[98%]", "w-[70%]"].map((w) => (
            <Skeleton key={w} className={`h-3.5 ${w}`} />
          ))}
        </div>
      </Card>
      <Card size="sm" className="gap-2 px-4">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-9" />
        <Skeleton className="h-20" />
      </Card>
    </div>
  );
}

function FailedState() {
  return (
    <Alert>
      <CircleAlertIcon className="text-destructive!" />
      <AlertTitle className="text-destructive">
        이 페이지에서 본문을 가져오지 못했어요
      </AlertTitle>
      <AlertDescription>
        사이트가 접근을 막았거나, 로그인이 필요하거나, 본문을 스크립트로만
        그리는 페이지일 수 있어요. 주소를 확인하거나 다른 페이지로 다시 시도해
        주세요.
      </AlertDescription>
    </Alert>
  );
}
