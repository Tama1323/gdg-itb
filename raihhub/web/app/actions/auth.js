"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { authClient } from "@/lib/supabase";
import { ACCESS_COOKIE, clearSession, safeNext, writeSession } from "@/lib/session";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readCredentials(formData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  if (!EMAIL_RE.test(email)) return { error: "Format email tidak valid.", email };
  if (password.length < 8) return { error: "Kata sandi minimal 8 karakter.", email };
  return { email, password };
}

function mapSupabaseAuthError(message, mode) {
  const msg = String(message || "");
  if (/rate limit|too many/i.test(msg)) {
    return "Terlalu banyak percobaan dalam waktu singkat. Tunggu beberapa menit lalu coba lagi.";
  }
  if (/registered|exists/i.test(msg)) {
    return "Email sudah terdaftar. Silakan masuk.";
  }
  if (/confirm/i.test(msg)) {
    return "Email belum dikonfirmasi. Cek kotak masuk atau folder spam email kamu.";
  }
  if (/sending|smtp|email/i.test(msg) && mode === "register") {
    return "Gagal mengirim email verifikasi. Coba lagi beberapa saat.";
  }
  if (/weak|password/i.test(msg) && mode === "register") {
    return "Kata sandi terlalu lemah. Gunakan minimal 8 karakter dengan kombinasi huruf dan angka.";
  }
  return mode === "login" ? "Email atau kata sandi salah." : "Gagal membuat akun. Periksa data kamu lalu coba lagi.";
}

export async function login(_prev, formData) {
  const creds = readCredentials(formData);
  if (creds.error) return { error: creds.error };

  const { data, error } = await authClient().auth.signInWithPassword(creds);
  if (error || !data?.session) {
    return { error: mapSupabaseAuthError(error?.message, "login") };
  }
  await writeSession(data.session);
  redirect(safeNext(String(formData.get("next") || "")));
}

export async function register(_prev, formData) {
  const creds = readCredentials(formData);
  if (creds.error) return { error: creds.error };
  const fullName = String(formData.get("full_name") || "").trim().slice(0, 80);
  if (!fullName) return { error: "Nama lengkap wajib diisi." };

  const { data, error } = await authClient().auth.signUp({ ...creds, options: { data: { full_name: fullName } } });
  if (error) {
    return { error: mapSupabaseAuthError(error.message, "register") };
  }
  if (!data.session) {
    return { notice: "Akun dibuat. Buka tautan konfirmasi di email kamu, lalu masuk." };
  }
  await writeSession(data.session);
  redirect("/onboarding");
}

export async function logout() {
  const accessToken = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (accessToken) await authClient().auth.admin.signOut(accessToken).catch(() => {});
  await clearSession();
  redirect("/");
}
