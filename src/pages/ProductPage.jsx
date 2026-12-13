import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useCatalog } from "../context/CatalogContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";
import { formatPrice } from "../utils/currency.js";
import { trackViewItem, trackAddToCart } from "../utils/analytics.js";
import ProductGallery from "../components/ProductGallery.jsx";
import QuantitySelector from "../components/QuantitySelector.jsx";
import ProductGrid from "../components/ProductGrid.jsx";
import LoadingState from "../components/LoadingState.jsx";
import NotFound from "./NotFound.jsx";

export default function ProductPage() {
  const { productId } = useParams();
  const { findProduct, products, categoriesBySlug, loading } = useCatalog();
  const product = findProduct(productId);
  const { add } = useCart();
  useEffect(() => { setQty(1); setAdded(false); }, [productId]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (product) trackViewItem(product);
  }, [product]);

  usePageMeta({
    title: product ? `${product.name}${product.code ? ` (${product.code})` : ""} — Shriva Jewels` : "Page not found — Shriva Jewels",
    description: product ? `${product.name}${product.code ? `, product code ${product.code}` : ""}, ${formatPrice(product.price)}. Book on WhatsApp.` : undefined,
    keywords: product
      ? `${product.name}, ${product.code ? `code ${product.code}, ` : ""}${product.category || "jewellery"}, buy ${product.name} online, Shriva Jewels ${product.name}, fashion ${product.category || "jewellery"} price ${formatPrice(product.price)}`
      : undefined,
    path: product ? `/product/${product.id}` : undefined,
    noindex: !loading && !product,
  });
  if (loading && !product) return <LoadingState label="Loading product…" />;
  if (!product) return <NotFound />;

  const cat = categoriesBySlug[product.category] || { slug: "jewellery", name: "Jewellery" };
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  const isAvailable = product.inStock !== false;

  return (
    <div className="container-page pt-8 sm:pt-12" key={product.id}>
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link to="/products" className="hover:text-maroon">Products</Link> <span aria-hidden="true">/</span>{" "}
        <Link to={`/category/${cat.slug}`} className="hover:text-maroon">{cat.name}</Link>
      </nav>
      <div className="mt-5 grid gap-6 md:grid-cols-[1.55fr_1fr] md:gap-8 lg:gap-14">
        <ProductGallery key={JSON.stringify(product.photos)} product={product} />
        <div className="self-start md:sticky md:top-40 md:pt-3">
          <Link to={`/category/${cat.slug}`} className="eyebrow hover:text-maroon">{cat.name}</Link>
          <h1 className="mt-2 text-4xl font-medium leading-tight lg:text-5xl">{product.name}</h1>
          {product.code ? (
            <p className="mt-4 text-xs uppercase tracking-[0.18em] text-muted">Product code · {product.code}</p>
          ) : null}
          <div className="mt-5 flex flex-wrap items-center gap-3 border-b border-line pb-5">
            <p className="text-2xl font-medium text-maroon">{formatPrice(product.price)}</p>
            {product.originalPrice != null && (
              <p className="font-display text-xl text-muted line-through">
                {formatPrice(product.originalPrice)}
              </p>
            )}
            {!isAvailable && (
              <span className="inline-flex items-center rounded-full border border-maroon/20 bg-maroon/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-maroon">
                Out of Stock
              </span>
            )}
          </div>

          <div className={isAvailable ? "purchase-bar" : "mt-6"}>
            {isAvailable ? (
              <>
                <QuantitySelector value={qty} onChange={setQty} />
                <button
                  type="button"
                  className="btn btn-primary flex-1 rounded-none"
                  onClick={() => {
                    add(product.id, qty);
                    trackAddToCart(product, qty);
                    setAdded(true);
                  }}
                >
                  {added ? "Added ✓" : "Add to Bag"}
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled
                className="btn btn-outline h-12 cursor-not-allowed opacity-60 border-line text-muted hover:bg-transparent hover:text-muted hover:border-line"
              >
                Currently Unavailable
              </button>
            )}
          </div>
          <div role="status" aria-live="polite" className="mt-3 min-h-6 text-sm">
            {added && isAvailable && (
              <>
                Added to your bag.{" "}
                <Link to="/cart" className="font-medium text-maroon underline underline-offset-4">
                  View bag
                </Link>
              </>
            )}
          </div>

        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-20" aria-labelledby="rel-h">
          <h2 id="rel-h" className="text-3xl sm:text-4xl">Complete Your Look</h2>
          <div className="mt-8"><ProductGrid products={related} /></div>
        </section>
      )}
    </div>
  );
}
