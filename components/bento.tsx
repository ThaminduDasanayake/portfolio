"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowUpRightIcon, CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { CURRENT_FOCUS, PERSONAL_INFO, SOCIAL_LINKS } from "@/lib/data";
import type { ChromalineUpdate } from "@/lib/updates";
import { cn } from "@/lib/utils";
import { SpotifyLastPlayed } from "@/components/spotify-last-played";

const TILE_CLASSES =
  "border-border/50 bg-muted/10 hover:border-border/80 relative flex overflow-hidden rounded-3xl border transition-colors [corner-shape:squircle]";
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
      className={cn(
        TILE_CLASSES,
        "from-muted/20 col-span-1 min-h-28 flex-col bg-linear-to-br to-transparent p-3.5 sm:col-span-2 sm:min-h-0 sm:flex-1"
      )}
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

function formatShortDate(date: string | null): string | null {
  if (!date) return null;

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return null;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

function ChromalineUpdateTile({ update }: { update: ChromalineUpdate | null }) {
  const href = update?.url ?? "https://chromaline.vercel.app/";
  const title = update?.title ?? "Components for modern React";
  const description =
    update?.description ??
    "Vibrant line-art components and isometric figures built for React and shadcn.";
  const date = formatShortDate(update?.date ?? null);
  const embedUrl = update?.embedUrl
    ? `${update.embedUrl}${update.embedUrl.includes("?") ? "&" : "?"}theme=dark`
    : null;

  return (
    <div
      className={cn(
        TILE_CLASSES,
        "order-4 col-span-2 flex-col sm:order-0 sm:col-span-6 sm:h-52 sm:flex-row"
      )}
    >
      <div
        className={cn(
          "flex min-w-0 flex-col justify-between gap-3 p-3.5 sm:p-4",
          embedUrl ? "flex-1 sm:w-56 sm:flex-none" : "flex-1"
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className={LABEL_CLASSES}>Chromaline</h3>
            {update && (
              <span className="border-border/60 bg-background/50 text-muted-foreground inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[9px] tracking-wider uppercase">
                <span className="h-1 w-1 rounded-full bg-[#1ed760]" />
                New
              </span>
            )}
          </div>

          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              update ? `Open ${update.title} in Chromaline` : "Open Chromaline"
            }
            className="border-border/70 bg-background/50 text-foreground hover:bg-muted/60 hover:border-border inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors [corner-shape:squircle]"
          >
            <ArrowUpRightIcon size={12} weight="bold" />
          </a>
        </div>

        <div className="min-w-0">
          <p className="text-foreground truncate text-sm font-medium sm:text-base">
            {title}
          </p>
          <p className="text-muted-foreground mt-1 line-clamp-2 hidden text-xs leading-relaxed sm:block">
            {description}
          </p>
        </div>

        <p className={cn(LABEL_CLASSES, "text-[9px]")}>
          {update
            ? date
              ? `Latest component · ${date}`
              : "Latest component"
            : "Component library"}
        </p>
      </div>

      {embedUrl && (
        <div className="border-border/40 relative hidden min-h-0 flex-1 border-l sm:block">
          <iframe
            src={embedUrl}
            title={`${title} live preview`}
            loading="lazy"
            sandbox="allow-scripts allow-same-origin"
            className="h-full w-full border-0"
          />
        </div>
      )}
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
      className={cn(
        TILE_CLASSES,
        "order-5 col-span-2 flex-row items-center justify-between gap-2 p-3.5 sm:order-0 sm:col-span-4"
      )}
    >
      <h3 className={cn(LABEL_CLASSES, "shrink-0")}>Connect</h3>

      <button
        type="button"
        onClick={handleCopyEmail}
        aria-label="Copy email address"
        className="border-border/70 bg-background/50 text-foreground hover:bg-muted/40 hover:border-border inline-flex w-auto min-w-0 cursor-pointer items-center justify-between gap-2 rounded-xl border px-2 py-2 font-mono text-[11px] transition-all [corner-shape:squircle] active:scale-95"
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
    <div className={cn("grid gap-3", className)}>
      {links.map((link) => {
        const squareClasses =
          "border-border/60 bg-background/50 flex aspect-square w-full items-center justify-center rounded-2xl border transition-colors [corner-shape:squircle]";
        const iconSrc = SOCIAL_ICONS[link.name as keyof typeof SOCIAL_ICONS];
        const icon =
          link.name === "X" ? (
            <span
              aria-hidden
              className="h-7 w-7 bg-current"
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
              className="h-7 w-7 object-contain"
            />
          );

        return link.url ? (
          <a
            key={link.name}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={link.name}
            className={cn(
              squareClasses,
              "hover:bg-muted/60 hover:border-border"
            )}
          >
            {icon}
          </a>
        ) : (
          <span
            key={link.name}
            role="img"
            aria-label={`${link.name} (link coming soon)`}
            className={cn(squareClasses, "text-muted-foreground")}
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

export function Bento({
  chromalineUpdate = null,
}: {
  chromalineUpdate?: ChromalineUpdate | null;
}) {
  return (
    <section className="w-full space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
        <SpotifyLastPlayed />

        <div className="contents sm:col-span-2 sm:flex sm:flex-col sm:gap-3">
          <LocalTimeTile />

          <div
            className={cn(
              TILE_CLASSES,
              "col-span-1 min-h-28 flex-col p-3.5 sm:min-h-0 sm:flex-1"
            )}
          >
            <h3 className={LABEL_CLASSES}>Currently</h3>
            <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
              {CURRENT_FOCUS}
            </p>
          </div>

          <div className="hidden sm:contents">
            <SocialLinks
              links={SOCIAL_LINKS.slice(0, 2)}
              className="w-full grid-cols-2"
            />
          </div>
        </div>

        <ChromalineUpdateTile update={chromalineUpdate} />

        <ConnectTile />

        <div className="hidden sm:contents">
          <SocialLinks
            links={SOCIAL_LINKS.slice(2)}
            className="col-span-2 w-full grid-cols-2"
          />
        </div>

        <SocialLinks
          links={SOCIAL_LINKS}
          className="order-6 col-span-2 w-full grid-cols-4 sm:hidden"
        />
      </div>
    </section>
  );
}
