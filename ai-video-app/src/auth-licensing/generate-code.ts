import { randomInt } from "crypto";

// Tanpa karakter ambigu: 0/O, 1/I, 2/Z, 5/S
export const CODE_ALPHABET = "346789ABCDEFGHJKLMNPQRTUVWXY";

/** Satu kode acak format XXXX-XXXX-XXXX (~57 bit entropi, CSPRNG tanpa modulo bias). */
export function generateActivationCode(): string {
  let raw = "";
  for (let i = 0; i < 12; i++) raw += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

/** Banyak kode tanpa duplikat dalam satu batch. Duplikat vs DB ditangani unique constraint. */
export function generateActivationCodes(count: number): string[] {
  const codes = new Set<string>();
  while (codes.size < count) codes.add(generateActivationCode());
  return Array.from(codes);
}
