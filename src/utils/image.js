/**
 * Resolve product/category image URLs strictly from database `image_url` values.
 * External URLs (e.g. Cloudinary) are returned as-is; relative paths resolve locally.
 */
export function resolveImageUrl(image) {
  if (!image) return "";
  if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("data:") ||
    image.startsWith("blob:")
  ) {
    return image;
  }
  const normalized = image.startsWith("/") ? image : `/${image}`;
  if (normalized.startsWith("/images/") || normalized.startsWith("/brand/")) {
    return normalized.replace(/\.(png|jpe?g)$/i, ".webp");
  }
  return normalized;
}

export function resolveFallbackImageUrl(image) {
  return resolveImageUrl(image);
}
