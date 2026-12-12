// Keep external/unsupported sources on the existing direct delivery path.
const optimizableHosts = new Set([
  "anima-home.storage.c2.liara.space",
  "anima-bucket.hot.ir-central1.arvanstorage.ir",
  "anima-home.ir",
]);

export function canOptimizeImage(src: string): boolean {
  if (!src || src.startsWith("//") || (!src.startsWith("/") && !src.startsWith("https://"))) return false;
  try {
    const local = src.startsWith("/");
    const url = new URL(src, "https://anima-home.ir");
    // Only public raster assets; preserve signed, animated and unknown sources as-is.
    if (!/\.(?:jpe?g|png|webp|avif)$/i.test(url.pathname) || url.search || url.hash) return false;
    return local || (url.protocol === "https:" && !url.port && !url.username && !url.password && optimizableHosts.has(url.hostname));
  } catch {
    return false;
  }
}
