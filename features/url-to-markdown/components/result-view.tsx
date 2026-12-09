import { Card, CardContent, CardHeader } from "@/components/ui/card";

import type { ConvertedPage } from "../page";
import { MarkdownView } from "./markdown-view";

function formatPublished(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(date);
}

/** Article card: header with the metadata defuddle found, then the rendered body. */
export function ResultView({ page }: { page: ConvertedPage }) {
  const meta = [
    page.site,
    formatPublished(page.published),
    page.wordCount ? `${page.wordCount.toLocaleString("ko-KR")}단어` : "",
  ].filter(Boolean);

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <CardHeader className="gap-1.5 border-b px-6 py-5 max-sm:px-4">
        {meta.length > 0 && (
          <p className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted-foreground">
            {meta.map((item, i) => (
              <span key={i} className="flex items-center gap-1.5">
                {i > 0 && <span aria-hidden="true">·</span>}
                {item}
              </span>
            ))}
          </p>
        )}
        {page.title && (
          <h2 className="text-[22px] leading-snug font-semibold">
            {page.title}
          </h2>
        )}
        {page.author && (
          <p className="text-sm text-muted-foreground">
            글 <b className="font-medium text-foreground">{page.author}</b>
          </p>
        )}
        <a
          href={page.url}
          target="_blank"
          rel="noreferrer"
          className="text-[13px] break-all text-muted-foreground underline underline-offset-3"
        >
          {page.url}
        </a>
      </CardHeader>
      <CardContent className="px-6 pt-5 pb-7 max-sm:px-4">
        <MarkdownView markdown={page.markdown} />
      </CardContent>
    </Card>
  );
}
