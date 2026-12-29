import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { COMING_SOON, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/config";

// Pages anyone can open while the site is "coming soon": the holding page, the shop
// sign-up and shop area, the email-link landing, and the pages shops read before joining.
const OPEN_DURING_COMING_SOON = [
  "/syntoma",
  "/eisodos",
  "/katastima-mou",
  "/auth",
  "/pos-leitourgei",
  "/epikoinonia",
  "/erotiseis",
];

function isOpen(pathname: string) {
  return OPEN_DURING_COMING_SOON.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export async function proxy(request: NextRequest) {
  // One address only: www.ksestokarisma.gr → ksestokarisma.gr. Otherwise logins and
  // password-reset links made on one address don't work on the other.
  const host = request.headers.get("host") ?? "";
  if (host.startsWith("www.")) {
    const to = request.nextUrl.clone();
    to.host = host.slice(4);
    to.protocol = "https:";
    to.port = "";
    return NextResponse.redirect(to, 308);
  }

  // If Supabase sends a password-reset link back to the home page instead of /auth/callback,
  // pass the code on. Sign-ups never produce codes here, so a code means a reset.
  const code = request.nextUrl.searchParams.get("code");
  if (code && request.nextUrl.pathname === "/") {
    const to = new URL("/auth/callback", request.url);
    to.searchParams.set("code", code);
    to.searchParams.set("next", "/eisodos/neos-kodikos");
    return NextResponse.redirect(to);
  }

  let response = NextResponse.next({ request });
  const hasSessionCookie = request.cookies.getAll().some((c) => c.name.startsWith("sb-"));

  let loggedIn = false;
  if (hasSessionCookie) {
    // Keeps the shop owner's login fresh.
    const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    });
    const { data } = await supabase.auth.getUser();
    loggedIn = !!data.user;
  }

  if (COMING_SOON && !loggedIn && !isOpen(request.nextUrl.pathname)) {
    const rewrite = NextResponse.rewrite(new URL("/syntoma", request.url));
    response.cookies.getAll().forEach((c) => rewrite.cookies.set(c));
    return rewrite;
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.png|apple-icon.png|og.png|\\.well-known|robots.txt|sitemap.xml|favicon.ico).*)"],
};
