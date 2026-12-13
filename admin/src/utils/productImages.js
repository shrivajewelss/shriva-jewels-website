// The existing image_url remains a usable cover URL. Its fragment stays
// client-side and carries ordered extra photos for gallery-aware consumers.
const marker = "#shriva-gallery=";
export const maxPhotos = 4;

export function readPhotos(value) {
  if (!value) return [];
  const index = value.indexOf(marker);
  if (index < 0) return [value];
  const cover = value.slice(0, index);
  try {
    const extra = JSON.parse(decodeURIComponent(value.slice(index + marker.length)));
    if (Array.isArray(extra)) {
      const valid = extra.filter(url => typeof url === "string" && /^(https?:\/\/|\/)/i.test(url));
      return [...new Set([cover, ...valid])].slice(0, maxPhotos);
    }
  } catch { /* Keep the cover if a fragment was truncated. */ }
  return [cover];
}

export function writePhotos(photos) {
  const [cover, ...others] = new Set(photos.filter(Boolean));
  if (!others.length) return cover || null;
  if (others.length >= maxPhotos) throw new Error("Choose up to four photos.");
  return cover + marker + encodeURIComponent(JSON.stringify(others));
}
