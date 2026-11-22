import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { userClient } from "./supabase";
import { requireSession } from "./session";
import { DOMAIN_LABELS } from "./constants.mjs";
import { scoreOpportunity } from "./domain/relevance.mjs";
import { deadlineStatus, todayInJakarta } from "./domain/deadline.mjs";

export const PROFILE_COLUMNS =
  "id, full_name, university, faculty, major, level, semester, entry_year, interests, goals, " +
  "preferred_categories, skills, experiences, pref_locations, pref_work_systems, pref_compensation, " +
  "pref_scope, cv_path, cv_skills, cv_domains, cv_summary, onboarded_at, updated_at";

export const getProfile = cache(async (accessToken, userId) => {
  const { data, error } = await userClient(accessToken)
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("id", userId)
    .maybeSingle();
  if (error) throw new Error(`Gagal memuat profil: ${error.message}`);
  return data;
});

/** Wajib login + sudah onboarding. */
export async function requireProfile(nextPath) {
  const session = await requireSession(nextPath);
  const profile = await getProfile(session.accessToken, session.user.id);
  if (!profile?.onboarded_at) redirect("/onboarding");
  return { session, profile };
}

async function savedDomainCounts(db, userId) {
  const { data, error } = await db
    .from("bookmarks")
    .select("opportunity_id, opportunities(domains)")
    .eq("user_id", userId);
  if (error) throw new Error(`Gagal memuat peluang tersimpan: ${error.message}`);
  const counts = {};
  const ids = new Set();
  for (const row of data || []) {
    ids.add(row.opportunity_id);
    for (const d of row.opportunities?.domains || []) counts[d] = (counts[d] || 0) + 1;
  }
  return { counts, ids };
}

function decorate(opp, profile, saved, today) {
  return {
    ...opp,
    deadlineStatus: deadlineStatus(opp, today),
    saved: saved.ids.has(opp.id),
    match: scoreOpportunity(profile, opp, { domainLabels: DOMAIN_LABELS, savedDomainCounts: saved.counts }),
    openUrl: opp.official_url || opp.source_url || opp.registration_url,
  };
}

/** Semua peluang aktif + skor relevansi untuk user (dipakai Home & Explore). */
export const getScoredOpportunities = cache(async (accessToken, profile) => {
  const db = userClient(accessToken);
  const [{ data, error }, saved] = await Promise.all([
    db.rpc("opportunity_candidates", { p_include_expired: false, p_limit: 500 }),
    savedDomainCounts(db, profile.id),
  ]);
  if (error) throw new Error(`Gagal memuat peluang: ${error.message}`);
  const today = todayInJakarta();
  return { today, items: (data || []).map((o) => decorate(o, profile, saved, today)) };
});

export const getScoredOpportunity = cache(async (accessToken, profile, id) => {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const db = userClient(accessToken);
  const [{ data, error }, saved] = await Promise.all([
    db.rpc("opportunity_candidates", { p_id: id, p_limit: 1 }),
    savedDomainCounts(db, profile.id),
  ]);
  if (error) throw new Error(`Gagal memuat peluang: ${error.message}`);
  const opp = data?.[0];
  return opp ? decorate(opp, profile, saved, todayInJakarta()) : null;
});

export async function getSavedOpportunities(accessToken, profile) {
  const db = userClient(accessToken);
  const [{ data: bookmarks, error }, saved] = await Promise.all([
    db
      .from("bookmarks")
      .select("opportunity_id, created_at")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false }),
    savedDomainCounts(db, profile.id),
  ]);
  if (error) throw new Error(`Gagal memuat peluang tersimpan: ${error.message}`);
  if (!bookmarks?.length) return [];

  const { data, error: oppError } = await db.rpc("opportunity_candidates", {
    p_include_expired: true,
    p_limit: 1000,
  });
  if (oppError) throw new Error(`Gagal memuat peluang: ${oppError.message}`);
  const byId = new Map((data || []).map((o) => [o.id, o]));
  const today = todayInJakarta();
  return bookmarks
    .map((b) => byId.get(b.opportunity_id))
    .filter(Boolean)
    .map((o) => decorate(o, profile, saved, today));
}

export async function logView(accessToken, userId, opportunityId) {
  await userClient(accessToken)
    .from("interactions")
    .insert({ user_id: userId, opportunity_id: opportunityId, kind: "view" })
    .then(
      () => {},
      () => {},
    );
}
