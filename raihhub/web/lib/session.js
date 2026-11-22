import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authClient } from "./supabase";

export const ACCESS_COOKIE = "rh_at";
export const REFRESH_COOKIE = "rh_rt";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;
const EXPIRY_SKEW_MS = 15_000;

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: COOKIE_MAX_AGE,
};

function tokenExpiresAt(token) {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    return typeof payload.exp === "number" ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

/** Hanya boleh dipanggil dari Server Action / Route Handler (yang boleh menulis cookie). */
export async function writeSession(session) {
  const store = await cookies();
  store.set(ACCESS_COOKIE, session.access_token, cookieOptions);
  store.set(REFRESH_COOKIE, session.refresh_token, cookieOptions);
}

export async function clearSession() {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}

/**
 * Sesi dari cookie httpOnly. Hasil: { user, accessToken } | { needsRefresh: true } | null.
 * Token diverifikasi ke Supabase Auth, bukan hanya didekode.
 */
export const getSession = cache(async () => {
  const store = await cookies();
  const accessToken = store.get(ACCESS_COOKIE)?.value;
  const hasRefresh = Boolean(store.get(REFRESH_COOKIE)?.value);
  if (!accessToken) return hasRefresh ? { needsRefresh: true } : null;
  if (tokenExpiresAt(accessToken) - EXPIRY_SKEW_MS < Date.now()) return hasRefresh ? { needsRefresh: true } : null;

  const { data, error } = await authClient().auth.getUser(accessToken);
  if (error || !data?.user) return hasRefresh ? { needsRefresh: true } : null;
  return { user: data.user, accessToken };
});

const safeNext = (next) => (typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/home");

/** Wajib login. `nextPath` = halaman tujuan setelah refresh/login. */
export async function requireSession(nextPath) {
  const session = await getSession();
  if (session?.user) return session;
  const next = encodeURIComponent(safeNext(nextPath));
  if (session?.needsRefresh) redirect(`/auth/refresh?next=${next}`);
  redirect(`/login?next=${next}`);
}

export { safeNext };
