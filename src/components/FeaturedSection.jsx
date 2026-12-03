import { Link } from "react-router-dom";
import { useCatalog } from "../context/CatalogContext.jsx";
import ProductGrid from "./ProductGrid.jsx";

export default function FeaturedSection() {
  const { products, loading } = useCatalog();
  const featuredProducts = products.filter((p) => p.isFeatured);
  const displayProducts = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 8);

  return (
    <section className="container-page pt-24" aria-labelledby="feat-h">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Handpicked</p>
          <h2 id="feat-h" className="mt-2 text-4xl sm:text-5xl">Featured Jewellery</h2>
        </div>
        <Link to="/products" className="text-sm font-medium text-maroon underline-offset-4 hover:underline">View all {products.length} pieces</Link>
      </div>
      <div className="mt-10">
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
