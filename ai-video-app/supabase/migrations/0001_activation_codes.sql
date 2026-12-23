-- Fase 1: tabel kode aktivasi.
-- Jalankan di Supabase Dashboard → SQL Editor (atau `supabase db push`).

create table if not exists public.activation_codes (
  id         uuid primary key default gen_random_uuid(),
  code       text not null unique
             check (code ~ '^[3-9A-Z]{4}-[3-9A-Z]{4}-[3-9A-Z]{4}$'),
  is_used    boolean not null default false,
  used_by    uuid references auth.users(id) on delete set null,
  used_at    timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists activation_codes_is_used_idx
  on public.activation_codes (is_used);

-- RLS aktif TANPA policy + cabut hak anon/authenticated:
-- hanya backend (service role) yang boleh menyentuh tabel ini.
alter table public.activation_codes enable row level security;
revoke all on table public.activation_codes from anon, authenticated;
