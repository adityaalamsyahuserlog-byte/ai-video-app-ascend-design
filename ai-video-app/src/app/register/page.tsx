"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { AuthCard, AuthLink, Field, Message, SubmitButton } from "@/components/auth/ui";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, code }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setLoading(false);
      return setError(json.error ?? "Pendaftaran gagal.");
    }

    // Akun sudah aktif → langsung masuk.
    const { error: signInError } = await createSupabaseBrowserClient().auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (signInError) return router.push("/login");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <AuthCard title="Daftar" subtitle="Masukkan kode aktivasi yang kamu terima saat pembelian">
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Kode aktivasi" placeholder="XXXX-XXXX-XXXX" autoComplete="off" required value={code} onChange={(e) => setCode(e.target.value)} />
        <Field label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Password (min. 10 karakter)" type="password" autoComplete="new-password" minLength={10} maxLength={72} required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <Message kind="error">{error}</Message>}
        <SubmitButton loading={loading}>Buat akun</SubmitButton>
      </form>
      <AuthLink href="/login">Sudah punya akun? Masuk</AuthLink>
    </AuthCard>
  );
}
