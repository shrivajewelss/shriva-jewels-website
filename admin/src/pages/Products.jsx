import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, Edit2, Archive, Trash2, Search, Image as ImageIcon } from "lucide-react";
import { uploadToMediaLibrary } from "../services/media.js";
import { readPhotos, writePhotos, maxPhotos } from "../utils/productImages.js";
import DataTable from "../components/DataTable.jsx";
import Modal from "../components/Modal.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import MediaPickerModal from "../components/MediaPickerModal.jsx";
import Button from "../components/Button.jsx";
import Badge from "../components/Badge.jsx";
import {
  getProducts,
  createProduct,
  updateProduct,
  archiveProduct,
  deleteProduct,
} from "../services/products.js";
import { getCategories } from "../services/categories.js";
import { formatCurrency } from "../utils/currency.js";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    sku: "",
    price: "",
    sale_price: "",
    category_id: "",
    status: "draft",
    is_featured: false,
    units: 0,
    image_url: "",
    initialStock: 0,
  });
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);

  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const photos = readPhotos(formData.image_url);
  const busy = saving || uploading;

  function setPhotos(next) {
    setPhotoError("");
    setFormData(prev => ({ ...prev, image_url: writePhotos(next) }));
  }

  async function uploadPhotos(event) {
    const files = Array.from(event.target.files);
    event.target.value = "";
    if (!files.length || busy) return;
    if (files.length + photos.length > maxPhotos) {
      setPhotoError("Select up to " + (maxPhotos - photos.length) + " more photos.");
      return;
    }
    if (files.some(file => !file.type.startsWith("image/"))) {
      setPhotoError("Only image files are supported.");
      return;
    }
    setUploading(true);
    setPhotoError("");
    try {
      const { uploaded, failed } = await uploadToMediaLibrary(files);
      setPhotos([...photos, ...uploaded.map(item => item.url)]);
      setPhotoError(failed.map(item => item.name + " — " + item.error).join(", "));
    } catch (error) {
      setPhotoError(error.message);
    } finally {
      setUploading(false);
    }
  }

  // Delete / Archive Confirmation
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    type: null,
    product: null,
    loading: false,
  });

  const loadData = async () => {
    setLoading(true);
    const [prodRes, catRes] = await Promise.all([
      getProducts({ search, categoryId: categoryFilter, status: statusFilter }),
      getCategories(),
    ]);
    if (prodRes.data) setProducts(prodRes.data);
    if (catRes.data) setCategories(catRes.data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [categoryFilter, statusFilter]);

  // Open modal if URL has ?action=new
  useEffect(() => {
    if (searchParams.get("action") === "new") {
      handleOpenCreate();
      setSearchParams({});
    }
  }, [searchParams]);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormData({
      name: "",
      slug: "",
      description: "",
      sku: "",
      price: "",
      sale_price: "",
      category_id: categories[0]?.id || "",
      status: "active",
      is_featured: false,
      units: 10,
      image_url: "",
      initialStock: 10,
    });
    setFormError(null);
    setPhotoError("");
    setModalOpen(true);
  };

  const handleOpenEdit = (p) => {
    setEditingProduct(p);
    setFormData({
      name: p.name || "",
      slug: p.slug || "",
      description: p.description || "",
      sku: p.sku || "",
      price: p.price ?? "",
      sale_price: p.sale_price ?? "",
      category_id: p.category_id || "",
      status: p.status || "draft",
      is_featured: Boolean(p.is_featured),
      units: p.units ?? p.stock_quantity ?? 0,
      image_url: p.image_url || "",
      initialStock: p.stock_quantity || 0,
    });
    setFormError(null);
    setPhotoError("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!formData.name || !formData.sku || formData.price === "") {
      setFormError("Product name, SKU, and selling price are required.");
      return;
    }

    setSaving(true);
    setFormError(null);

    let res;
    if (editingProduct) {
      res = await updateProduct(editingProduct.id, formData);
    } else {
      res = await createProduct(formData, formData.initialStock);
    }

    if (res.error) {
      setFormError(res.error);
      setSaving(false);
    } else {
      setSaving(false);
      setModalOpen(false);
      loadData();
    }
  };

  const handleArchive = async () => {
    if (!confirmModal.product) return;
    setConfirmModal((prev) => ({ ...prev, loading: true }));
    await archiveProduct(confirmModal.product.id, confirmModal.product.status);
    setConfirmModal({ open: false, type: null, product: null, loading: false });
    loadData();
  };

  const handleDelete = async () => {
    if (!confirmModal.product) return;
    setConfirmModal((prev) => ({ ...prev, loading: true }));
    const res = await deleteProduct(confirmModal.product.id, confirmModal.product.name);
    if (res.error) {
      alert(res.error);
      setConfirmModal((prev) => ({ ...prev, loading: false }));
    } else {
      setConfirmModal({ open: false, type: null, product: null, loading: false });
      loadData();
    }
  };

  const columns = [
    {
      header: "Product",
      accessor: "name",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.main_image?.startsWith("http") || row.main_image?.startsWith("/") ? row.main_image : `/${row.main_image}`}
            alt=""
            className="h-12 w-10 rounded-md object-cover bg-sand shrink-0 border border-line"
          />
          <div className="min-w-0">
            <p className="font-medium text-ink hover:text-maroon truncate">{row.name}</p>
            <p className="text-xs text-muted">SKU: {row.sku || "—"}</p>
          </div>
        </div>
      ),
    },
    {
      header: "Category",
      accessor: "categories.name",
      render: (row) => (
        <span className="text-xs text-ink/80">{row.categories?.name || "Uncategorized"}</span>
      ),
    },
    {
      header: "Price",
      accessor: "price",
      sortable: true,
      render: (row) => (
        <div>
          <span className="font-display font-medium text-maroon">{formatCurrency(row.price)}</span>
          {row.sale_price != null && (
            <p className="text-[11px] text-emerald-700 font-medium">
              Sale: {formatCurrency(row.sale_price)}
            </p>
          )}
        </div>
      ),
    },
    {
      header: "Stock",
      accessor: "stock_quantity",
      sortable: true,
      render: (row) => {
        const qty = row.stock_quantity;
        const threshold = row.low_stock_threshold ?? 5;
        return (
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded ${
              qty === 0 ? "bg-red-100 text-red-800" : qty <= threshold ? "bg-amber-100 text-amber-800" : "bg-emerald-50 text-emerald-800"
            }`}
          >
            {qty} units
          </span>
        );
      },
    },
    {
      header: "Status",
      accessor: "status",
      render: (row) => (
        <Badge variant={row.status === "active" ? "emerald" : row.status === "draft" ? "amber" : "gray"}>
          {row.status}
        </Badge>
      ),
    },
    {
      header: "Actions",
      align: "right",
      render: (row) => (
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenEdit(row);
            }}
            className="p-1.5 text-muted hover:text-maroon rounded-md hover:bg-sand/40 transition-colors"
            title="Edit product"
          >
            <Edit2 size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setConfirmModal({
                open: true,
                type: "archive",
                product: row,
                loading: false,
              });
            }}
            className="p-1.5 text-muted hover:text-amber-800 rounded-md hover:bg-sand/40 transition-colors"
            title={row.status === "archived" ? "Unarchive" : "Archive"}
          >
            <Archive size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setConfirmModal({
                open: true,
                type: "delete",
                product: row,
                loading: false,
              });
            }}
            className="p-1.5 text-muted hover:text-red-700 rounded-md hover:bg-sand/40 transition-colors"
            title="Delete product"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">Products</h1>
          <p className="text-xs text-muted mt-1">
            Manage catalogue items, high-res jewellery photography, pricing and visibility.
          </p>
        </div>
        <Button onClick={handleOpenCreate} icon={Plus}>
          Add New Product
        </Button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white p-4 shadow-card">
        <div className="flex-1 min-w-[200px]">
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadData()}
              placeholder="Search by name, SKU..."
              className="w-full rounded-lg border border-line pl-9 pr-3 py-1.5 text-xs text-ink focus:border-maroon focus:outline-none"
            />
          </div>
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs text-ink focus:border-maroon focus:outline-none"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs text-ink focus:border-maroon focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
        </select>

        <Button variant="outline" size="sm" onClick={loadData}>
          Filter
        </Button>
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={products}
        loading={loading}
        searchable={false}
        emptyMessage="No products match the selected criteria."
      />

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => !busy && !mediaPickerOpen && setModalOpen(false)}
        title={editingProduct ? "Edit Product Details" : "Create New Jewellery Product"}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-5">
          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Solitaire Diamond Ring"
                className="w-full rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-maroon focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                Selling Price (₹ INR) *
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="e.g. 450"
                className="w-full rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-maroon focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                Sale Price (₹ INR)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.sale_price}
                onChange={(e) => setFormData({ ...formData, sale_price: e.target.value })}
                placeholder="Optional offer price"
                className="w-full rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-maroon focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                Category
              </label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus:border-maroon focus:outline-none"
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                SKU / Internal Identifier *
              </label>
              <input
                type="text"
                required
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                placeholder="e.g. SJ-RNG-004"
                className="w-full rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-maroon focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                Visibility Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus:border-maroon focus:outline-none"
              >
                <option value="draft">Draft (Unpublished)</option>
                <option value="active">Active (Visible)</option>
                <option value="archived">Archived (Hidden)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                URL Slug
              </label>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder="auto-generated-from-name"
                className="w-full rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-maroon focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                Units
              </label>
              <input
                type="number"
                min="0"
                value={formData.units}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    units: e.target.value,
                    initialStock: editingProduct ? formData.initialStock : e.target.value,
                  })
                }
                className="w-full rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-maroon focus:outline-none"
              />
            </div>

          </div>

          <fieldset disabled={busy} className="space-y-3">
            <legend className="text-sm font-medium text-ink">Product photos · {photos.length} / 4</legend>
            <p className="text-xs text-muted">The first photo appears on product cards. Removing a photo here keeps it in the media library.</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {photos.map((url, index) => (
                <div key={url} className="overflow-hidden rounded-lg border border-line">
                  <img src={url} alt={"Product photo " + (index + 1)} className="aspect-square w-full object-cover" />
                  <div className="flex flex-wrap justify-between gap-2 p-2 text-xs">
                    {index === 0 ? <strong>Cover</strong> : (
                      <button type="button" className="text-maroon underline" onClick={() => setPhotos([url, ...photos.filter(p => p !== url)])}>Set cover</button>
                    )}
                    <button type="button" className="text-red-700" onClick={() => setPhotos(photos.filter(p => p !== url))}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {photos.length < maxPhotos && (
                <label className="relative cursor-pointer overflow-hidden rounded-lg bg-maroon px-4 py-2 text-sm text-cream focus-within:ring-2">
                  {uploading ? "Uploading…" : "Upload photos"}
                  <input type="file" accept="image/*" multiple className="absolute inset-0 w-full cursor-pointer opacity-0" onChange={uploadPhotos} />
                </label>
              )}
              <Button variant="outline" icon={ImageIcon} onClick={() => setMediaPickerOpen(true)}>Media library</Button>
            </div>
            {photoError && <p role="alert" className="text-sm text-red-700">{photoError}</p>}
          </fieldset>

          {!editingProduct && (
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                Initial Stock Intake (Units)
              </label>
              <input
                type="number"
                min="0"
                value={formData.initialStock}
                onChange={(e) => setFormData({ ...formData, initialStock: e.target.value })}
                className="w-full sm:max-w-xs rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-maroon focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Detailed craftsmanship, materials, dimensions, and styling notes..."
              className="w-full rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-maroon focus:outline-none"
            />
          </div>



          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="is_featured"
              checked={formData.is_featured}
              onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
              className="rounded border-line text-maroon focus:ring-maroon"
            />
            <label htmlFor="is_featured" className="text-xs text-ink font-medium select-none cursor-pointer">
              Mark as Featured Product on Storefront Homepage
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-line">
            <Button variant="outline" disabled={busy} onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy} loading={saving}>
              {editingProduct ? "Save Changes" : "Create Product"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModal.open}
        onClose={() => setConfirmModal({ open: false, type: null, product: null, loading: false })}
        onConfirm={confirmModal.type === "delete" ? handleDelete : handleArchive}
        loading={confirmModal.loading}
        title={confirmModal.type === "delete" ? "Delete Product Permanently" : "Archive Product"}
        message={
          confirmModal.type === "delete"
            ? `Are you sure you want to delete "${confirmModal.product?.name}"? If this item has previous order records, it cannot be deleted and must be archived instead.`
            : `Are you sure you want to toggle archive status for "${confirmModal.product?.name}"?`
        }
        confirmText={confirmModal.type === "delete" ? "Delete" : "Confirm Archive"}
        confirmVariant={confirmModal.type === "delete" ? "danger" : "primary"}
      />
      <MediaPickerModal
        isOpen={mediaPickerOpen}
        onClose={() => setMediaPickerOpen(false)}
        selectedUrls={photos}
        onSelect={setPhotos}
      />
    </div>
  );
}
