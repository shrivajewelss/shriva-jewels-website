import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { productSeo, publicSlug } from "../src/utils/productSeo.js";
import { readPhotos } from "../admin/src/utils/productImages.js";

const escape = text => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;")
  .replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export function renderProductPages(products, site) {
  const template = readFileSync("dist/index.html", "utf8");
  mkdirSync("dist/product", { recursive: true });
  const seen = new Set();
  for (const row of products) {
    const slug = publicSlug(row.slug || row.id);
    if (!/^[a-z0-9_-]+$/i.test(slug) || seen.has(slug.toLowerCase())) {
      throw new Error("Invalid or duplicate product path: " + slug);
    }
    seen.add(slug.toLowerCase());
    const { title, description, schema } = productSeo({
      slug, name: row.name, sku: row.sku, photos: readPhotos(row.image_url),
      price: Number(row.sale_price ?? row.price), inStock: row.units > 0,
    }, site);
    const image = schema.image[0] || site + "/brand/og-image.webp";
    const tags = [
      `<title>${escape(title)}</title>`,
      `<link rel="canonical" href="${escape(schema.url)}">`,
      ...Object.entries({
        description, keywords: row.name, "og:type": "product", "og:url": schema.url,
        "og:title": title, "og:description": description, "og:image": image,
        "og:image:alt": row.name, "twitter:title": title, "twitter:description": description,
        "twitter:image": image, "twitter:image:alt": row.name,
      }).map(([key, value]) => `<meta ${key.startsWith("og:") ? "property" : "name"}="${key}" content="${escape(value)}">`),
      `<script id="product-schema" type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>`,
    ];
    const html = template.replace(/<title>.*?<\/title>|<link rel="canonical"[^>]*>|<meta (?:name|property)="(?:description|keywords|og:[^"]+|twitter:(?:title|description|image))"[^>]*>/gi, "")
      .replace("</head>", () => tags.join("\n") + "\n</head>");
    writeFileSync("dist/product/" + slug + ".html", html);
  }
}
