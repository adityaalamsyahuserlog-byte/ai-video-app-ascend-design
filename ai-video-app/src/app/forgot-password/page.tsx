"use client";

import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { AuthCard, AuthLink, Field, Message, SubmitButton } from "@/components/auth/ui";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await createSupabaseBrowserClient().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    setLoading(false);
    // Pesan sukses selalu sama, supaya tidak membocorkan email mana yang terdaftar.
    if (error && error.status === 429) return setError("Terlalu banyak permintaan. Coba lagi nanti.");
    setSent(true);
  }

  return (
    <AuthCard title="Lupa password" subtitle="Kami kirim link reset ke emailmu">
      {sent ? (
        <Message kind="success">
          Jika email terdaftar, link reset sudah dikirim. Buka link itu di browser yang sama dengan yang kamu pakai sekarang.
        </Message>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <Field label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          {error && <Message kind="error">{error}</Message>}
          <SubmitButton loading={loading}>Kirim link reset</SubmitButton>
        </form>
      )}
      <AuthLink href="/login">Kembali ke halaman masuk</AuthLink>
    </AuthCard>
  );
}
