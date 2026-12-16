import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Heart, Menu, ShoppingBag } from "lucide-react";
import { useCatalog } from "../context/CatalogContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import MobileMenu from "./MobileMenu.jsx";
import { useSaved } from "./SaveButton.jsx";
import HeaderSearch from "./HeaderSearch.jsx";

export const navLinks = [
  { to: "/products", label: "Shop all" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const updateHeader = () => setCompact(window.scrollY > 0);
    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);
  const saved = useSaved();
  const { count } = useCart();

  const { categories } = useCatalog();

  return (
    <>
      <header className="gold-header sticky top-0 z-40 bg-cream" data-compact={compact}>
        <div className="gold-bar">
          {/* Left Column: Mobile Hamburger & Logo */}
          <div className="flex items-center justify-start gap-2 sm:gap-3">
            <button
              type="button"
              className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full text-maroon hover:bg-sand/60 transition-colors md:hidden"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(true)}
            >
              <Menu size={24} strokeWidth={1.5} />
            </button>
            <Link to="/" aria-label="Shriva Jewels — home" className="shrink-0">
              <img className="gold-logo" src="/brand/shriva-wordmark.png" width="1859" height="846" alt="" />
            </Link>
          </div>

          <p className="gold-tagline">Little luxuries, every day.</p>

          {/* Right Column: Search Bar and Cart Icon */}
          <div className="flex items-center justify-end gap-0 sm:gap-3">
            <HeaderSearch />
            <Link to="/wishlist" aria-label={"Wishlist, " + saved.length + " saved"} className="grid h-10 w-10 place-items-center text-maroon">
              <Heart size={22} fill={saved.length ? "#DD9E51" : "none"} />
            </Link>
            <Link
              to="/cart"
              className="relative -mr-2 flex h-10 w-10 items-center justify-center rounded-full text-maroon hover:bg-sand/60 transition-colors shrink-0"
              aria-label={`Your bag, ${count} ${count === 1 ? "item" : "items"}`}
            >
              <ShoppingBag size={22} strokeWidth={1.5} />
              {count > 0 && (
                <span
                  className="absolute top-1 right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-maroon px-1 text-[10px] font-medium text-cream shadow-sm"
                  aria-hidden="true"
                >
                  {count}
                </span>
              )}
            </Link>
          </div>
        </div>
        <nav className="gold-nav" aria-label="Main">
          <NavLink to="/products">Shop All</NavLink>
          {categories.map(c => <NavLink key={c.slug} to={"/category/" + c.slug}>{c.name}</NavLink>)}
        </nav>
      </header>
      <MobileMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
}
