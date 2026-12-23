import { z } from "zod";
import { CODE_ALPHABET } from "./generate-code";

const CODE_RE = new RegExp(`^[${CODE_ALPHABET}]{4}-[${CODE_ALPHABET}]{4}-[${CODE_ALPHABET}]{4}$`);

/** Rapikan input user: huruf besar, tanpa spasi, tambah tanda hubung jika hilang. */
export function normalizeCode(input: string): string {
  const raw = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return raw.length === 12 ? `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8)}` : input.trim().toUpperCase();
}

// Batas 72: bcrypt (dipakai Supabase) hanya membaca 72 byte pertama.
export const passwordSchema = z
  .string()
  .min(10, "Password minimal 10 karakter")
  .max(72, "Password maksimal 72 karakter");

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Email tidak valid")),
  password: passwordSchema,
  code: z
    .string()
    .transform(normalizeCode)
    .refine((c) => CODE_RE.test(c), "Format kode tidak valid (XXXX-XXXX-XXXX)"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
