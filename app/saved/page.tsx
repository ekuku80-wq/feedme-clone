import { SavedArticlesView } from "@/features/saved-articles/server";

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-240 px-4 pt-8 pb-16 break-keep">
      <SavedArticlesView />
    </main>
  );
}
