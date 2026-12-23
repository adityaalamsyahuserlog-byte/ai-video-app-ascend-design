"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { AuthCard, Field, Message, SubmitButton } from "@/components/auth/ui";

// Dibuka lewat /auth/callback (sesi recovery sudah terpasang).
export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) return setError("Konfirmasi password tidak sama.");
    setLoading(true);
    setError(null);
    const { error } = await createSupabaseBrowserClient().auth.updateUser({ password });
    setLoading(false);
    if (error) return setError(error.message);
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <AuthCard title="Password baru">
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Password baru (min. 10 karakter)" type="password" autoComplete="new-password" minLength={10} maxLength={72} required value={password} onChange={(e) => setPassword(e.target.value)} />
        <Field label="Ulangi password" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        {error && <Message kind="error">{error}</Message>}
        <SubmitButton loading={loading}>Simpan password</SubmitButton>
      </form>
    </AuthCard>
  );
}
