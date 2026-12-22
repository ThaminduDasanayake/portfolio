"use client";

import { useEffect, useState } from "react";
import {
  CheckIcon,
  CopyIcon,
  GithubLogoIcon,
  InstagramLogoIcon,
  LinkedinLogoIcon,
  XLogoIcon,
} from "@phosphor-icons/react";
import { CURRENT_FOCUS, PERSONAL_INFO, SOCIAL_LINKS } from "@/lib/data";
import { SpotifyLastPlayed } from "@/components/spotify-last-played";

const TILE_CLASSES =
  "border-border/50 bg-muted/10 hover:border-border/80 relative flex flex-col overflow-hidden rounded-2xl border transition-colors";
const LABEL_CLASSES =
  "text-muted-foreground font-mono text-[10px] tracking-wider uppercase";

const SOCIAL_ICONS = {
  GitHub: GithubLogoIcon,
  LinkedIn: LinkedinLogoIcon,
  Instagram: InstagramLogoIcon,
  X: XLogoIcon,
} as const;

function LocalTimeTile() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const updateClock = () => {
      setTime(
        new Date().toLocaleTimeString("en-US", {
          timeZone: "Asia/Colombo",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
      );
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
          {time ?? "--:-- --"}
        </p>
        <p className="text-muted-foreground mt-2 truncate font-mono text-[10px] tracking-wider uppercase">
          {PERSONAL_INFO.location}
        </p>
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
      className={`${TILE_CLASSES} col-span-2 p-3.5 sm:col-span-6 sm:flex-row sm:items-end sm:justify-between sm:gap-4`}
    >
      <div className="min-w-0 sm:flex-1">
        <h3 className={LABEL_CLASSES}>Connect</h3>
        <p className="text-muted-foreground mt-1 text-xs">
          {PERSONAL_INFO.availability}
        </p>

        <button
          type="button"
          onClick={handleCopyEmail}
          aria-label="Copy email address"
          className="border-border/70 bg-background/50 text-foreground hover:bg-muted/40 hover:border-border mt-3 inline-flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-2.5 py-2 font-mono text-[11px] transition-all active:scale-95 sm:w-auto"
        >
          <span className="truncate">{PERSONAL_INFO.email}</span>
          {copied ? (
            <CheckIcon size={13} className="shrink-0 text-emerald-400" />
          ) : (
            <CopyIcon size={13} className="text-muted-foreground shrink-0" />
          )}
        </button>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 self-end sm:mt-0 sm:shrink-0">
        {SOCIAL_LINKS.map((link) => {
          const Icon = SOCIAL_ICONS[link.name as keyof typeof SOCIAL_ICONS];
          const squareClasses =
            "border-border/60 bg-background/50 flex h-11 w-11 items-center justify-center rounded-xl border transition-colors";

          return link.url ? (
            <a
              key={link.name}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={link.name}
              className={`${squareClasses} hover:bg-muted/60 hover:border-border`}
            >
              <Icon size={18} />
            </a>
          ) : (
            <span
              key={link.name}
              role="img"
              aria-label={`${link.name} (link coming soon)`}
              className={`${squareClasses} text-muted-foreground`}
            >
              <Icon size={18} />
            </span>
          );
        })}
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

      <div className="grid grid-cols-2 gap-3 sm:auto-rows-[minmax(7.25rem,auto)] sm:grid-cols-6">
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
