import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Check, Image as ImageIcon, ExternalLink } from "lucide-react";
import Modal from "./Modal.jsx";
import { getMediaLibrary } from "../services/media.js";
import { getOptimizedImageUrl } from "../services/cloudinary.js";

export default function MediaPickerModal({ isOpen, onClose, selectedUrl = "", selectedUrls, onSelect }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      const res = await getMediaLibrary();
      if (!active) return;
      if (res.error) setError(res.error);
      setItems(res.data || []);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, [isOpen]);

  const filtered = search.trim()
    ? items.filter((item) => item.title?.toLowerCase().includes(search.toLowerCase()))
    : items;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={selectedUrls ? "Choose product photos" : "Select Image from Media Library"} size="lg">
      <div className="space-y-4">
        {selectedUrls && (
          <div className="flex items-center justify-between text-sm">
            <span>{selectedUrls.length} of 4 selected · First photo is the cover</span>
            <button type="button" className="rounded-lg bg-maroon px-4 py-2 text-white" onClick={onClose}>Done</button>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search media library..."
              className="w-full rounded-lg border border-line bg-white pl-9 pr-3 py-2 text-sm text-ink focus:border-maroon focus:outline-none"
            />
          </div>
          {!selectedUrls && <Link to="/media"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-maroon hover:underline"
          >
            <span>Bulk Upload in Media Library</span>
            <ExternalLink size={13} />
          </Link>}
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-2">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="aspect-[3/4] rounded-lg bg-sand animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line bg-cream/30 py-12 text-center">
            <ImageIcon size={28} className="mx-auto text-muted mb-2" />
            <p className="text-sm font-medium text-ink">
              {items.length === 0 ? "Your Media Library is empty" : "No matching images found"}
            </p>
            <p className="text-xs text-muted mt-1">
              Upload images in bulk inside the Media Library section first.
            </p>
          </div>
        ) : (
          <div className="grid max-h-[58vh] grid-cols-2 sm:grid-cols-4 gap-3 overflow-y-auto pr-1">
            {filtered.map((item) => {
              const isSelected = selectedUrls ? selectedUrls.includes(item.url) : selectedUrl === item.url;
              return (
                <button
                  key={item.id}
                  disabled={selectedUrls?.length >= 4 && !isSelected}
                  aria-pressed={isSelected}
                  type="button"
                  onClick={() => {
                    if (selectedUrls) {
                      onSelect(isSelected ? selectedUrls.filter(url => url !== item.url) : [...selectedUrls, item.url]);
                      return;
                    }
                    onSelect(item.url);
                    onClose();
                  }}
                  className={`group relative disabled:opacity-40 overflow-hidden rounded-xl border text-left transition-all ${
                    isSelected
                      ? "border-maroon ring-2 ring-maroon/30 bg-maroon/5"
                      : "border-line hover:border-maroon/60 bg-white"
                  }`}
                >
                  <div className="aspect-[3/4] w-full overflow-hidden bg-sand">
                    <img
                      src={getOptimizedImageUrl(item.url, { width: 320 })}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  {isSelected && (
                    <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-maroon text-white shadow">
                      <Check size={14} />
                    </span>
                  )}
                  <p className="truncate px-2.5 py-2 text-xs font-medium text-ink">{item.title}</p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
