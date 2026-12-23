import type { NextRequest } from "next/server";

/** Tolak request lintas-origin pada endpoint yang mengubah data (anti-CSRF). */
export function isSameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // request non-browser / same-origin GET
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}
