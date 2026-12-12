// Keep external/unsupported sources on the existing direct delivery path.
const optimizableHosts = new Set([
  "anima-home.storage.c2.liara.space",
  "anima-bucket.hot.ir-central1.arvanstorage.ir",
  "anima-home.ir",
]);

export function canOptimizeImage(src: string): boolean {
  if (!src || src.startsWith("//")) return false;
  try {
    const local = src.startsWith("/");
    const url = new URL(src, "https://anima-home.ir");
    if (/\.(?:svg|gif|pdf|mp4|webm|ico)$/i.test(url.pathname)) return false;
    return local || (url.protocol === "https:" && !url.port && !url.username && !url.password && optimizableHosts.has(url.hostname));
  } catch {
    return false;
  }
}
