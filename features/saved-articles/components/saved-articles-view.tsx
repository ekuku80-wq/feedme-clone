import Link from "next/link";
import { BookmarkIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

import { formatSavedAt } from "../format-saved-at";
import { listSavedArticles } from "../queries";

function siteName(site: string, url: string): string {
  if (site) return site;
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export async function SavedArticlesView() {
  const articles = await listSavedArticles();

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">저장한 글</h1>
        {articles.length > 0 && (
          <p className="text-sm text-muted-foreground">
            {articles.length}개 · 최근에 저장한 순서
          </p>
        )}
      </div>

      {articles.length === 0 ? (
        <Empty className="gap-3 border border-dashed py-12">
          <EmptyHeader>
            <EmptyMedia className="mb-0 text-muted-foreground">
              <BookmarkIcon className="size-7" strokeWidth={1.5} />
            </EmptyMedia>
            <EmptyTitle className="text-[15px]">아직 저장한 글이 없어요</EmptyTitle>
            <EmptyDescription>변환한 글에서 저장을 누르면 여기에 모여요.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/" className={buttonVariants({ variant: "outline", size: "sm" })}>
              글 변환하러 가기
            </Link>
          </EmptyContent>
        </Empty>
      ) : (
        <Card className="gap-0 overflow-hidden py-0">
          <ul className="divide-y">
            {articles.map((article) => (
              <li key={article.id}>
                <Link
                  href={`/saved/${article.id}`}
                  className="flex flex-col gap-1 px-5 py-4 hover:bg-accent max-sm:px-4"
                >
                  <span className="leading-snug font-semibold">
                    {article.title || article.url}
                  </span>
                  <span className="flex flex-wrap gap-1.5 text-[13px] text-muted-foreground">
                    <span>{siteName(article.site, article.url)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatSavedAt(article.savedAt)} 저장</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
