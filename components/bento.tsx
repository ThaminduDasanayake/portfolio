"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { CURRENT_FOCUS, PERSONAL_INFO, SOCIAL_LINKS } from "@/lib/data";
import { SpotifyLastPlayed } from "@/components/spotify-last-played";

const TILE_CLASSES =
  "border-border/50 bg-muted/10 hover:border-border/80 relative flex flex-col overflow-hidden rounded-3xl border transition-colors [corner-shape:squircle]";
const LABEL_CLASSES =
  "text-muted-foreground font-mono text-[10px] tracking-wider uppercase";

const SOCIAL_ICONS = {
  GitHub: "/logos/github.svg",
  LinkedIn: "/logos/linkedin.svg",
  Instagram: "/logos/instagram.svg",
  X: "/logos/x-twitter.svg",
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
      className={`${TILE_CLASSES} from-muted/20 col-span-1 min-h-28 bg-linear-to-br to-transparent p-3.5 sm:col-span-2 sm:min-h-0 sm:flex-1`}
    >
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
      className={`${TILE_CLASSES} order-4 col-span-2 justify-between p-3.5 sm:order-0 sm:col-span-4`}
    >
      <div>
        <h3 className={LABEL_CLASSES}>Connect</h3>
        <p className="text-muted-foreground mt-1 text-xs">
          {PERSONAL_INFO.availability}
        </p>
      </div>

      <button
        type="button"
        onClick={handleCopyEmail}
        aria-label="Copy email address"
        className="border-border/70 bg-background/50 text-foreground hover:bg-muted/40 hover:border-border mt-3 inline-flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-2.5 py-2 font-mono text-[11px] transition-all [corner-shape:squircle] active:scale-95"
      >
        <span className="truncate">{PERSONAL_INFO.email}</span>
        {copied ? (
          <CheckIcon size={13} className="shrink-0 text-emerald-400" />
        ) : (
          <CopyIcon size={13} className="text-muted-foreground shrink-0" />
        )}
      </button>
    </div>
  );
}

function SocialLinks({
  links,
  className = "",
}: {
  links: typeof SOCIAL_LINKS;
  className?: string;
}) {
  return (
    <div
      className={`col-span-2 ml-auto grid w-fit grid-cols-2 gap-3 sm:ml-0 sm:w-full ${className}`}
    >
      {links.map((link) => {
        const squareClasses =
          "border-border/60 bg-background/50 flex h-14 w-14 items-center justify-center rounded-2xl border transition-colors [corner-shape:squircle] sm:h-auto sm:w-full sm:aspect-square";
        const iconSrc = SOCIAL_ICONS[link.name as keyof typeof SOCIAL_ICONS];
        const icon =
          link.name === "X" ? (
            <span
              aria-hidden
              className="h-6 w-6 bg-current sm:h-7 sm:w-7"
              style={{
                maskImage: `url(${iconSrc})`,
                maskSize: "contain",
                maskRepeat: "no-repeat",
                maskPosition: "center",
                WebkitMaskImage: `url(${iconSrc})`,
                WebkitMaskSize: "contain",
                WebkitMaskRepeat: "no-repeat",
                WebkitMaskPosition: "center",
              }}
            />
          ) : (
            <Image
              src={iconSrc}
              alt=""
              width={28}
              height={28}
              className="h-6 w-6 object-contain sm:h-7 sm:w-7"
            />
          );

        return link.url ? (
          <a
            key={link.name}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={link.name}
            className={`${squareClasses} hover:bg-muted/60 hover:border-border`}
          >
            {icon}
          </a>
        ) : (
          <span
            key={link.name}
            role="img"
            aria-label={`${link.name} (link coming soon)`}
            className={`${squareClasses} text-muted-foreground`}
          >
            {link.name === "X" ? (
              icon
            ) : (
              <span className="opacity-40">{icon}</span>
            )}
          </span>
        );
      })}
    </div>
  );
}

export function Bento() {
  return (
    <section className="w-full space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
        <SpotifyLastPlayed />

        <div className="contents sm:col-span-2 sm:flex sm:flex-col sm:gap-3">
          <LocalTimeTile />

          <div
            className={`${TILE_CLASSES} col-span-1 min-h-28 p-3.5 sm:min-h-0 sm:flex-1`}
          >
            <h3 className={LABEL_CLASSES}>Currently</h3>
            <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
              {CURRENT_FOCUS}
            </p>
          </div>

          <SocialLinks
            links={SOCIAL_LINKS.slice(0, 2)}
            className="order-5 sm:order-none"
          />
        </div>

        <ConnectTile />

        <SocialLinks
          links={SOCIAL_LINKS.slice(2)}
          className="order-6 self-start sm:order-none"
        />
      </div>
    </section>
  );
}
