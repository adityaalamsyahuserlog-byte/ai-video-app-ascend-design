"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { AuthCard, AuthLink, Field, Message, SubmitButton } from "@/components/auth/ui";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    params.get("error") === "link" ? "Link tidak valid atau sudah kedaluwarsa. Minta link baru." : null
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await createSupabaseBrowserClient().auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (error) return setError("Email atau password salah.");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <AuthCard title="Masuk" subtitle="Masuk ke akun AI Video kamu">
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <Message kind="error">{error}</Message>}
        <SubmitButton loading={loading}>Masuk</SubmitButton>
      </form>
      <div className="flex justify-between">
        <AuthLink href="/register">Daftar dengan kode aktivasi</AuthLink>
        <AuthLink href="/forgot-password">Lupa password?</AuthLink>
      </div>
    </AuthCard>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
