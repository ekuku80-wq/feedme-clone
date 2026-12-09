import { ThemeToggle } from "@/components/theme";
import { Converter } from "@/features/url-to-markdown";

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-240 flex-col gap-8 px-4 pt-3 pb-16 break-keep">
      <header className="flex items-center justify-between border-b py-2">
        <div className="flex items-center gap-2 text-base font-semibold">
          <span className="grid size-6 place-items-center rounded-[calc(var(--radius)*0.6)] bg-primary font-mono text-xs font-bold text-primary-foreground">
            md
          </span>
          FeedMe
        </div>
        <ThemeToggle />
      </header>
      <main className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-[28px] leading-tight font-semibold tracking-tight max-sm:text-[22px]">
            웹 페이지를 Markdown으로 바꿔 LLM에 바로 넘기세요
          </h1>
          <p className="text-[15px] text-muted-foreground">
            URL을 붙여넣으면 본문만 깔끔하게 뽑아 드립니다. 복사하거나
            ChatGPT·Claude에서 바로 열 수 있어요.
          </p>
        </div>
        <Converter />
      </main>
    </div>
  );
}
