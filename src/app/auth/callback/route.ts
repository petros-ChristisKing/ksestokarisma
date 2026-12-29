import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Where the link in Supabase's emails lands: swap the one-time code for a login, then move on.
const ALLOWED_NEXT = ["/eisodos/neos-kodikos", "/katastima-mou"];

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const wanted = url.searchParams.get("next") ?? "/katastima-mou";
  const next = ALLOWED_NEXT.includes(wanted) ? wanted : "/katastima-mou";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, url.origin));
  }
  return NextResponse.redirect(new URL("/eisodos/xechasa?lathos=1", url.origin));
}
