import { useEffect, useState } from "react";
import { UploadCloud, Search, Trash2, Copy, Check, Image as ImageIcon, RefreshCw } from "lucide-react";
import Card from "../components/Card.jsx";
import Button from "../components/Button.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import { getMediaLibrary, uploadToMediaLibrary, deleteMediaItem } from "../services/media.js";
import { getOptimizedImageUrl } from "../services/cloudinary.js";

export default function MediaLibrary() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState(null);

  // Bulk upload state
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, fileName: "" });
  const [uploadNotice, setUploadNotice] = useState(null);

  // Copy & delete states
  const [copiedId, setCopiedId] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ open: false, item: null, loading: false });

  const loadMedia = async (query = search) => {
    setLoading(true);
    setError(null);
    const res = await getMediaLibrary({ search: query });
    if (res.error) setError(res.error);
    setItems(res.data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadMedia("");
  }, []);

  const handleBulkFiles = async (files) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadNotice(null);
    setError(null);
    setProgress({ current: 0, total: files.length, fileName: "" });

    const { uploaded, failed } = await uploadToMediaLibrary(files, (p) => setProgress(p));

    setUploading(false);
    if (failed.length > 0) {
      setError(`${failed.length} image(s) failed: ${failed[0].error}`);
    }
    if (uploaded.length > 0) {
      setUploadNotice(`Successfully uploaded ${uploaded.length} image(s) to Cloudinary.`);
      await loadMedia();
    }
  };

  const handleCopy = (item) => {
    navigator.clipboard?.writeText(item.url);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleDelete = async () => {
    if (!deleteModal.item) return;
    setDeleteModal((prev) => ({ ...prev, loading: true }));
    const res = await deleteMediaItem(deleteModal.item.id, deleteModal.item.title);
    if (res.error) {
      setError(res.error);
    }
    setDeleteModal({ open: false, item: null, loading: false });
    loadMedia();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">Media Library</h1>
          <p className="text-xs text-muted mt-1">
            Bulk upload jewellery images to Cloudinary and reuse them across Products and Categories.
          </p>
        </div>
        <Button variant="outline" icon={RefreshCw} onClick={() => loadMedia()}>
          Refresh
        </Button>
      </div>

      {/* Bulk Upload Zone */}
      <Card>
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleBulkFiles(e.dataTransfer.files);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
            dragActive
              ? "border-maroon bg-maroon/5"
              : "border-line bg-cream/30 hover:border-maroon/60"
          }`}
        >
          <UploadCloud size={32} className="text-maroon mb-2" />
          <p className="text-sm font-semibold text-ink">
            {uploading
              ? `Uploading ${progress.current} of ${progress.total}${progress.fileName ? ` (${progress.fileName})` : ""}...`
              : "Click or drag & drop multiple images here"}
          </p>
          <p className="text-xs text-muted mt-1">
            Supports bulk selection (JPG, PNG, WebP). Uploaded directly to Cloudinary.
          </p>
          <input
            type="file"
            multiple
            accept="image/*"
            disabled={uploading}
            onChange={(e) => {
              handleBulkFiles(e.target.files);
              e.target.value = "";
            }}
            className="sr-only"
          />
        </label>

        {uploadNotice && (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
            {uploadNotice}
          </div>
        )}
        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
            {error}
          </div>
        )}
      </Card>

      {/* Search + Grid */}
      <Card>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                loadMedia(e.target.value);
              }}
              placeholder="Search uploaded images..."
              className="w-full rounded-lg border border-line bg-white pl-9 pr-3 py-2 text-sm text-ink focus:border-maroon focus:outline-none"
            />
          </div>
          <span className="text-xs font-medium text-muted">{items.length} image(s)</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i} className="aspect-[3/4] rounded-xl bg-sand animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center">
            <ImageIcon size={32} className="mx-auto text-muted mb-2" />
            <p className="text-sm font-medium text-ink">No images in Media Library yet</p>
            <p className="text-xs text-muted mt-1">
              Use the bulk uploader above to add product and category photos.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white shadow-card"
              >
                <div className="aspect-[3/4] w-full overflow-hidden bg-sand">
                  <img
                    src={getOptimizedImageUrl(item.url, { width: 400 })}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-3">
                  <div>
                    <p className="truncate text-xs font-semibold text-ink" title={item.title}>
                      {item.title}
                    </p>
                    <p className="text-[11px] text-muted mt-0.5">
                      {item.width && item.height ? `${item.width}×${item.height}` : "Cloudinary"}
                      {item.bytes ? ` · ${Math.round(item.bytes / 1024)} KB` : ""}
                    </p>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between border-t border-line/60 pt-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-ink hover:text-maroon"
                    >
                      {copiedId === item.id ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                      <span>{copiedId === item.id ? "Copied" : "Copy URL"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteModal({ open: true, item, loading: false })}
                      className="p-1 text-muted hover:text-red-700 rounded"
                      title="Delete from Media Library"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <ConfirmModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, item: null, loading: false })}
        onConfirm={handleDelete}
        loading={deleteModal.loading}
        title="Remove Image from Library"
        message={`Remove "${deleteModal.item?.title}" from Media Library? (Products already using this URL will keep working on Cloudinary.)`}
        confirmText="Remove"
        variant="danger"
      />
    </div>
  );
}
