import { redirect } from "next/navigation";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

import { SettingsForm } from "./settings-form";

export async function SettingsView() {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    redirect("/auth/login?next=/settings");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("email, display_name")
    .eq("id", userId)
    .single();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-medium tracking-normal">
          설정
        </CardTitle>
        <CardDescription>프로필 정보를 확인하고 수정합니다.</CardDescription>
      </CardHeader>
      <CardContent>
        <SettingsForm
          email={profile?.email ?? claimsData?.claims?.email ?? ""}
          displayName={profile?.display_name ?? ""}
        />
      </CardContent>
    </Card>
  );
}
