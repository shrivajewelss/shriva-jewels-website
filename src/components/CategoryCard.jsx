import { Link } from "react-router-dom";
import { getResponsiveImageProps, resolveFallbackImageUrl } from "../utils/image.js";

export default function CategoryCard({ category }) {
  return (
    <Link to={`/category/${category.slug}`} className="group block w-24 text-center sm:w-32 lg:w-40">
      <img
        {...getResponsiveImageProps(category.image, "(max-width: 639px) 46vw, (max-width: 1023px) 31vw, 24vw")}
        onError={(e) => {
          if (!e.currentTarget.dataset.fallback) {
            e.currentTarget.dataset.fallback = "true";
            e.currentTarget.removeAttribute("srcset");
            e.currentTarget.src = resolveFallbackImageUrl(category.image);
          }
        }}
        alt={`Shriva Jewels ${category.name} Collection${category.description ? ` - ${category.description}` : ""}`}
        loading="lazy"
        decoding="async"
        width="800"
        height="1067"
        className="aspect-square rounded-full border-4 border-cream ring-2 ring-blush group-hover:ring-maroon w-full object-cover transition-transform duration-700 ease-[var(--ease)] group-hover:scale-105"
      />
      <h3 className="mt-3 font-sans text-sm font-semibold sm:text-base">{category.name}</h3>
    </Link>
  );
}
