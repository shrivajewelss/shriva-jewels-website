import { useCatalog } from "../context/CatalogContext.jsx";
import CategoryCard from "./CategoryCard.jsx";

export default function CategorySection() {
  const { categories, loading } = useCatalog();
  return (
    <section id="collections" className="container-page scroll-mt-28 pt-12" aria-labelledby="cat-h">
      <p className="eyebrow text-center">Shop by category</p>
      <h2 id="cat-h" className="mt-2 text-center text-4xl sm:text-5xl">Find Your Piece</h2>
      <ul className="mt-7 flex gap-5 overflow-x-auto py-2 sm:gap-8 md:justify-[safe_center]">
        {loading && categories.length === 0
          ? Array.from({ length: 5 }, (_, i) => (
              <li key={i} className="aspect-square w-24 shrink-0 animate-pulse rounded-full bg-sand" aria-hidden="true" />
            ))
          : categories.map((c) => <li key={c.slug}><CategoryCard category={c} /></li>)}
      </ul>
    </section>
  );
}
