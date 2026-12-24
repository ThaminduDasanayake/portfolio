export interface ChromalineUpdate {
  title: string;
  description: string;
  url: string;
  embedUrl: string | null;
  date: string | null;
}

const CHROMALINE_UPDATES_URL =
  process.env.CHROMALINE_UPDATES_URL ??
  "https://chromaline.vercel.app/api/latest";

export const UPDATES_REVALIDATE_SECONDS = 300;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isSafeUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0) return false;

  try {
    const url = new URL(value);
    if (url.protocol === "https:") return true;
    return (
      url.protocol === "http:" &&
      (url.hostname === "localhost" || url.hostname === "127.0.0.1")
    );
  } catch {
    return false;
  }
}

function parseChromalineUpdate(payload: unknown): ChromalineUpdate | null {
  if (!isRecord(payload) || !isRecord(payload.latest)) return null;

  const latest = payload.latest;
  const title = typeof latest.title === "string" ? latest.title.trim() : "";
  if (!title || !isSafeUrl(latest.url)) return null;

  return {
    title,
    description:
      typeof latest.description === "string" ? latest.description.trim() : "",
    url: latest.url,
    embedUrl: isSafeUrl(latest.embedUrl) ? latest.embedUrl : null,
    date: typeof latest.date === "string" ? latest.date : null,
  };
}

export async function getChromalineUpdate(): Promise<ChromalineUpdate | null> {
  try {
    const response = await fetch(CHROMALINE_UPDATES_URL, {
      next: { revalidate: UPDATES_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return null;

    return parseChromalineUpdate(await response.json());
  } catch (error) {
    console.error("Failed to fetch Chromaline latest update:", error);
    return null;
  }
}
