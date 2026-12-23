// Pembatas laju sederhana di memori. BEST-EFFORT saja: di Vercel setiap
// instance serverless punya memori sendiri, jadi ini hanya mengurangi
// brute-force kasual. Untuk produksi, ganti dengan Upstash Redis
// (@upstash/ratelimit) — Redis sudah ada di stack.
const hits = new Map<string, number[]>();

export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k);
  }
  return true;
}

export function clientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
