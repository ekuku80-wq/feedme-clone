import { HomeConverter } from "./_components/home-converter";

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-240 flex-col gap-8 px-4 pt-8 pb-16 break-keep">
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
        <HomeConverter />
      </main>
    </div>
  );
}
