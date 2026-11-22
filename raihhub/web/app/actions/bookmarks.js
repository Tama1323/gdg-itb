"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { userClient } from "@/lib/supabase";

const UUID_RE = /^[0-9a-f-]{36}$/i;

export async function toggleSave(formData) {
  const session = await getSession();
  if (!session?.user) return;
  const opportunityId = String(formData.get("opportunityId") || "");
  if (!UUID_RE.test(opportunityId)) return;

  const db = userClient(session.accessToken);
  if (formData.get("saved") === "1") {
    await db.from("bookmarks").delete().eq("user_id", session.user.id).eq("opportunity_id", opportunityId);
  } else {
    await db.from("bookmarks").upsert({ user_id: session.user.id, opportunity_id: opportunityId });
    await db.from("interactions").insert({ user_id: session.user.id, opportunity_id: opportunityId, kind: "bookmark" });
  }
  revalidatePath("/", "layout");
}
