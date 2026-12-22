import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { getResponsiveImageProps } from "../utils/image.js";
import { SaveButton } from "./SaveButton.jsx";

export default function ProductGallery({ product }) {
  const images = product.photos.length ? product.photos : ["/brand/shriva-logo.webp"];
  const [current, setCurrent] = useState(0);
  const rail = useRef(null);
  const viewer = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const multiple = images.length > 1;
  const photoAlt = i => multiple ? product.name + " (photo " + (i + 1) + " of " + images.length + ")" : product.name;
  const control = "grid h-11 w-11 place-items-center rounded-full bg-cream text-maroon shadow-sm";

  function goTo(index) {
    const next = (index + images.length) % images.length;
    setCurrent(next);
    rail.current.scrollLeft = next * rail.current.clientWidth;
  }

  return (
    <section aria-label="Product photos" className="relative min-w-0 self-start">
      <div ref={rail} className={"flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] md:grid md:gap-2 " + (multiple ? "md:grid-cols-2" : "")}
        onScroll={e => {
          const el = e.currentTarget;
          if (el.clientWidth && el.scrollWidth > el.clientWidth) setCurrent(Math.round(el.scrollLeft / el.clientWidth));
        }}>
        {images.map((url, i) => (
          <button key={url} type="button" className="group relative w-full shrink-0 snap-start overflow-hidden bg-sand focus-visible:outline-offset-[-3px]"
            aria-label={"Enlarge photo " + (i + 1) + " of " + images.length}
            onClick={() => { goTo(i); setExpanded(true); viewer.current.showModal(); }}>
            <img {...getResponsiveImageProps(url, "(max-width: 767px) 100vw, " + (multiple ? "30vw" : "55vw"))}
              alt={photoAlt(i)} fetchPriority={i ? "auto" : "high"}
              className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <Expand aria-hidden size={18} className="absolute bottom-4 right-4 text-white drop-shadow-md" />
          </button>
        ))}
      </div>
      <SaveButton product={product} />
      {multiple && (
        <div className="mt-3 flex justify-center gap-2 md:hidden">
          {images.map((url,i) => (
            <button key={url} aria-label={"Show photo " + (i + 1)} aria-pressed={current === i}
              className="border-2 border-transparent p-0.5 aria-pressed:border-maroon" onClick={() => goTo(i)}>
              <img {...getResponsiveImageProps(url, "54px")} className="h-16 w-12 object-cover" alt="" />
            </button>
          ))}
        </div>
      )}
      <dialog ref={viewer} onClose={() => setExpanded(false)} aria-label={product.name} className="m-auto max-h-[95dvh] max-w-[96vw] overflow-hidden bg-cream backdrop:bg-black/80"
        onKeyDown={e => {
          if (e.key === "ArrowLeft") goTo(current - 1);
          if (e.key === "ArrowRight") goTo(current + 1);
        }}>
        {expanded && <img src={images[current]} alt={photoAlt(current)} className="h-[85dvh] w-[92vw] object-contain" />}
        <button className={control + " absolute right-3 top-3"} aria-label="Close" onClick={() => viewer.current.close()}><X /></button>
        {multiple && (
          <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-4">
            <button className={control} aria-label="Previous photo" onClick={() => goTo(current - 1)}><ChevronLeft /></button>
            <span className="rounded-full bg-cream px-3 py-1 text-sm" aria-live="polite">{current + 1} / {images.length}</span>
            <button className={control} aria-label="Next photo" onClick={() => goTo(current + 1)}><ChevronRight /></button>
          </div>
        )}
      </dialog>
    </section>
  );
}
