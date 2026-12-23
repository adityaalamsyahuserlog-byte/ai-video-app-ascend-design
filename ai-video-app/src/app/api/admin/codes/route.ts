import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { generateActivationCodes } from "@/auth-licensing/generate-code";
import { isAdminUser } from "@/auth-licensing/admin";
import { isSameOrigin } from "@/lib/security/same-origin";

const MAX_ATTEMPTS = 3;
const UNIQUE_VIOLATION = "23505";

async function requireAdmin(): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser(); // validasi token ke server Supabase
  return isAdminUser(data.user);
}

// POST /api/admin/codes { count } → generate N kode baru
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let count: unknown;
  try {
    ({ count } = await req.json());
  } catch {
    return NextResponse.json({ error: "Body JSON tidak valid" }, { status: 400 });
  }
  const safeCount = Math.min(Math.max(Math.floor(Number(count)) || 1, 1), 100);
  const db = getSupabaseAdmin();

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const { data, error } = await db
      .from("activation_codes")
      .insert(generateActivationCodes(safeCount).map((code) => ({ code })))
      .select();
    if (!error) return NextResponse.json({ codes: data });
    if (error.code !== UNIQUE_VIOLATION || attempt === MAX_ATTEMPTS) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }
  return NextResponse.json({ error: "Gagal generate kode" }, { status: 500 });
}

// GET /api/admin/codes?status=unused|used
export async function GET(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const status = req.nextUrl.searchParams.get("status");
  let query = getSupabaseAdmin()
    .from("activation_codes")
    .select("*")
    .order("created_at", { ascending: false });
  if (status === "unused") query = query.eq("is_used", false);
  if (status === "used") query = query.eq("is_used", true);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ codes: data });
}
