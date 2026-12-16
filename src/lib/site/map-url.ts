export function extractMapEmbedUrl(input: string): string | null {
  const text = input.trim();
  if (!text) return null;

  const fromIframe = /<iframe[^>]*\ssrc=["']([^"']+)["']/i.exec(text)?.[1];
  const candidate = (fromIframe ?? text).replace(/&amp;/g, "&");

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return null;
  }

  if (url.protocol !== "https:") return null;
  if (url.hostname !== "www.google.com" && url.hostname !== "maps.google.com") return null;

  const isEmbedPath = url.pathname === "/maps/embed" || url.pathname.startsWith("/maps/embed/");
  const isLegacyEmbed = url.pathname === "/maps" && url.searchParams.get("output") === "embed";
  if (!isEmbedPath && !isLegacyEmbed) return null;

  return url.toString().length <= 2000 ? url.toString() : null;
}

export function directionsUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
