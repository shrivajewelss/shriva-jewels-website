import { useCatalog } from "../context/CatalogContext.jsx";
import CategoryCard from "./CategoryCard.jsx";

export default function CategorySection() {
  const { categories, loading } = useCatalog();
  return (
    <section id="collections" className="container-page scroll-mt-28 pt-20" aria-labelledby="cat-h">
      <p className="eyebrow text-center">Shop by category</p>
      <h2 id="cat-h" className="mt-2 text-center text-4xl sm:text-5xl">Find Your Piece</h2>
      <ul className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {loading && categories.length === 0
          ? Array.from({ length: 5 }, (_, i) => (
              <li key={i} className="aspect-[3/4] w-full animate-pulse rounded-lg bg-sand" aria-hidden="true" />
            ))
          : categories.map((c) => <li key={c.slug}><CategoryCard category={c} /></li>)}
      </ul>
    </section>
  );
}
