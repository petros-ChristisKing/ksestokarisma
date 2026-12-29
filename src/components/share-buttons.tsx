"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Link2, MessageCircle, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

const btn =
  "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-3 text-sm font-semibold text-ink hover:bg-black/5";

/** Share an offer or a shop: Viber, Facebook, or copy the link. */
export function ShareButtons({ path, text, className }: { path: string; text: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const url = `https://ksestokarisma.gr${path}`;
  const message = `${text} ${url}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Αντίγραψε τον σύνδεσμο:", url);
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({ text, url });
    } catch {
      // The person closed the share sheet.
    }
  }

  return (
    <div className={cn("space-y-2", className)}>
      <p className="text-sm font-bold uppercase tracking-wide text-muted">Στείλ&apos; το σε κάποιον</p>
      <div className="flex flex-wrap gap-2">
        <a className={btn} href={`viber://forward?text=${encodeURIComponent(message)}`}>
          <MessageCircle className="h-4 w-4 text-[#7360f2]" aria-hidden /> Viber
        </a>
        <a
          className={btn}
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <FacebookMark /> Facebook
        </a>
        <button type="button" className={btn} onClick={copy}>
          {copied ? <Check className="h-4 w-4 text-green-700" aria-hidden /> : <Link2 className="h-4 w-4" aria-hidden />}
          {copied ? "Αντιγράφηκε" : "Αντιγραφή"}
        </button>
        <NativeShare onShare={nativeShare} />
      </div>
    </div>
  );
}

function FacebookMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="#1877f2" aria-hidden>
      <path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z" />
    </svg>
  );
}

const noop = () => () => {};

/** Phones have their own share menu (WhatsApp, Messenger, SMS…). Shown only where it exists. */
function NativeShare({ onShare }: { onShare: () => void }) {
  const supported = useSyncExternalStore(
    noop,
    () => typeof navigator.share === "function",
    () => false,
  );
  if (!supported) return null;
  return (
    <button type="button" className={btn} onClick={onShare}>
      <Share2 className="h-4 w-4" aria-hidden /> Άλλο
    </button>
  );
}
