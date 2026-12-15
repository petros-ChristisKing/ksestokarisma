import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { COMING_SOON, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/config";

// Pages anyone can open while the site is "coming soon":
// the holding page itself, and the shop sign-up / shop area.
const OPEN_DURING_COMING_SOON = ["/syntoma", "/eisodos", "/katastima-mou"];

function isOpen(pathname: string) {
  return OPEN_DURING_COMING_SOON.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export async function proxy(request: NextRequest) {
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
  matcher: ["/((?!_next/static|_next/image|icon.png|apple-icon.png|robots.txt|sitemap.xml|favicon.ico).*)"],
};
