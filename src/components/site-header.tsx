import Link from "next/link";
import { cookies } from "next/headers";
import { LogIn, ShieldCheck, Store, UserRound } from "lucide-react";
import { getUser, isAdmin } from "@/lib/supabase/server";
import { TextSizeButton } from "@/components/text-size-button";
import { TEXT_SIZE_COOKIE, textSizeIndex } from "@/lib/text-size";

const linkClass =
  "flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-ink hover:bg-black/5 sm:px-3";

async function currentAccount() {
  // Most visitors have no login cookie: skip the call to Supabase for them.
  const cookieStore = await cookies();
  if (!cookieStore.getAll().some((c) => c.name.startsWith("sb-"))) return null;
  const { user } = await getUser();
  if (!user) return null;
  return { admin: await isAdmin() };
}

export async function SiteHeader() {
  const account = await currentAccount();
  const textSize = textSizeIndex((await cookies()).get(TEXT_SIZE_COOKIE)?.value);

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Ξεστοκάρισμα, αρχική">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand text-xl font-black text-white">
            ξ
          </span>
          {/* With bigger letters on a phone, the ξ alone carries the brand so the menu still fits. */}
          <span className="text-lg font-black tracking-tight text-brand sm:text-xl [html[data-size]_&]:max-sm:hidden">
            ξεστοκάρισμα
          </span>
        </Link>

        <nav className="flex items-center gap-0.5 sm:gap-1">
          <TextSizeButton initial={textSize} />
          {account ? (
            <>
              {account.admin && (
                <Link href="/diaxeirisi" className={linkClass} aria-label="Διαχείριση">
                  <ShieldCheck className="h-4 w-4" aria-hidden />
                  <span className="hidden sm:inline">Διαχείριση</span>
                </Link>
              )}
              <Link href="/katastima-mou" className={linkClass} aria-label="Ο λογαριασμός μου">
                <UserRound className="h-4 w-4" aria-hidden />
                <span className="hidden sm:inline">Ο λογαριασμός μου</span>
                <span className="hidden min-[420px]:inline sm:hidden">Λογαριασμός</span>
              </Link>
            </>
          ) : (
            <>
              <Link href="/eisodos" className={`${linkClass} hidden sm:flex`} aria-label="Για καταστήματα">
                <Store className="h-4 w-4" aria-hidden />
                <span className="hidden sm:inline">Για καταστήματα</span>
              </Link>
              <Link href="/eisodos?tropos=eisodos" className={linkClass}>
                <LogIn className="h-4 w-4" aria-hidden />
                <span>Είσοδος</span>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
