import type { User } from "@supabase/supabase-js";

/** Admin = satu email di ADMIN_EMAIL, dan emailnya sudah terverifikasi. */
export function isAdminUser(user: User | null | undefined): boolean {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail || !user?.email || !user.email_confirmed_at) return false;
  return user.email.toLowerCase() === adminEmail;
}
