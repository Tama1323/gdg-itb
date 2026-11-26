"use server";

import { after } from "next/server";
import { getSession } from "@/lib/session";
import { revalidateOpportunities } from "@/lib/revalidate-opportunities";
import { userClient } from "@/lib/supabase";

const UUID_RE = /^[0-9a-f-]{36}$/i;

export async function toggleSave(formData) {
  const session = await getSession();
  if (!session?.user) return;
  const opportunityId = String(formData.get("opportunityId") || "");
  if (!UUID_RE.test(opportunityId)) return;

  const db = userClient(session.accessToken);
  const removing = formData.get("saved") === "1";
  const { error } = removing
    ? await db.from("bookmarks").delete().eq("user_id", session.user.id).eq("opportunity_id", opportunityId)
    : await db.from("bookmarks").upsert({ user_id: session.user.id, opportunity_id: opportunityId });
  if (error) throw new Error("Gagal memperbarui peluang tersimpan.");

  if (!removing) {
    after(async () => {
      await db.from("interactions").insert({ user_id: session.user.id, opportunity_id: opportunityId, kind: "bookmark" });
    });
  }
  revalidateOpportunities();
}
