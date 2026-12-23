import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/session";
import { isAdminUser } from "@/auth-licensing/admin";

const PROTECTED = ["/dashboard", "/account", "/admin"];
const GUEST_ONLY = ["/login", "/register", "/forgot-password"];

const matches = (path: string, bases: string[]) =>
  bases.some((b) => path === b || path.startsWith(`${b}/`));

export async function proxy(request: NextRequest) {
  const { response, user } = await updateSession(request);
  const path = request.nextUrl.pathname;

  const redirect = (to: string) => {
    const res = NextResponse.redirect(new URL(to, request.url));
    // pertahankan cookie sesi yang baru di-refresh
    response.cookies.getAll().forEach((c) => res.cookies.set(c));
    return res;
  };

  if (matches(path, PROTECTED) && !user) return redirect("/login");
  if (matches(path, ["/admin"]) && !isAdminUser(user)) return redirect("/dashboard");
  if (matches(path, GUEST_ONLY) && user) return redirect("/dashboard");

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
