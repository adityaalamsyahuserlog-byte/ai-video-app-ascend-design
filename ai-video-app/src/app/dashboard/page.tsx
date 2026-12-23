import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAdminUser } from "@/auth-licensing/admin";
import { Topbar } from "@/components/dashboard/Topbar";

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;

  return (
    <main className="relative z-[1] min-h-screen">
      <Topbar email={user?.email} isAdmin={isAdminUser(user)} />
      <div className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-3xl font-bold" style={{ letterSpacing: "-0.02em" }}>Dashboard</h1>
        <p className="mt-2" style={{ color: "var(--muted)" }}>Masuk sebagai {user?.email}</p>

        <div className="glass-panel mt-8 p-6 text-sm" style={{ color: "var(--muted)", borderRadius: "var(--radius)" }}>
          Fase 1 selesai: akun aktif. Fitur &quot;Buat video AI&quot; menyusul di fase berikutnya.
        </div>
      </div>
    </main>
  );
}
