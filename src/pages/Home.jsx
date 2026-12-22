import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { usePageMeta } from "../hooks/usePageMeta.js";
import { useCatalog } from "../context/CatalogContext.jsx";
import { getResponsiveImageProps } from "../utils/image.js";
import { formatPrice } from "../utils/currency.js";
import "../styles/golden-hour.css";

const collections = [
  ["Bracelets", "Burgundy satin portrait with pearl bracelet-5.png"],
  ["Necklaces", "Gold chain with crystal pineapple pendant-3.png"],
  ["Rings", "Diagonal gold rings on a hand (1).png"],
  ["Earrings", "Delicate triple-stone drop earrings-6.png"],
];

function Piece({ item }) {
  return (
    <Link className="gold-piece" to={"/product/" + item.slug}>
      <div><img {...getResponsiveImageProps(item.image, "(max-width: 599px) 46vw, 24vw")} alt={item.name} loading="lazy" /></div>
      <span>{item.name}</span>
      <small>{formatPrice(item.price)}</small>
    </Link>
  );
}

function Shelf({ title, items, loading, error, retry }) {
  if (!loading && !items.length && !error) return null;
  return (
    <section className="gold-shelf" aria-label={title}>
      <div className="gold-heading">
        <h2>{title}</h2>
        <Link to="/products" aria-label={"View all jewellery from " + title}>View all <ArrowRight size={20} /></Link>
      </div>
      {error && !items.length ? (
        <button onClick={retry} className="underline">Couldn’t load jewellery. Try again</button>
      ) : (
        <div className="gold-grid" aria-busy={loading}>
          {loading ? [1,2,3,4].map(i => <div key={i} className="aspect-[6/5] animate-pulse bg-sand" />)
            : items.map(p => <Piece key={p.id} item={p} />)}
        </div>
      )}
    </section>
  );
}

export default function Home() {
  usePageMeta({
    title: "Shriva Jewels — Jewellery That Speaks Your Style",
    description: "Discover earrings, necklaces, rings, bracelets and anklets from Shriva Jewels. Handcrafted quality, anti-tarnish fashion jewellery. Add to your bag and book on WhatsApp.",
    keywords: "Shriva Jewels, fashion jewellery India, anti-tarnish jewellery, imitation jewellery, women jewellery online, trending earrings, pendant necklaces, stone rings, charm bracelets, anklets, affordable luxury jewellery",
    path: "/",
  });
  const { products, categories, loading, error, refreshCatalog } = useCatalog();
  const available = products.filter(p => p.inStock);
  const best = [...available].sort((a,b) => Number(b.isFeatured) - Number(a.isFeatured)).slice(0,4);
  const remaining = available.filter(p => !best.includes(p));
  const arrivals = remaining.length >= 4 ? remaining.slice(0,4) : available.slice(0,4);
  const edit = remaining.slice(4,9);
  function categoryLink(name) {
    const term = name.toLowerCase().replace(/s$/, "");
    const cat = categories.find(c => [c.slug, c.name].some(v => v?.toLowerCase().replace(/s$/, "") === term));
    return cat ? "/category/" + cat.slug : "/products?q=" + term;
  }

  return (
    <div className="gold-home">
      <h1 aria-label="Glow Theory">
        <svg viewBox="0 0 1000 142" aria-hidden="true">
          <text x="2" y="119" textLength="996" lengthAdjust="spacingAndGlyphs">GLOW THEORY</text>
        </svg>
      </h1>
      <section className="gold-hero" aria-label="Made to Be Worn">
        <img src="/images/hero/Golden hour burgundy jewelry portrait.png" alt="Gold bracelets and layered necklaces styled with burgundy satin" width="1672" height="941" fetchPriority="high" />
        <div className="gold-copy">
          <h2>Made to<br />Be Worn</h2>
          <Link to="/products">Shop Collection <ArrowUpRight size={18} /></Link>
        </div>
        <Link className="gold-hotspot" to={categoryLink("Bracelets")}>
          <span>Shop bracelets <ArrowUpRight size={18} /></span>
        </Link>
      </section>
      <Shelf title="Bestsellers" items={best} loading={loading} error={error} retry={refreshCatalog} />
      <section className="gold-collections" id="collections" aria-label="Shop by category">
        {collections.map(([name, file]) => (
          <Link key={name} to={categoryLink(name)}>
            <img src={"/images/collections/" + file} alt="" width="1402" height="1122" loading="lazy" />
            <h2>{name}</h2>
          </Link>
        ))}
      </section>
      <Shelf title="New Arrivals" items={arrivals} loading={loading} />
      <Link className="gold-banner" to={categoryLink("Bracelets")}>
        <img src="/images/hero/Slim gold bracelet with crystal links.png" width="2172" height="724" alt="Shop crystal link bracelets" loading="lazy" />
      </Link>
      {edit.length === 5 && (
        <section className="gold-edit" aria-label="The Golden Hour edit">
          <Link to={"/product/" + edit[0].slug}>
            <img {...getResponsiveImageProps(edit[0].image, "50vw")} alt={edit[0].name} loading="lazy" />
            <h2>Golden Hour <em>Edit</em></h2>
          </Link>
          <div className="gold-grid">{edit.slice(1).map(p => <Piece key={p.id} item={p} />)}</div>
        </section>
      )}
    </div>
  );
}
