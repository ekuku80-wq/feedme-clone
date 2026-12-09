import { BookmarkIcon } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { LoginForm } from "@/features/auth";

export default async function Page({ searchParams }: PageProps<"/auth/login">) {
  const { next, reason } = await searchParams;
  const nextPath = typeof next === "string" ? next : undefined;

  return (
    <div className="flex w-full flex-1 items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <LoginForm
          signUpHref={
            nextPath
              ? `/auth/sign-up?next=${encodeURIComponent(nextPath)}`
              : "/auth/sign-up"
          }
          notice={
            reason === "save" && (
              <Alert className="bg-muted">
                <BookmarkIcon />
                <AlertDescription className="text-foreground">
                  로그인하면 방금 변환한 글을 바로 저장해 드려요.
                </AlertDescription>
              </Alert>
            )
          }
        />
      </div>
    </div>
  );
}
