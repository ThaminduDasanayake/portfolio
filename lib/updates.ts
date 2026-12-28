export interface ChromalineUpdate {
  title: string;
  url: string;
  embedUrl: string | null;
}

export interface SyntaxStashUpdate {
  category: string;
  favicon: string | null;
  ogImage: string | null;
  ogImageBg: string | null;
  title: string;
  url: string;
}

const CHROMALINE_UPDATES_URL =
  process.env.CHROMALINE_UPDATES_URL ??
  "https://chromaline.vercel.app/api/latest";
const SYNTAX_STASH_UPDATES_URL =
  process.env.SYNTAX_STASH_UPDATES_URL ??
  "https://syntax-stash.vercel.app/api/latest";

const REVALIDATE_SECONDS = 300;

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
    url: latest.url,
    embedUrl: isSafeUrl(latest.embedUrl) ? latest.embedUrl : null,
  };
}

function parseSyntaxStashUpdate(payload: unknown): SyntaxStashUpdate | null {
  if (!isRecord(payload) || !isRecord(payload.latest)) return null;

  const latest = payload.latest;
  const title = typeof latest.title === "string" ? latest.title.trim() : "";
  if (!title || !isSafeUrl(latest.url)) return null;

  const category =
    typeof latest.category === "string" ? latest.category.trim() : "";
  const ogImageBg =
    typeof latest.ogImageBg === "string" ? latest.ogImageBg.trim() : "";

  return {
    title,
    url: latest.url,
    category: category || "Resources",
    favicon: isSafeUrl(latest.favicon) ? latest.favicon : null,
    ogImage: isSafeUrl(latest.ogImage) ? latest.ogImage : null,
    ogImageBg: ogImageBg || null,
  };
}

export async function getChromalineUpdate(): Promise<ChromalineUpdate | null> {
  try {
    const response = await fetch(CHROMALINE_UPDATES_URL, {
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return null;

    return parseChromalineUpdate(await response.json());
  } catch (error) {
    console.error("Failed to fetch Chromaline latest update:", error);
    return null;
  }
}

export async function getSyntaxStashUpdate(): Promise<SyntaxStashUpdate | null> {
  try {
    const response = await fetch(SYNTAX_STASH_UPDATES_URL, {
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return null;

    return parseSyntaxStashUpdate(await response.json());
  } catch (error) {
    console.error("Failed to fetch Syntax Stash latest update:", error);
    return null;
  }
}
