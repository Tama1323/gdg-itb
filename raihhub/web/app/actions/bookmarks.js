"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { userClient } from "@/lib/supabase";

const UUID_RE = /^[0-9a-f-]{36}$/i;

export async function toggleSave(formData) {
  const session = await getSession();
  if (!session?.user) {
    return { ok: false, error: "Sesi berakhir. Silakan muat ulang atau masuk kembali." };
  }

  const opportunityId = String(formData.get("opportunityId") || "");
  if (!UUID_RE.test(opportunityId)) {
    return { ok: false, error: "ID peluang tidak valid." };
  }

  const db = userClient(session.accessToken);
  const removing = formData.get("saved") === "1";

  if (removing) {
    const { error } = await db
      .from("bookmarks")
      .delete()
      .eq("user_id", session.user.id)
      .eq("opportunity_id", opportunityId);
    if (error) {
      return { ok: false, error: "Gagal menghapus peluang tersimpan. Coba lagi." };
    }
  } else {
    const { error: bookmarkError } = await db
      .from("bookmarks")
      .upsert({ user_id: session.user.id, opportunity_id: opportunityId });
    if (bookmarkError) {
      return { ok: false, error: "Gagal menyimpan peluang. Coba lagi." };
    }
    await db
      .from("interactions")
      .insert({ user_id: session.user.id, opportunity_id: opportunityId, kind: "bookmark" })
      .then(
        () => {},
        () => {},
      );
  }

  revalidatePath("/", "layout");
  return { ok: true, saved: !removing, error: "" };
}
