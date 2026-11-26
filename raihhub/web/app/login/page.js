import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import AuthLayout from "@/components/AuthLayout";
import { getSession, safeNext } from "@/lib/session";
import Link from "next/link";

export const metadata = { title: "Masuk" };

export default async function LoginPage({ searchParams }) {
  const { next } = await searchParams;
  const session = await getSession();
  if (session?.user) redirect(safeNext(next));
  return (
    <AuthLayout title="Masuk" subtitle="Lanjutkan ke rekomendasi peluang kamu.">
      <AuthForm mode="login" next={typeof next === "string" ? next : ""} />
    </AuthLayout>
  );
}
