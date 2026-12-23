import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAdminUser } from "@/auth-licensing/admin";

// Lapis kedua setelah proxy.ts: non-admin tidak pernah melihat halaman /admin/*.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  if (!isAdminUser(data.user)) redirect("/dashboard");
  return <>{children}</>;
}
