import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeftIcon } from "lucide-react";

import { Separator } from "@/components/ui/separator";
import { DeleteSavedArticle, formatSavedAt } from "@/features/saved-articles";
import { getSavedArticle } from "@/features/saved-articles/server";
import { ExportPanel, ResultView } from "@/features/url-to-markdown";

export default async function Page({ params }: PageProps<"/saved/[id]">) {
  const { id } = await params;
  const article = await getSavedArticle(id);
  if (!article) notFound();

  return (
    <main className="mx-auto flex w-full max-w-240 flex-col gap-6 px-4 pt-8 pb-16 break-keep">
      <Link
        href="/saved"
        className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeftIcon className="size-4" />
        저장한 글
      </Link>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="max-lg:order-last">
          <ResultView page={article} />
        </div>
        <ExportPanel
          page={article}
          header={
            <p className="text-[13px] text-muted-foreground">
              {formatSavedAt(article.savedAt)} 저장
            </p>
          }
          footer={
            <>
              <Separator />
              <DeleteSavedArticle id={article.id} title={article.title || article.url} />
            </>
          }
        />
      </div>
    </main>
  );
}
