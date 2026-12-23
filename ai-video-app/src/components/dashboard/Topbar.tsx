import Link from "next/link";
import { BRAND } from "@/config/brand";

export function Topbar({ email, isAdmin }: { email?: string; isAdmin: boolean }) {
  return (
    <header className="flex items-center justify-between border-b px-6 py-4" style={{ borderColor: "var(--line)" }}>
      <Link href="/dashboard" className="brand !text-[15px]">
        <span className="brand-mark">▲</span>
        {BRAND.name}
      </Link>
      <nav className="flex items-center gap-5 text-sm" style={{ color: "var(--muted)" }}>
        {email && <span className="hidden sm:inline">{email}</span>}
        <Link href="/account" className="text-link" style={{ color: "var(--ink)" }}>Akun</Link>
        {isAdmin && (
          <Link href="/admin/codes" className="text-link" style={{ color: "var(--ink)" }}>Kode aktivasi</Link>
        )}
        <form action="/auth/signout" method="post">
          <button className="text-link">Keluar</button>
        </form>
      </nav>
    </header>
  );
}
