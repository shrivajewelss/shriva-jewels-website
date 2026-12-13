import { useState } from "react";
import { Link } from "react-router-dom";
import { useCatalog } from "../context/CatalogContext.jsx";
import ProductGrid from "./ProductGrid.jsx";

export default function FeaturedSection() {
  const { products, loading } = useCatalog();
  const [selected, select] = useState("Our picks");
  const available = products.filter(p => p.inStock);
  const featured = products.filter(p => p.isFeatured);
  const match = pattern => available.filter(p => pattern.test([p.name, p.description, p.categoryName].join(" ")));
  const groups = {
    "Our picks": featured.length ? featured : products,
    "Fresh Drops": available.slice(0, 8),
    "Everyday Essentials": match(/daily|everyday|simple|stud|minimal|hoop/i),
    "Date Night": match(/heart|rose|pearl|crystal|pendant/i),
    "Office Chic": match(/sleek|classic|chain|stud|delicate/i),
    "Main Character Energy": match(/bold|statement|chunky|party|drop|floral/i),
    "Under ₹499": available.filter(p => p.price < 499),
    "Under ₹999": available.filter(p => p.price < 999),
  };
  const current = groups[selected]?.length ? selected : "Our picks";
  const displayProducts = groups[current].slice(0, 8);

  return (
    <section className="container-page pt-14" aria-labelledby="feat-h">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Find Your Vibe</p>
          <h2 id="feat-h" className="mt-2 text-4xl sm:text-5xl">Currently Crushing On</h2>
        </div>
        <Link to="/products" className="text-sm font-medium text-maroon underline-offset-4 hover:underline">View all {products.length} pieces</Link>
      </div>
      <div className="my-6 flex flex-wrap gap-2" role="group" aria-label="Shop by vibe or price">
        {Object.entries(groups).map(([label, items]) => items.length > 0 && (
          <button key={label} aria-pressed={current === label} onClick={() => select(label)}
            className="rounded-full border border-maroon/30 px-4 py-3 text-sm font-medium text-maroon transition hover:bg-blush aria-pressed:bg-maroon aria-pressed:text-white">
            {label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {loading && products.length === 0 ? (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => (
              <li key={i} className="flex flex-col">
                <div className="aspect-[3/4] w-full animate-pulse rounded-lg bg-sand" />
                <div className="mt-3 h-6 w-3/4 animate-pulse rounded bg-sand" />
                <div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-sand" />
              </li>
            ))}
          </ul>
        ) : (
          <ProductGrid products={displayProducts} />
        )}
      </div>
    </section>
  );
}
