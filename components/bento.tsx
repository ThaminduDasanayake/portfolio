"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { CURRENT_FOCUS, PERSONAL_INFO, SOCIAL_LINKS } from "@/lib/data";
import { SpotifyLastPlayed } from "@/components/spotify-last-played";

const TILE_CLASSES =
  "border-border/50 bg-muted/10 hover:border-border/80 relative flex flex-col overflow-hidden rounded-2xl border transition-colors";
const LABEL_CLASSES =
  "text-muted-foreground font-mono text-[10px] tracking-wider uppercase";

function LocalTimeTile() {
  const [clock, setClock] = useState<{ time: string; date: string } | null>(
    null
  );

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock({
        time: now.toLocaleTimeString("en-US", {
          timeZone: "Asia/Colombo",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }),
        date: now.toLocaleDateString("en-US", {
          timeZone: "Asia/Colombo",
          day: "numeric",
          month: "short",
        }),
      });
    };

    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      className={`${TILE_CLASSES} from-muted/20 col-span-1 min-h-28 bg-gradient-to-br to-transparent p-3.5 sm:col-span-2 sm:min-h-0`}
    >
      <h3 className={LABEL_CLASSES}>Local time</h3>

      <div className="mt-auto">
        <p className="text-foreground font-mono text-[22px] leading-none font-semibold tracking-tight tabular-nums sm:text-2xl">
          {clock?.time ?? "--:-- --"}
        </p>
        <div className="text-muted-foreground mt-2 flex items-center justify-between gap-2 font-mono text-[10px] tracking-wider uppercase">
          <span>{clock?.date ?? "—"}</span>
          <span>{PERSONAL_INFO.timezone}</span>
        </div>
      </div>
    </div>
  );
}

function ConnectTile() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div
      className={`${TILE_CLASSES} col-span-2 p-3.5 sm:col-span-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4`}
    >
      <div className="min-w-0">
        <h3 className={LABEL_CLASSES}>Connect</h3>
        <p className="text-muted-foreground mt-1 text-xs">
          {PERSONAL_INFO.availability}
        </p>
      </div>

      <div className="mt-3 flex min-w-0 items-center gap-2 sm:mt-0">
        <button
          type="button"
          onClick={handleCopyEmail}
          aria-label="Copy email address"
          className="border-border/70 bg-background/50 text-foreground hover:bg-muted/40 hover:border-border inline-flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded-xl border px-2.5 py-2 font-mono text-[11px] transition-all active:scale-95 sm:flex-none"
        >
          <span className="truncate">{PERSONAL_INFO.email}</span>
          {copied ? (
            <CheckIcon size={13} className="shrink-0 text-emerald-400" />
          ) : (
            <CopyIcon size={13} className="text-muted-foreground shrink-0" />
          )}
        </button>

        {SOCIAL_LINKS.map((link) => (
          <a
            key={link.name}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={link.name}
            className="border-border/60 bg-background/50 hover:bg-muted/60 hover:border-border flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors"
          >
            <Image
              src={`/socials/${link.name.toLowerCase()}.svg`}
              alt=""
              width={16}
              height={16}
              className="h-4 w-4 object-contain"
            />
          </a>
        ))}
      </div>
    </div>
  );
}

export function Bento() {
  return (
    <section className="w-full space-y-4">
      <h2 className="text-muted-foreground font-mono text-xs tracking-wider uppercase">
        Now
      </h2>

      <div className="grid grid-cols-2 gap-3 sm:auto-rows-[7.25rem] sm:grid-cols-6">
        <SpotifyLastPlayed />

        <LocalTimeTile />

        <div
          className={`${TILE_CLASSES} col-span-1 min-h-28 p-3.5 sm:col-span-2 sm:min-h-0`}
        >
          <h3 className={LABEL_CLASSES}>Currently</h3>
          <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
            {CURRENT_FOCUS}
          </p>
        </div>

        <ConnectTile />
      </div>
    </section>
  );
}
