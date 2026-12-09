"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

export type UpdateDisplayNameState = {
  status: "idle" | "success" | "error";
  message?: string;
};

export async function updateDisplayName(
  _prev: UpdateDisplayNameState,
  formData: FormData
): Promise<UpdateDisplayNameState> {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    return { status: "error", message: "로그인이 필요합니다." };
  }

  const raw = formData.get("display_name");
  const displayName = typeof raw === "string" ? raw.trim() : "";

  const { error } = await supabase
    .from("profiles")
    .update({ display_name: displayName || null })
    .eq("id", userId);

  if (error) {
    return { status: "error", message: error.message };
  }

  revalidatePath("/settings");
  return { status: "success", message: "저장했습니다." };
}
