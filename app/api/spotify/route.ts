import { NextResponse } from "next/server";
import type { SpotifyTrack } from "@/lib/spotify";

const TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token";
const NOW_PLAYING_ENDPOINT =
  "https://api.spotify.com/v1/me/player/currently-playing";
const RECENTLY_PLAYED_ENDPOINT =
  "https://api.spotify.com/v1/me/player/recently-played?limit=1";

const CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
};

export const dynamic = "force-dynamic";

interface SpotifyImage {
  url: string;
}

interface SpotifyMedia {
  name: string;
  artists?: { name: string }[];
  show?: { name: string; publisher?: string };
  album?: { name?: string; images?: SpotifyImage[] };
  images?: SpotifyImage[];
  external_urls?: { spotify?: string };
}

interface CurrentlyPlayingResponse {
  is_playing?: boolean;
  item?: SpotifyMedia | null;
}

interface RecentlyPlayedResponse {
  items?: { track: SpotifyMedia; played_at: string }[];
}

function normalizeMedia(
  media: SpotifyMedia,
  options: { isPlaying: boolean; playedAt: string | null }
): SpotifyTrack {
  const artist =
    media.artists?.map((artist) => artist.name).join(", ") ||
    media.show?.publisher ||
    media.show?.name ||
    "Unknown artist";

  return {
    isPlaying: options.isPlaying,
    title: media.name,
    artist,
    album: media.album?.name ?? media.show?.name ?? "",
    albumArt: media.album?.images?.[0]?.url ?? media.images?.[0]?.url ?? null,
    trackUrl: media.external_urls?.spotify ?? null,
    playedAt: options.playedAt,
  };
}

async function getAccessToken(): Promise<string | null> {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    return null;
  }

  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const response = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    console.error(
      "Spotify token refresh failed:",
      response.status,
      await response.text()
    );
    return null;
  }

  const data = (await response.json()) as { access_token?: string };
  return data.access_token ?? null;
}

async function getNowPlaying(
  accessToken: string
): Promise<SpotifyTrack | null> {
  const response = await fetch(NOW_PLAYING_ENDPOINT, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });

  if (response.status === 204 || !response.ok) {
    return null;
  }

  const data = (await response.json()) as CurrentlyPlayingResponse;
  if (!data.item) {
    return null;
  }

  return normalizeMedia(data.item, {
    isPlaying: Boolean(data.is_playing),
    playedAt: null,
  });
}

async function getLastPlayed(
  accessToken: string
): Promise<SpotifyTrack | null> {
  const response = await fetch(RECENTLY_PLAYED_ENDPOINT, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });

  if (!response.ok) {
    console.error("Spotify recently-played failed:", response.status);
    return null;
  }

  const data = (await response.json()) as RecentlyPlayedResponse;
  const latest = data.items?.[0];
  if (!latest) {
    return null;
  }

  return normalizeMedia(latest.track, {
    isPlaying: false,
    playedAt: latest.played_at,
  });
}

export async function GET() {
  try {
    const accessToken = await getAccessToken();
    if (!accessToken) {
      return NextResponse.json({ track: null }, { headers: CACHE_HEADERS });
    }

    const nowPlaying = await getNowPlaying(accessToken);
    const track = nowPlaying ?? (await getLastPlayed(accessToken));

    return NextResponse.json({ track }, { headers: CACHE_HEADERS });
  } catch (error) {
    console.error("Spotify route error:", error);
    return NextResponse.json({ track: null }, { headers: CACHE_HEADERS });
  }
}
