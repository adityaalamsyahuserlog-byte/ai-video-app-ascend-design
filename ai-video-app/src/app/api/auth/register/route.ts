import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { registerSchema } from "@/auth-licensing/schemas";
import { isSameOrigin } from "@/lib/security/same-origin";
import { clientIp, rateLimit } from "@/lib/security/rate-limit";

const INVALID_CODE = "Kode aktivasi tidak valid atau sudah dipakai.";

// POST /api/auth/register  { email, password, code }
// Alur: klaim kode secara atomik → buat akun → catat used_by.
// Kalau pembuatan akun gagal, kode DILEPAS lagi supaya tidak hangus.
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!rateLimit(`register:${clientIp(req.headers)}`, 8, 10 * 60_000)) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body JSON tidak valid" }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Input tidak valid" },
      { status: 400 }
    );
  }
  const { email, password, code } = parsed.data;

  // Email admin tidak boleh didaftarkan lewat kode aktivasi (cegah perebutan
  // akun admin). Akun admin dibuat manual di dashboard Supabase.
  if (email === process.env.ADMIN_EMAIL?.trim().toLowerCase()) {
    return NextResponse.json({ error: "Email ini tidak dapat didaftarkan." }, { status: 400 });
  }

  const db = getSupabaseAdmin();

  // 1) Klaim kode: UPDATE bersyarat di Postgres bersifat atomik, jadi dua
  //    request bersamaan dengan kode yang sama tidak mungkin sama-sama lolos.
  //    (Jangan pakai .maybeSingle() di sini: pada UPDATE ia melempar error
  //    saat 0 baris cocok, bukan mengembalikan null.)
  const { data: claimedRows, error: claimError } = await db
    .from("activation_codes")
    .update({ is_used: true, used_at: new Date().toISOString() })
    .eq("code", code)
    .eq("is_used", false)
    .select("id");
  const claimed = claimedRows?.[0];

  if (claimError) {
    console.error("[register] claim error", claimError.message);
    return NextResponse.json({ error: "Terjadi kesalahan server." }, { status: 500 });
  }
  if (!claimed) {
    return NextResponse.json({ error: INVALID_CODE }, { status: 400 });
  }

  // 2) Buat akun. Kode aktivasi adalah bukti pembelian, jadi email langsung
  //    dianggap aktif (tanpa email konfirmasi).
  const { data: created, error: createError } = await db.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (createError || !created.user) {
    // Lepas kode kembali.
    const { error: releaseError } = await db
      .from("activation_codes")
      .update({ is_used: false, used_at: null })
      .eq("id", claimed.id);
    if (releaseError) console.error("[register] gagal melepas kode", claimed.id, releaseError.message);

    const alreadyExists = createError?.code === "email_exists" || createError?.status === 422;
    return NextResponse.json(
      { error: alreadyExists ? "Email sudah terdaftar." : "Gagal membuat akun." },
      { status: alreadyExists ? 409 : 500 }
    );
  }

  // 3) Catat pemilik kode.
  const { error: linkError } = await db
    .from("activation_codes")
    .update({ used_by: created.user.id })
    .eq("id", claimed.id);
  if (linkError) console.error("[register] gagal mengisi used_by", claimed.id, linkError.message);

  return NextResponse.json({ ok: true }, { status: 201 });
}
