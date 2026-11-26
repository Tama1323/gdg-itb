"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { authClient } from "@/lib/supabase";
import { INVALID_RESET_LINK, RESET_PATH, recoveryCookieName } from "@/lib/recovery";
import { ACCESS_COOKIE, clearSession, safeNext, writeSession } from "@/lib/session";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readCredentials(formData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  if (!EMAIL_RE.test(email)) return { error: "Format email tidak valid." };
  if (password.length < 8) return { error: "Kata sandi minimal 8 karakter." };
  return { email, password };
}

export async function login(_prev, formData) {
  const creds = readCredentials(formData);
  if (creds.error) return { error: creds.error };

  const { data, error } = await authClient().auth.signInWithPassword(creds);
  if (error || !data?.session) {
    const unconfirmed = /confirm/i.test(error?.message || "");
    return { error: unconfirmed ? "Email belum dikonfirmasi. Cek kotak masuk email kamu." : "Email atau kata sandi salah." };
  }
  await writeSession(data.session);
  redirect(safeNext(String(formData.get("next") || "")));
}

export async function register(_prev, formData) {
  const creds = readCredentials(formData);
  if (creds.error) return { error: creds.error };
  const fullName = String(formData.get("full_name") || "").trim().slice(0, 80);
  if (!fullName) return { error: "Nama wajib diisi." };

  const { data, error } = await authClient().auth.signUp({ ...creds, options: { data: { full_name: fullName } } });
  if (error) {
    return { error: /registered|exists/i.test(error.message) ? "Email sudah terdaftar. Silakan masuk." : error.message };
  }
  if (!data.session) {
    return { notice: "Akun dibuat. Buka tautan konfirmasi di email kamu, lalu masuk." };
  }
  await writeSession(data.session);
  redirect("/onboarding");
}

export async function logout() {
  const accessToken = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (accessToken) await authClient().auth.admin.signOut(accessToken).catch(() => { });
  await clearSession();
  redirect("/");
}

export async function forgotPassword(_prev, formData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();

  if (!EMAIL_RE.test(email)) {
    return { error: "Format email tidak valid." };
  }

  const { error } = await authClient().auth.resetPasswordForEmail(email);

  if (error) {
    console.error("Reset password error:", error);
    return { error: error.message };
  }

  return {
    notice: "Jika email terdaftar, link reset kata sandi akan dikirim."
  };
}

export async function resetPassword(_prev, formData) {
  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirm_password") || "");

  if (password.length < 8) {
    return { error: "Kata sandi minimal 8 karakter." };
  }

  if (password !== confirmPassword) {
    return { error: "Konfirmasi kata sandi tidak sesuai." };
  }

  const cookieName = recoveryCookieName(formData.get("flow"));
  const store = await cookies();
  const recoverySession = cookieName && store.get(cookieName)?.value;
  if (!recoverySession) return { error: INVALID_RESET_LINK };

  const supabase = authClient();
  let sessionTokens;
  try {
    sessionTokens = JSON.parse(recoverySession);
  } catch {
    return { error: INVALID_RESET_LINK };
  }
  if (typeof sessionTokens?.access_token !== "string" || typeof sessionTokens?.refresh_token !== "string") {
    return { error: INVALID_RESET_LINK };
  }
  const { error: sessionError } = await supabase.auth.setSession(sessionTokens);
  if (sessionError) return { error: INVALID_RESET_LINK };

  const { error } = await supabase.auth.updateUser({
    password,
  });

  if (error) {
    return {
      error: "Gagal mengubah kata sandi. Silakan minta link reset baru."
    };
  }

  await supabase.auth.signOut();
  store.set(cookieName, "", { path: RESET_PATH, maxAge: 0 });
  await clearSession();

  redirect("/login");
}
