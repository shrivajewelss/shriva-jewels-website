import config from "../../vercel.json" with { type: "json" };
import { formatPrice } from "./currency.js";

// The public URL changes independently of the stored cart and order keys.
const aliases = new Map(config.redirects.filter(r => r.source.startsWith("/product/"))
  .map(r => [r.source.slice(9), r.destination.slice(9)]));
export const publicSlug = slug => aliases.get(slug) || slug;

export function productSeo(product, site) {
  const path = "/product/" + product.slug;
  const url = site + path;
  const description = `Shop ${product.name} at Shriva Jewels for ${formatPrice(product.price)}. View photos and check availability before booking on WhatsApp.`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": url + "#product",
    url, name: product.name, description,
    image: product.photos.map(photo => new URL(photo, site).href),
    sku: product.sku || undefined,
    brand: { "@type": "Brand", name: "Shriva Jewels" },
    offers: {
      "@type": "Offer", url, priceCurrency: "INR", price: product.price,
      availability: "https://schema.org/" + (product.inStock ? "InStock" : "OutOfStock"),
    },
  };
  return { title: product.name + " | Shriva Jewels", keywords: product.name, description, path, schema };
}
