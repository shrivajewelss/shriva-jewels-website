import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { publicSlug, productSeo } from "../src/utils/productSeo.js";

test("permanent product redirects resolve in one step to unique storefront slugs", () => {
  const rules = JSON.parse(readFileSync("vercel.json", "utf8")).redirects
    .filter(rule => rule.source.startsWith("/product/"));
  assert.ok(rules.length);
  assert.equal(new Set(rules.map(r => r.destination)).size, rules.length);
  for (const rule of rules) {
    assert.equal(rule.permanent, true);
    const slug = publicSlug(rule.source.slice(9));
    assert.equal("/product/" + slug, rule.destination);
    assert.notEqual(rule.source, rule.destination);
    assert.equal(publicSlug(slug), slug);
  }
});

test("product offers share the canonical URL and reflect current stock", () => {
  const product = { slug: "leaf-ring", name: "Leaf Ring", photos: ["/ring.jpg"], price: 499 };
  for (const inStock of [true, false]) {
    const { schema, path } = productSeo({ ...product, inStock }, "https://www.shriva.store");
    assert.equal(schema.offers.url, "https://www.shriva.store" + path);
    assert.equal(schema.offers.price, 499);
    assert.equal(schema.offers.priceCurrency, "INR");
    assert.equal(schema.offers.availability, "https://schema.org/" + (inStock ? "InStock" : "OutOfStock"));
  }
});

test("sitemap.xml exists, is valid xml, and references https://www.shriva.store", () => {
  assert.ok(existsSync("public/sitemap.xml"));
  const content = readFileSync("public/sitemap.xml", "utf8");

  assert.ok(content.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(content.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
  assert.ok(content.includes("<loc>https://www.shriva.store/</loc>"));
  assert.ok(content.includes("<loc>https://www.shriva.store/products</loc>"));
  assert.ok(content.includes("<loc>https://www.shriva.store/about</loc>"));
  assert.ok(content.includes("<loc>https://www.shriva.store/category/earrings</loc>"));
  const products = [...content.matchAll(/<loc>https:\/\/www\.shriva\.store\/product\/([^<]+)<\/loc>/g)]
    .map((match) => match[1]);
  assert.ok(products.length > 0);
  assert.equal(new Set(products).size, products.length);
  assert.ok(products.every((slug) => !/[\s?#/]/.test(slug)));

  // No relative or empty loc tags
  assert.ok(!content.includes("<loc>/</loc>"));
  assert.ok(!content.includes("<loc>/products</loc>"));
});

test("robots.txt references https://www.shriva.store/sitemap.xml", () => {
  assert.ok(existsSync("public/robots.txt"));
  const content = readFileSync("public/robots.txt", "utf8");
  assert.ok(content.includes("Sitemap: https://www.shriva.store/sitemap.xml"));
});

