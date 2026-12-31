export interface ChromalineComponent {
  slug: string;
  title: string;
  url: string;
  embedUrl: string | null;
}

export interface ChromalineUpdate extends ChromalineComponent {
  items: ChromalineComponent[];
}

export interface SyntaxStashUpdate {
  appUrl: string | null;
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
const SYNTAX_STASH_MAX_ITEMS = 5;
const CHROMALINE_FEATURED_SLUGS = new Set([
  "heat-word",
  "like",
  "toggle",
  "heatmap",
  "seek",
  "button",
]);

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

function parseChromalineComponent(value: unknown): ChromalineComponent | null {
  if (!isRecord(value)) return null;

  const slug = typeof value.slug === "string" ? value.slug.trim() : "";
  const title = typeof value.title === "string" ? value.title.trim() : "";
  if (!title || !isSafeUrl(value.url)) return null;

  return {
    slug,
    title,
    url: value.url,
    embedUrl: isSafeUrl(value.embedUrl) ? value.embedUrl : null,
  };
}

function parseChromalineUpdate(payload: unknown): ChromalineUpdate | null {
  if (!isRecord(payload)) return null;

  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  const parsedItems: ChromalineComponent[] = [];

  for (const rawItem of rawItems) {
    const item = parseChromalineComponent(rawItem);
    if (!item) continue;
    if (parsedItems.some((existing) => existing.url === item.url)) continue;
    parsedItems.push(item);
  }

  const latest =
    parseChromalineComponent(payload.latest) ?? parsedItems[0] ?? null;
  if (!latest) return null;

  const featuredItems = parsedItems.filter((item) =>
    CHROMALINE_FEATURED_SLUGS.has(item.slug)
  );
  const items = featuredItems.length > 0 ? featuredItems : [latest];

  return { ...latest, items };
}

function parseSyntaxStashItem(value: unknown): SyntaxStashUpdate | null {
  if (!isRecord(value)) return null;

  const title = typeof value.title === "string" ? value.title.trim() : "";
  if (!title || !isSafeUrl(value.url)) return null;

  const category =
    typeof value.category === "string" ? value.category.trim() : "";
  const ogImageBg =
    typeof value.ogImageBg === "string" ? value.ogImageBg.trim() : "";

  return {
    appUrl: isSafeUrl(value.appUrl) ? value.appUrl : null,
    title,
    url: value.url,
    category: category || "Resources",
    favicon: isSafeUrl(value.favicon) ? value.favicon : null,
    ogImage: isSafeUrl(value.ogImage) ? value.ogImage : null,
    ogImageBg: ogImageBg || null,
  };
}

function parseSyntaxStashUpdates(payload: unknown): SyntaxStashUpdate[] {
  if (!isRecord(payload)) return [];

  const rawItems = Array.isArray(payload.items)
    ? payload.items
    : isRecord(payload.latest)
      ? [payload.latest]
      : [];
  const items: SyntaxStashUpdate[] = [];

  for (const rawItem of rawItems) {
    const item = parseSyntaxStashItem(rawItem);
    if (!item) continue;
    if (items.some((existing) => existing.url === item.url)) continue;

    items.push(item);
    if (items.length === SYNTAX_STASH_MAX_ITEMS) break;
  }

  return items;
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

export async function getSyntaxStashUpdates(): Promise<SyntaxStashUpdate[]> {
  try {
    const response = await fetch(SYNTAX_STASH_UPDATES_URL, {
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return [];

    return parseSyntaxStashUpdates(await response.json());
  } catch (error) {
    console.error("Failed to fetch Syntax Stash latest updates:", error);
    return [];
  }
}
