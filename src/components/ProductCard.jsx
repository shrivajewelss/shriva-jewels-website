import { useEffect, useRef, useState } from "react";
import { SaveButton } from "./SaveButton.jsx";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { formatPrice } from "../utils/currency.js";
import { trackAddToCart } from "../utils/analytics.js";
import { getResponsiveImageProps, resolveFallbackImageUrl } from "../utils/image.js";

export default function ProductCard({ product, priority = false }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const href = `/product/${product.id}`;
  const isAvailable = product.inStock !== false;

  const onAdd = () => {
    if (!isAvailable) return;
    add(product.id, 1);
    trackAddToCart(product, 1);
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="group relative flex h-full flex-col">
      <Link
        to={href}
        className="relative block overflow-hidden rounded-2xl bg-sand"
        tabIndex={-1}
        aria-hidden="true"
      >
        <img
          {...getResponsiveImageProps(product.image, "(max-width: 639px) 46vw, (max-width: 1023px) 31vw, 23vw")}
          onError={(e) => {
            if (!e.currentTarget.dataset.fallback) {
              e.currentTarget.dataset.fallback = "true";
              e.currentTarget.removeAttribute("srcset");
              e.currentTarget.src = resolveFallbackImageUrl(product.image);
            }
          }}
          alt={`${product.name} - Shriva Jewels ${product.category || "fashion jewellery"}`}
          width="800"
          height="1067"
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className={`aspect-[3/4] w-full object-cover transition-all duration-700 ease-[var(--ease)] ${isAvailable
            ? "group-hover:scale-105"
            : "opacity-80 saturate-[0.85] group-hover:scale-100"
            }`}
        />

        {/* Elegant Out of Stock Badge Overlay */}
        {!isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/25 backdrop-blur-[1px]">
            <span className="rounded-full border border-sand/40 bg-maroon-deep/90 px-3.5 py-1.5 text-[10px] sm:text-[11px] font-medium tracking-[0.2em] uppercase text-cream shadow-md">
              Out of Stock
            </span>
          </div>
        )}
        {isAvailable && product.badge && (
          <span className={product.badge === "Fresh drop" ? "product-tag bg-lilac" : "product-tag bg-blush"}>{product.badge}</span>
        )}
      </Link>
      <SaveButton product={product} />
      <div className="mt-3 flex flex-1 flex-col">
        <h3 className="mt-1 font-sans text-base font-medium leading-snug text-ink">
          <Link to={href} className="hover:text-maroon">
            {product.name}
            <span className="sr-only">, view details</span>
          </Link>
        </h3>
        <div className="mt-auto flex flex-wrap pt-1 items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <p className="text-lg font-bold text-ink">{formatPrice(product.price)}</p>
            {product.originalPrice != null && (
              <p className="text-xs text-muted line-through">{formatPrice(product.originalPrice)}</p>
            )}
          </div>
          {!isAvailable && (
            <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted">
              Out of stock
            </span>
          )}
        </div>
        {isAvailable ? (
          <button
            type="button"
            onClick={onAdd}
            className="btn btn-primary mt-3 w-full px-2"
            aria-label={`Add ${product.name} to bag`}
          >
            {added ? "Added ✓" : "Quick add"}
          </button>
        ) : (
          <button
            type="button"
            disabled
            className="btn btn-outline mt-3 h-10 w-full text-[13px] border-line text-muted opacity-60 cursor-not-allowed hover:bg-transparent hover:text-muted hover:border-line"
            aria-label={`${product.name} is currently unavailable`}
          >
            Sold out
          </button>
        )}
        <span className="sr-only" role="status" aria-live="polite">
          {added ? `${product.name} added to your bag` : ""}
        </span>
      </div>
    </article>
  );
}
