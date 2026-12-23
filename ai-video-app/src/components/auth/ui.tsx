import Link from "next/link";
import type { InputHTMLAttributes, ReactNode } from "react";
import { BRAND } from "@/config/brand";

export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <main className="relative z-[1] flex min-h-screen items-center justify-center px-4 py-16">
      <div className="glass-panel w-full max-w-sm p-8">
        <Link href="/" className="brand mb-6 inline-flex !text-[15px]">
          <span className="brand-mark">▲</span>
          {BRAND.name}
        </Link>
        <h1 className="text-2xl font-bold" style={{ letterSpacing: "-0.02em" }}>{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm" style={{ color: "var(--muted)" }}>{subtitle}</p>}
        <div className="mt-7 space-y-4">{children}</div>
      </div>
    </main>
  );
}

export function Field({ label, ...props }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-sm" style={{ color: "var(--muted)" }}>
      {label}
      <input {...props} className="field-input" />
    </label>
  );
}

export function SubmitButton({ loading, children }: { loading: boolean; children: ReactNode }) {
  return (
    <button type="submit" disabled={loading} className="btn btn-primary w-full">
      {loading ? "Memproses..." : children}
    </button>
  );
}

export function Message({ kind, children }: { kind: "error" | "success"; children: ReactNode }) {
  const isError = kind === "error";
  return (
    <p
      role={isError ? "alert" : "status"}
      className="rounded-xl px-3.5 py-2.5 text-sm"
      style={{
        background: isError ? "rgba(239,68,68,.12)" : "rgba(93,240,168,.12)",
        color: isError ? "#fca5a5" : "var(--accent)",
        border: `1px solid ${isError ? "rgba(239,68,68,.25)" : "rgba(93,240,168,.25)"}`,
      }}
    >
      {children}
    </p>
  );
}

export function AuthLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-link">
      {children}
    </Link>
  );
}
