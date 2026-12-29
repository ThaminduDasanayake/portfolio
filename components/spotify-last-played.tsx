"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Image from "next/image";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import type { SpotifyTrack } from "@/lib/spotify";
import { cn } from "@/lib/utils";

const POLL_INTERVAL_MS = 60_000;
const MARQUEE_GAP = 48;
const MARQUEE_SPEED = 40;
const MARQUEE_TRAVEL_FRACTION = 0.8;
const MARQUEE_MIN_DURATION = 8;

function MarqueeText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const viewportRef = useRef<HTMLParagraphElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [marquee, setMarquee] = useState<{
    distance: number;
    duration: number;
  } | null>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    const measure = measureRef.current;
    if (!viewport || !measure) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const measureOverflow = () => {
      const textWidth = measure.getBoundingClientRect().width;
      const overflow = textWidth - viewport.clientWidth;
      const distance = textWidth + MARQUEE_GAP;

      setMarquee((current) => {
        if (mediaQuery.matches || overflow <= 1) {
          return current === null ? current : null;
        }

        const duration = Math.max(
          MARQUEE_MIN_DURATION,
          distance / (MARQUEE_SPEED * MARQUEE_TRAVEL_FRACTION)
        );

        if (
          current &&
          Math.abs(current.distance - distance) < 0.5 &&
          Math.abs(current.duration - duration) < 0.05
        ) {
          return current;
        }

        return { distance, duration };
      });
    };

    const observer = new ResizeObserver(measureOverflow);
    observer.observe(viewport);
    observer.observe(measure);
    mediaQuery.addEventListener("change", measureOverflow);

    return () => {
      observer.disconnect();
      mediaQuery.removeEventListener("change", measureOverflow);
    };
  }, []);

  return (
    <p
      ref={viewportRef}
      className={cn("relative overflow-hidden whitespace-nowrap", className)}
    >
      <span
        ref={measureRef}
        aria-hidden="true"
        className="invisible absolute top-0 left-0 w-max"
      >
        {text}
      </span>

      {marquee ? (
        <span
          className="spotify-marquee flex w-max"
          style={
            {
              columnGap: `${MARQUEE_GAP}px`,
              "--marquee-distance": `-${marquee.distance}px`,
              "--marquee-duration": `${marquee.duration}s`,
            } as CSSProperties
          }
        >
          <span>{text}</span>
          <span aria-hidden="true">{text}</span>
        </span>
      ) : (
        <span className="block truncate">{text}</span>
      )}
    </p>
  );
}

const TILE_CLASSES =
  "group border-border/50 relative col-span-2 flex aspect-square min-h-64 overflow-hidden rounded-3xl border [corner-shape:squircle] sm:col-span-4 sm:min-h-0";
const PILL_CLASSES =
  "inline-flex w-fit items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 font-mono text-[10px] tracking-wider text-white/90 uppercase backdrop-blur-md";

function formatRelativeTime(playedAt: string | null): string | null {
  if (!playedAt) return null;

  const diffMs = Date.now() - new Date(playedAt).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return null;

  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function SpotifyLastPlayed() {
  const [track, setTrack] = useState<SpotifyTrack | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadTrack = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await fetch("/api/spotify", {
        cache: "no-store",
        signal,
      });
      if (!response.ok) return;

      const data = (await response.json()) as { track: SpotifyTrack | null };
      setTrack(data.track);
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        console.error("Failed to load Spotify track:", error);
      }
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const initialLoad = window.setTimeout(() => {
      void loadTrack(controller.signal);
    }, 0);

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadTrack();
      }
    }, POLL_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void loadTrack();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      controller.abort();
      window.clearTimeout(initialLoad);
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [loadTrack]);

  if (isLoading) {
    return (
      <div
        className={cn(
          TILE_CLASSES,
          "bg-muted/10 flex flex-col justify-between p-4"
        )}
      >
        <div className="bg-muted h-6 w-24 animate-pulse rounded-full" />
        <div className="space-y-2">
          <div className="bg-muted h-4 w-3/4 animate-pulse rounded" />
          <div className="bg-muted h-3 w-1/2 animate-pulse rounded" />
        </div>
      </div>
    );
  }

  if (!track) {
    return (
      <div
        className={cn(
          TILE_CLASSES,
          "flex flex-col justify-between bg-[#0c0f0d] p-4"
        )}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(29,185,84,0.2),transparent_60%)]" />

        <span className={cn(PILL_CLASSES, "relative z-10")}>
          <Image
            src="/logos/spotify.svg"
            alt=""
            width={12}
            height={12}
            className="h-3 w-3 object-contain"
          />
          Spotify
        </span>

        <div className="relative z-10 flex flex-1 items-center justify-center">
          <div className="relative">
            <div className="absolute inset-0 rounded-2xl bg-[#1ed760]/25 blur-2xl" />
            <div className="relative flex h-20 w-20 -rotate-6 items-center justify-center rounded-2xl border border-[#1ed760]/25 bg-linear-to-br from-[#18271c] to-[#0b0f0c] shadow-2xl">
              <Image
                src="/logos/spotify.svg"
                alt=""
                width={42}
                height={42}
                className="h-10.5 w-10.5 object-contain"
              />
            </div>
          </div>
        </div>

        <p className="relative z-10 text-sm font-medium text-white/90">
          Not listening right now
        </p>
      </div>
    );
  }

  const relativeTime = track.isPlaying
    ? null
    : formatRelativeTime(track.playedAt);

  const content = (
    <>
      {track.albumArt ? (
        <>
          <Image
            src={track.albumArt}
            alt=""
            fill
            loading="eager"
            sizes="(max-width: 640px) 100vw, 360px"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/25 to-black/10" />
        </>
      ) : (
        <div className="absolute inset-0 bg-linear-to-br from-[#1ed760]/25 via-[#0e1a12] to-black" />
      )}

      <div className="relative z-10 flex w-full flex-1 flex-col justify-between p-4">
        <span className={PILL_CLASSES}>
          {track.isPlaying ? (
            <>
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#1ed760] opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#1ed760]" />
              </span>
              Now playing
            </>
          ) : (
            <>
              <Image
                src="/logos/spotify.svg"
                alt=""
                width={14}
                height={14}
                className="h-3.5 w-3.5 object-contain"
              />
              Last played{relativeTime ? ` · ${relativeTime}` : ""}
            </>
          )}
        </span>

        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0 flex-1">
            <MarqueeText
              key={track.title}
              text={track.title}
              className="text-base font-medium text-white sm:text-lg"
            />
            <p className="mt-0.5 truncate text-xs text-white/70 sm:text-sm">
              {track.artist}
              {track.album ? ` · ${track.album}` : ""}
            </p>
          </div>

          {track.trackUrl && (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-black transition-transform group-hover:scale-105">
              <ArrowUpRightIcon size={16} weight="bold" />
            </span>
          )}
        </div>
      </div>
    </>
  );

  if (track.trackUrl) {
    return (
      <a
        href={track.trackUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={TILE_CLASSES}
      >
        {content}
      </a>
    );
  }

  return <div className={TILE_CLASSES}>{content}</div>;
}
