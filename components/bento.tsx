"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { CURRENT_FOCUS, PERSONAL_INFO, SOCIAL_LINKS } from "@/lib/data";
import type { ChromalineUpdate, SyntaxStashUpdate } from "@/lib/updates";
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

function ChromalineUpdateTile({ update }: { update: ChromalineUpdate | null }) {
  const href = update?.url ?? "https://chromaline.vercel.app/";
  const title = update?.title ?? null;
  const embedUrl = update?.embedUrl
    ? `${update.embedUrl}${update.embedUrl.includes("?") ? "&" : "?"}theme=dark`
    : null;

  return (
    <div
      className={cn(
        TILE_CLASSES,
        "order-4 col-span-2 h-48 sm:order-0 sm:col-span-6 sm:h-52"
      )}
    >
      {embedUrl && (
        <iframe
          src={embedUrl}
          title={`${title ?? "Chromaline"} live preview`}
          loading="lazy"
          sandbox="allow-scripts allow-same-origin"
          className="pointer-events-none absolute inset-0 h-full w-full border-0 sm:pointer-events-auto"
        />
      )}

      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="group absolute top-3.5 left-4 z-10 flex max-w-[60%] flex-col items-start gap-0.5"
      >
        <span className="font-mono text-[10px] tracking-wider text-white/60 uppercase transition-colors group-hover:text-white/80">
          Chromaline
        </span>
        {title && (
          <span className="w-full truncate text-sm font-medium text-white/90 transition-colors group-hover:text-white">
            {title}
          </span>
        )}
      </a>
    </div>
  );
}

function parseOgImageStyle(ogImageBg: string | null) {
  const normalized = (ogImageBg ?? "").toLowerCase().trim();
  const isContain = normalized.includes("contain");
  const bgPart = normalized.replace(/\b(contain|cover)\b/g, "").trim();

  let backgroundColor: string | null = null;
  if (bgPart === "white" || bgPart === "light") {
    backgroundColor = "#ffffff";
  } else if (bgPart === "dark" || bgPart === "black") {
    backgroundColor = "#09090b";
  } else if (bgPart === "zinc") {
    backgroundColor = "#18181b";
  } else if (/^(#[0-9a-f]{3,8}|rgba?\([\d.,\s%]+\))$/.test(bgPart)) {
    backgroundColor = bgPart;
  }

  return { isContain: isContain || backgroundColor !== null, backgroundColor };
}

function SyntaxStashUpdateTile({
  update,
}: {
  update: SyntaxStashUpdate | null;
}) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const ogImage = update?.ogImage ?? null;
  const visibleImage = ogImage && failedImage !== ogImage ? ogImage : null;
  const { isContain, backgroundColor } = parseOgImageStyle(
    update?.ogImageBg ?? null
  );

  useEffect(() => {
    const image = imageRef.current;
    if (visibleImage && image?.complete && image.naturalWidth === 0) {
      setFailedImage(visibleImage);
    }
  }, [visibleImage]);

  return (
    <a
      href={update?.url ?? "https://syntax-stash.vercel.app/"}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        TILE_CLASSES,
        "group order-5 col-span-2 h-48 sm:order-0 sm:col-span-6 sm:h-52"
      )}
    >
      {visibleImage ? (
        <div
          className="absolute inset-0"
          style={backgroundColor ? { backgroundColor } : undefined}
        >
          {isContain && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={visibleImage}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 blur-xl"
            />
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imageRef}
            src={visibleImage}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailedImage(visibleImage)}
            className={cn(
              "relative h-full w-full transition-transform duration-500 group-hover:scale-[1.03]",
              isContain ? "object-contain" : "object-cover"
            )}
          />
        </div>
      ) : (
        <div className="absolute inset-0 overflow-hidden">
          <div className="from-muted/25 absolute inset-0 bg-linear-to-br via-transparent to-transparent" />
          {update?.favicon && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={update.favicon}
              alt=""
              referrerPolicy="no-referrer"
              className="absolute top-1/2 left-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 object-contain opacity-50"
            />
          )}
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col gap-0.5 bg-linear-to-t from-black/95 via-black/60 to-transparent px-4 pt-16 pb-3.5">
        <span className="font-mono text-[10px] tracking-wider text-white/60 uppercase">
          Syntax Stash
        </span>
        {update && (
          <>
            <span className="flex min-w-0 items-center gap-2">
              {update.favicon && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={update.favicon}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-4 w-4 shrink-0 rounded-[3px] object-contain"
                />
              )}
              <span className="truncate text-sm font-medium text-white">
                {update.title}
              </span>
            </span>
            <span className="truncate font-mono text-[10px] tracking-wider text-white/55 uppercase">
              {update.category}
            </span>
          </>
        )}
      </div>
    </a>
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
        "order-6 col-span-2 flex-row items-center justify-between gap-2 p-3.5 sm:order-0 sm:col-span-4"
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
  syntaxStashUpdate = null,
}: {
  chromalineUpdate?: ChromalineUpdate | null;
  syntaxStashUpdate?: SyntaxStashUpdate | null;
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

        <SyntaxStashUpdateTile update={syntaxStashUpdate} />

        <ConnectTile />

        <div className="hidden sm:contents">
          <SocialLinks
            links={SOCIAL_LINKS.slice(2)}
            className="col-span-2 w-full grid-cols-2"
          />
        </div>

        <SocialLinks
          links={SOCIAL_LINKS}
          className="order-7 col-span-2 w-full grid-cols-4 sm:hidden"
        />
      </div>
    </section>
  );
}
