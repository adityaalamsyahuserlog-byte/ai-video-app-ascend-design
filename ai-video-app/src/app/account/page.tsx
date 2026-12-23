"use client";

import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { AuthCard, AuthLink, Field, Message, SubmitButton } from "@/components/auth/ui";

export default function AccountPage() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setDone(false);
    if (next !== confirm) return setError("Konfirmasi password tidak sama.");
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    const { data: userData } = await supabase.auth.getUser();
    const email = userData.user?.email;
    if (!email) {
      setLoading(false);
      return setError("Sesi berakhir. Silakan masuk lagi.");
    }
    // Verifikasi password lama dulu.
    const { error: verifyError } = await supabase.auth.signInWithPassword({ email, password: current });
    if (verifyError) {
      setLoading(false);
      return setError("Password lama salah.");
    }
    const { error: updateError } = await supabase.auth.updateUser({ password: next });
    setLoading(false);
    if (updateError) return setError(updateError.message);
    setDone(true);
    setCurrent("");
    setNext("");
    setConfirm("");
  }

  return (
    <AuthCard title="Ganti password">
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Password lama" type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />
        <Field label="Password baru (min. 10 karakter)" type="password" autoComplete="new-password" minLength={10} maxLength={72} required value={next} onChange={(e) => setNext(e.target.value)} />
        <Field label="Ulangi password baru" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        {error && <Message kind="error">{error}</Message>}
        {done && <Message kind="success">Password berhasil diganti.</Message>}
        <SubmitButton loading={loading}>Simpan</SubmitButton>
      </form>
      <AuthLink href="/dashboard">← Kembali ke dashboard</AuthLink>
    </AuthCard>
  );
}
