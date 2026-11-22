import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import AuthLayout from "@/components/AuthLayout";
import { getSession } from "@/lib/session";

export const metadata = { title: "Daftar" };

export default async function RegisterPage() {
  const session = await getSession();
  if (session?.user) redirect("/home");
  return (
    <AuthLayout title="Buat akun" subtitle="Setelah daftar, isi profil singkat agar rekomendasi langsung muncul.">
      <AuthForm mode="register" />
    </AuthLayout>
  );
}
