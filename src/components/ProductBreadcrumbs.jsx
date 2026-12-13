import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

export default function ProductBreadcrumbs({ category, name }) {
  const parents = [
    { to: "/", label: "Home" },
    { to: "/products", label: "Products" },
  ];
  if (category?.slug) {
    parents.push({ to: "/category/" + encodeURIComponent(category.slug), label: category.name });
  }

  return (
    <nav aria-label="Breadcrumb" className="text-xs text-muted sm:text-sm">
      <ol className="flex flex-wrap items-center gap-x-1.5 sm:gap-x-2">
        {parents.map(({ to, label }) => (
          <li key={to} className="flex items-center gap-1.5 sm:gap-2">
            <Link to={to} className="py-2 underline-offset-4 hover:text-maroon hover:underline">
              {label}
            </Link>
            <ChevronRight aria-hidden="true" size={14} strokeWidth={1.5} />
          </li>
        ))}
        <li aria-current="page" className="min-w-0 break-words font-medium text-maroon">
          {name}
        </li>
      </ol>
    </nav>
  );
}
