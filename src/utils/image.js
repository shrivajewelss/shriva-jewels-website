/**
 * Resolve product/category image URLs strictly from database `image_url` values.
 * Applies Cloudinary auto-format/quality/width transforms and local 400w/800w WebP variants.
 */
export function resolveImageUrl(image, width) {
  if (!image) return "";
  if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("data:") ||
    image.startsWith("blob:")
  ) {
    if (image.includes("res.cloudinary.com/") && image.includes("/image/upload/")) {
      const transform = width ? `f_auto,q_auto,w_${width}` : "f_auto,q_auto";
      return image.replace("/image/upload/", `/image/upload/${transform}/`);
    }
    return image;
  }
  const normalized = image.startsWith("/") ? image : `/${image}`;
  if (normalized.startsWith("/images/") || normalized.startsWith("/brand/")) {
    const webp = normalized.replace(/\.(png|jpe?g)$/i, ".webp");
    if (width && width <= 400 && webp.startsWith("/images/products/") && !webp.startsWith("/images/products/400w/")) {
      return webp.replace("/images/products/", "/images/products/400w/");
    }
    return webp;
  }
  return normalized;
}

/**
 * Build responsive `src`, `srcSet`, and `sizes` props for product/category images.
 */
export function getResponsiveImageProps(image, sizes, defaultWidth) {
  const fallbackSrc = resolveImageUrl(image);
  if (!fallbackSrc) return { src: "" };
  const src400 = resolveImageUrl(image, 400);
  const src800 = resolveImageUrl(image, 800);
  if (src400 && src800 && src400 !== src800) {
    return {
      src: defaultWidth && defaultWidth <= 400 ? src400 : src800,
      srcSet: `${src400} 400w, ${src800} 800w`,
      sizes,
    };
  }
  return { src: fallbackSrc };
}

export function resolveFallbackImageUrl(image) {
  return resolveImageUrl(image);
}
