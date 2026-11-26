import AuthLayout from "@/components/AuthLayout";
import ResetPasswordForm from "@/components/ResetPasswordForm";
import Link from "next/link";

export const metadata = { title: "Reset Password" };

export default async function ResetPasswordPage({ searchParams }) {
  const { token_hash } = await searchParams;

  return (
    <AuthLayout
      title="Reset Password"
      subtitle="Buat kata sandi baru untuk akun RaihHub kamu."
    >
      {typeof token_hash === "string" && token_hash ? (
        <ResetPasswordForm tokenHash={token_hash} />
      ) : (
        <div className="grid gap-4">
          <p className="text-sm text-err">
            Link reset kata sandi tidak valid.
          </p>

          <Link
            href="/login/forgot-password"
            className="text-sm text-accent"
          >
            Minta link reset baru
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}