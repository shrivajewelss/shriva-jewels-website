import { useCatalog } from "../context/CatalogContext.jsx";
import ProductGrid from "./ProductGrid.jsx";

import { useSaved } from "./SaveButton.jsx";

export default function Wishlist() {
  const { products, loading } = useCatalog();
  const ids = useSaved();
  const items = products.filter(p => ids.includes(p.id));
  return (
    <section className="container-page pt-12">
      <h1 className="mb-8 text-4xl">Your wishlist</h1>
      {items.length ? <ProductGrid products={items} /> :
        <p>{loading ? "Loading…" : "Tap the heart on a piece to save it here on this device."}</p>}
    </section>
  );
}
