"use client";

import { useEffect, useRef, useState, type FocusEvent } from "react";
import Image from "next/image";
import {
  ArrowCounterClockwiseIcon,
  ArrowUpRightIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CheckIcon,
  CopyIcon,
} from "@phosphor-icons/react";
import { CURRENT_FOCUS, PERSONAL_INFO, SOCIAL_LINKS } from "@/lib/data";
import type {
  ChromalineComponent,
  ChromalineUpdate,
  SyntaxStashUpdate,
} from "@/lib/updates";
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

const CHROMALINE_PROJECT_URL = "https://chromaline.vercel.app/";
const CONTROL_BUTTON_CLASSES =
  "border-border/70 bg-background/50 text-muted-foreground hover:border-border hover:text-foreground focus-visible:ring-foreground/40 flex h-7 w-7 items-center justify-center rounded-lg border transition-colors [corner-shape:squircle] focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-35";

function themedEmbedUrl(component: ChromalineComponent | null) {
  const embedUrl = component?.embedUrl;
  if (!embedUrl) return null;
  return `${embedUrl}${embedUrl.includes("?") ? "&" : "?"}theme=dark`;
}

function ChromalineShowcase({ update }: { update: ChromalineUpdate | null }) {
  const items =
    update?.items && update.items.length > 0
      ? update.items
      : update
        ? [
            {
              title: update.title,
              url: update.url,
              embedUrl: update.embedUrl,
            },
          ]
        : [];
  const count = items.length;
  const [index, setIndex] = useState(0);
  const [previewKey, setPreviewKey] = useState(0);
  const activeIndex = count > 0 ? index % count : 0;
  const active = items[activeIndex] ?? null;
  const embedUrl = themedEmbedUrl(active);
  const componentUrl = active?.url ?? CHROMALINE_PROJECT_URL;
  const title = active?.title ?? null;

  const step = (delta: number) => {
    if (count <= 1) return;
    setIndex((current) => (((current + delta) % count) + count) % count);
  };

  return (
    <>
      <div
        className={cn(
          TILE_CLASSES,
          "order-4 col-span-2 aspect-[1200/630] sm:order-0 sm:col-span-4"
        )}
      >
        {embedUrl && (
          <iframe
            key={`${active?.url}-${previewKey}`}
            src={embedUrl}
            title={`${title ?? "Chromaline"} live preview`}
            loading="lazy"
            sandbox="allow-scripts allow-same-origin"
            className="pointer-events-none absolute inset-0 h-full w-full border-0 sm:pointer-events-auto"
          />
        )}

        <div className="absolute top-3.5 left-4 z-10 flex max-w-[70%] flex-col items-start gap-0.5">
          <a
            href={CHROMALINE_PROJECT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[10px] tracking-wider text-white/60 uppercase transition-colors hover:text-white/80"
          >
            Chromaline
          </a>
          {title && (
            <a
              key={active?.url}
              href={componentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full truncate text-sm font-medium text-white/90 transition-colors hover:text-white motion-safe:animate-[syntax-stash-fade_300ms_ease-out]"
            >
              {title}
            </a>
          )}
        </div>
      </div>

      <div
        className={cn(
          TILE_CLASSES,
          "order-5 col-span-2 flex-row items-center justify-between gap-3 p-3.5 sm:order-0 sm:col-span-2 sm:flex-col sm:items-stretch sm:gap-0"
        )}
      >
        <div className="flex items-baseline justify-between gap-2 sm:flex-col sm:items-start sm:gap-1">
          <h3 className={LABEL_CLASSES}>Components</h3>
          <p
            className="text-foreground font-mono text-lg leading-none font-medium tracking-tight tabular-nums"
            aria-label={
              count > 0
                ? `Component ${activeIndex + 1} of ${count}`
                : "No components available"
            }
          >
            {count > 0
              ? `${String(activeIndex + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`
              : "—"}
          </p>
          <span className="sr-only" role="status" aria-live="polite">
            {active ? `Showing ${active.title}` : ""}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous Chromaline component"
            onClick={() => step(-1)}
            disabled={count <= 1}
            className={CONTROL_BUTTON_CLASSES}
          >
            <CaretLeftIcon size={13} weight="bold" />
          </button>
          <button
            type="button"
            aria-label="Next Chromaline component"
            onClick={() => step(1)}
            disabled={count <= 1}
            className={CONTROL_BUTTON_CLASSES}
          >
            <CaretRightIcon size={13} weight="bold" />
          </button>
          <button
            type="button"
            aria-label="Reload Chromaline preview"
            onClick={() => setPreviewKey((current) => current + 1)}
            disabled={!embedUrl}
            className={CONTROL_BUTTON_CLASSES}
          >
            <ArrowCounterClockwiseIcon size={13} weight="bold" />
          </button>
          <a
            href={componentUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              active ? `Open ${active.title} in Chromaline` : "Open Chromaline"
            }
            className={CONTROL_BUTTON_CLASSES}
          >
            <ArrowUpRightIcon size={13} weight="bold" />
          </a>
        </div>
      </div>
    </>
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

const SYNTAX_STASH_ROTATE_MS = 6000;

function SyntaxStashSlideImage({ item }: { item: SyntaxStashUpdate }) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const ogImage = item.ogImage;
  const visibleImage = ogImage && failedImage !== ogImage ? ogImage : null;
  const { isContain, backgroundColor } = parseOgImageStyle(item.ogImageBg);

  useEffect(() => {
    const image = imageRef.current;
    if (visibleImage && image?.complete && image.naturalWidth === 0) {
      setFailedImage(visibleImage);
    }
  }, [visibleImage]);

  if (!visibleImage) {
    return (
      <div className="absolute inset-0 overflow-hidden">
        <div className="from-muted/25 absolute inset-0 bg-linear-to-br via-transparent to-transparent" />
        {item.favicon && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.favicon}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute top-1/2 left-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 object-contain opacity-50"
          />
        )}
      </div>
    );
  }

  return (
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
  );
}

function SyntaxStashUpdateTile({ updates }: { updates: SyntaxStashUpdate[] }) {
  const [index, setIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isPageVisible, setIsPageVisible] = useState(true);
  const tileRef = useRef<HTMLDivElement>(null);

  const updateCount = updates.length;
  const activeIndex = updateCount > 0 ? index % updateCount : 0;
  const update = updates[activeIndex] ?? null;
  const hasUpdate = update !== null;

  useEffect(() => {
    const node = tileRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.25 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasUpdate]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsPageVisible(!document.hidden);
    };
    handleVisibilityChange();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  useEffect(() => {
    if (
      updateCount <= 1 ||
      isHovered ||
      isFocused ||
      !isInView ||
      !isPageVisible
    ) {
      return;
    }
    if (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      setIndex((activeIndex + 1) % updateCount);
    }, SYNTAX_STASH_ROTATE_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, isFocused, isHovered, isInView, isPageVisible, updateCount]);

  const goTo = (nextIndex: number) => {
    if (updateCount <= 1) return;
    setIndex(((nextIndex % updateCount) + updateCount) % updateCount);
  };

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    const target = event.target;
    setIsFocused(
      target instanceof HTMLElement && target.matches(":focus-visible")
    );
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const nextTarget = event.relatedTarget;
    if (
      !(nextTarget instanceof Node) ||
      !event.currentTarget.contains(nextTarget)
    ) {
      setIsFocused(false);
    }
  };

  if (!update) {
    return (
      <a
        href="https://syntax-stash.vercel.app/"
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          TILE_CLASSES,
          "order-6 col-span-2 aspect-[1200/630] sm:order-0 sm:col-span-6"
        )}
      >
        <div className="absolute inset-0 overflow-hidden">
          <div className="from-muted/25 absolute inset-0 bg-linear-to-br via-transparent to-transparent" />
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col gap-0.5 bg-linear-to-t from-black/95 via-black/60 to-transparent px-4 pt-16 pb-3.5">
          <span className="font-mono text-[10px] tracking-wider text-white/60 uppercase">
            Syntax Stash
          </span>
        </div>
      </a>
    );
  }

  const resourceHref = update.appUrl ?? update.url;

  return (
    <div
      ref={tileRef}
      role="group"
      aria-roledescription="carousel"
      aria-label="Latest Syntax Stash resources"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={handleFocus}
      onBlur={handleBlur}
      className={cn(
        TILE_CLASSES,
        "group order-6 col-span-2 aspect-[1200/630] sm:order-0 sm:col-span-6"
      )}
    >
      <a
        key={resourceHref}
        href={resourceHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${update.title} on Syntax Stash`}
        className="absolute inset-0 motion-safe:animate-[syntax-stash-fade_450ms_ease-out]"
      >
        <SyntaxStashSlideImage item={update} />
      </a>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 bg-linear-to-t from-black/95 via-black/70 to-transparent px-4 pt-16 pb-3.5">
        <div className="flex min-w-0 flex-col gap-0.5">
          <a
            href="https://syntax-stash.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-events-auto w-fit font-mono text-[10px] tracking-wider text-white/60 uppercase transition-colors hover:text-white/80"
          >
            Syntax Stash
          </a>
          <a
            href={resourceHref}
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-events-auto flex min-w-0 items-center gap-2 transition-opacity hover:opacity-80"
          >
            {update.favicon && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={update.favicon}
                alt=""
                referrerPolicy="no-referrer"
                className="h-5 w-5 shrink-0 rounded-[3px] object-contain"
              />
            )}
            <span className="truncate text-sm font-medium text-white">
              {update.title}
            </span>
          </a>
        </div>

        {updateCount > 1 && (
          <div className="pointer-events-auto flex shrink-0 items-center gap-1">
            <div className="flex items-center">
              {updates.map((item, itemIndex) => {
                const isActive = itemIndex === activeIndex;
                return (
                  <button
                    key={item.url}
                    type="button"
                    aria-label={`Show ${item.title}`}
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => goTo(itemIndex)}
                    className="group/dot flex h-7 w-4 items-center justify-center"
                  >
                    <span
                      className={cn(
                        "h-1.5 rounded-full transition-all duration-300",
                        isActive
                          ? "w-4 bg-white"
                          : "w-1.5 bg-white/40 group-hover/dot:bg-white/75"
                      )}
                    />
                  </button>
                );
              })}
            </div>

            <div className="ml-0.5 flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous Syntax Stash resource"
                onClick={() => goTo(activeIndex - 1)}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-black/40 text-white/80 backdrop-blur-sm transition-colors [corner-shape:squircle] hover:border-white/30 hover:bg-black/60 hover:text-white"
              >
                <CaretLeftIcon size={13} weight="bold" />
              </button>
              <button
                type="button"
                aria-label="Next Syntax Stash resource"
                onClick={() => goTo(activeIndex + 1)}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-black/40 text-white/80 backdrop-blur-sm transition-colors [corner-shape:squircle] hover:border-white/30 hover:bg-black/60 hover:text-white"
              >
                <CaretRightIcon size={13} weight="bold" />
              </button>
            </div>
          </div>
        )}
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
      className={cn(
        TILE_CLASSES,
        "order-7 col-span-2 flex-row items-center justify-between gap-2 p-3.5 sm:order-0 sm:col-span-4"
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

function ResumeTile() {
  return (
    <a
      href="/resume.pdf"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Open résumé PDF"
      className={cn(
        TILE_CLASSES,
        "group/resume order-8 col-span-2 flex-row items-center justify-between gap-2 p-3.5 sm:order-0 sm:col-span-2"
      )}
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className={LABEL_CLASSES}>Résumé</span>
        <span className="text-muted-foreground font-mono text-[10px] tracking-wider">
          PDF
        </span>
      </div>
      <span
        aria-hidden
        className="border-border/70 bg-background/50 text-muted-foreground group-hover/resume:border-border group-hover/resume:text-foreground flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors [corner-shape:squircle]"
      >
        <ArrowUpRightIcon size={13} weight="bold" />
      </span>
    </a>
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

interface BentoProps {
  chromalineUpdate?: ChromalineUpdate | null;
  syntaxStashUpdates?: SyntaxStashUpdate[];
}

export function Bento({
  chromalineUpdate = null,
  syntaxStashUpdates = [],
}: BentoProps) {
  return (
    <section className="w-full space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
        <SpotifyLastPlayed />

        <div className="contents sm:col-span-2 sm:flex sm:flex-col sm:gap-3">
          <LocalTimeTile />

          <div
            className={cn(
              TILE_CLASSES,
              "col-span-1 min-h-28 flex-col p-3.5 sm:min-h-0 sm:flex-1 sm:p-3"
            )}
          >
            <h3 className={LABEL_CLASSES}>Currently</h3>
            <p className="text-muted-foreground mt-2 text-xs leading-relaxed sm:mt-1 sm:leading-snug">
              {CURRENT_FOCUS}
            </p>
          </div>

          <SocialLinks
            links={SOCIAL_LINKS}
            className="hidden w-full shrink-0 grid-cols-2 sm:grid"
          />
        </div>

        <ChromalineShowcase update={chromalineUpdate} />

        <SyntaxStashUpdateTile updates={syntaxStashUpdates} />

        <ConnectTile />

        <ResumeTile />

        <SocialLinks
          links={SOCIAL_LINKS}
          className="order-9 col-span-2 w-full grid-cols-4 sm:hidden"
        />
      </div>
    </section>
  );
}
