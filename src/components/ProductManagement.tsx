import React, { useState } from 'react';
import { useCommerce } from '../context/CommerceContext';
import { Product, Category } from '../types';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import {
  Package,
  Plus,
  Search,
  Share2,
  Copy,
  Trash2,
  Edit2,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Video,
  Image as ImageIcon,
  Sparkles,
  ArrowRight,
  Filter,
  Play,
  Film,
  X,
  FileText,
  MessageCircle,
  FolderCog,
  Check
} from 'lucide-react';
import { DEFAULT_ITEM_TERMS } from '../utils/links';

interface ProductManagementProps {
  onOpenAddModal: (openVideo?: boolean) => void;
  onEditProduct: (product: Product, openVideo?: boolean) => void;
}

export const ProductManagement: React.FC<ProductManagementProps> = ({
  onOpenAddModal,
  onEditProduct
}) => {
  const {
    products,
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
    facebookPosts,
    whatsappPromotions,
    selectedTenant,
    duplicateProduct,
    deleteProduct,
    toggleProductActive,
    publishToFacebook,
    setTargetProductForCustomer,
    setCustomerModalOpen,
    setTargetProductIdForWaPromo,
    setActiveTab,
    currentRole,
    showToast
  } = useCommerce();

  const canEdit = currentRole !== 'staff';
  const canDelete = currentRole === 'business_owner' || currentRole === 'super_admin';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [fbFilter, setFbFilter] = useState<'all' | 'shared' | 'not_shared'>('all');

  // Video Preview Lightbox State
  const [previewVideoUrl, setPreviewVideoUrl] = useState<string | null>(null);
  // Terms & Conditions Preview Modal State
  const [previewTermsProduct, setPreviewTermsProduct] = useState<Product | null>(null);
  // Delete Product Confirmation State
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  // Manage Categories Modal State
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);

  const handleCreateCategory = () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      showToast('Please enter a category name.', 'warning');
      return;
    }
    addCategory(trimmed);
    setNewCategoryName('');
    showToast(`Category "${trimmed}" added.`);
  };

  const handleSaveCategoryRename = (catId: string) => {
    const trimmed = editingCategoryName.trim();
    if (!trimmed) {
      showToast('Category name cannot be empty.', 'warning');
      return;
    }
    updateCategory(catId, trimmed);
    setEditingCategoryId(null);
    setEditingCategoryName('');
  };

  const tenantProducts = products.filter((p) => p.tenantId === selectedTenant.id);

  const filteredProducts = tenantProducts.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === 'all' || product.categoryId === selectedCategory;
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && product.active) ||
      (statusFilter === 'inactive' && !product.active);
    const matchesFb =
      fbFilter === 'all' ||
      (fbFilter === 'shared' && product.facebookShared) ||
      (fbFilter === 'not_shared' && !product.facebookShared);

    return matchesSearch && matchesCategory && matchesStatus && matchesFb;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111827] p-5 rounded-2xl border border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight">
              Product Catalog & Inventory
            </h1>
            <span className="text-xs bg-slate-800/90 text-slate-300 font-mono font-bold px-2 py-0.5 rounded-md">
              {tenantProducts.length} Items
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Manage pricing, multiple product images, optional video demonstration clips, and Facebook status
          </p>
        </div>

        {currentRole !== 'staff' && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenAddModal(true)}
              className="flex items-center justify-center gap-1.5 bg-rose-500/12 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 font-semibold text-xs px-3.5 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
              title="Add product with video clip panel open"
            >
              <Film className="w-4 h-4 text-rose-400" />
              <span>+ Add Video Product</span>
            </button>
            <button
              onClick={() => onOpenAddModal(false)}
              className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add Product</span>
            </button>
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#111827] p-4 rounded-xl border border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by product name, model, or SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-900/80 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
        </div>

        {/* Category filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 hidden sm:inline">Category:</span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs bg-slate-900/80 border border-slate-800 rounded-lg px-2.5 py-2 text-slate-300 focus:outline-none focus:border-emerald-500"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {canEdit && (
            <button
              type="button"
              onClick={() => setCategoryModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 bg-slate-800/90 hover:bg-slate-700 border border-slate-800 px-2.5 py-2 rounded-lg transition-colors cursor-pointer"
              title="Edit or delete categories"
            >
              <FolderCog className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden md:inline">Manage Categories</span>
            </button>
          )}
        </div>

        {/* Facebook filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 hidden sm:inline">Facebook:</span>
          <select
            value={fbFilter}
            onChange={(e) => setFbFilter(e.target.value as any)}
            className="text-xs bg-slate-900/80 border border-slate-800 rounded-lg px-2.5 py-2 text-slate-300 focus:outline-none focus:border-emerald-500"
          >
            <option value="all">All FB Status</option>
            <option value="shared">Shared to Facebook</option>
            <option value="not_shared">Not Shared</option>
          </select>
        </div>
      </div>

      {/* Product Table */}
      <div className="bg-[#111827] rounded-2xl border border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Media Assets</th>
                <th className="py-3 px-4">Product & SKU</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price / Courier</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4">Facebook</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-300">
              {filteredProducts.map((product) => {
                const isOutOfStock = product.stock <= 0;
                const isLowStock = product.stock > 0 && product.stock <= 5;

                return (
                  <tr key={product.id} className="hover:bg-slate-800/50 transition-colors">
                    {/* Media Assets Column with Optional Buttons */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-slate-800 bg-slate-800/90 shrink-0 shadow-xs">
                          {product.images[0] ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400">
                              <ImageIcon className="w-5 h-5" />
                            </div>
                          )}
                          {product.images.length > 1 && (
                            <span className="absolute bottom-0 right-0 bg-slate-900/80 text-white font-mono text-[9px] px-1 rounded-tl">
                              +{product.images.length - 1}
                            </span>
                          )}
                        </div>

                        {/* Optional action triggers for media */}
                        <div className="flex flex-col gap-1">
                          {product.videoUrl ? (
                            <button
                              type="button"
                              onClick={() => setPreviewVideoUrl(product.videoUrl!)}
                              className="inline-flex items-center gap-1 text-[10px] font-semibold text-rose-300 bg-rose-500/12 hover:bg-rose-500/25 px-2 py-0.5 rounded-md border border-rose-500/30 transition-colors cursor-pointer"
                              title="Play Video Demonstration"
                            >
                              <Play className="w-2.5 h-2.5 fill-rose-600" />
                              <span>Play Clip</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onEditProduct(product, true)}
                              className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-400 hover:text-rose-300 bg-slate-800/90 hover:bg-rose-500/15 px-2 py-0.5 rounded-md border border-dashed border-slate-700 hover:border-rose-300 transition-colors cursor-pointer"
                              title="Add optional video clip to this product"
                            >
                              <Video className="w-2.5 h-2.5 text-rose-500" />
                              <span>+ Video</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onEditProduct(product, false)}
                            className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-400 hover:text-emerald-700 bg-slate-800/90 hover:bg-emerald-500/15 px-2 py-0.5 rounded-md border border-dashed border-slate-700 hover:border-emerald-300 transition-colors cursor-pointer"
                            title="Add or manage images"
                          >
                            <ImageIcon className="w-2.5 h-2.5 text-emerald-600" />
                            <span>+ Photos</span>
                          </button>
                        </div>
                      </div>
                    </td>

                    {/* Product Name & SKU */}
                    <td className="py-3 px-4 max-w-[220px]">
                      <div className="font-bold text-slate-100 truncate">
                        {product.name}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-slate-400 font-mono">
                          SKU: {product.sku}
                        </span>
                        <button
                          type="button"
                          onClick={() => setPreviewTermsProduct(product)}
                          title="View item Terms & Conditions shown to customers"
                          className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded border transition-colors cursor-pointer ${
                            product.termsAndConditions?.trim()
                              ? 'bg-amber-500/12 text-amber-300 border-amber-500/30 hover:bg-amber-500/25'
                              : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:bg-slate-800'
                          }`}
                        >
                          <FileText className="w-2.5 h-2.5" />
                          <span>{product.termsAndConditions?.trim() ? 'T&C Set' : 'Default T&C'}</span>
                        </button>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4 text-slate-400">
                      <span className="text-[11px] bg-slate-800/90 px-2 py-0.5 rounded text-slate-300">
                        {product.categoryName}
                      </span>
                    </td>

                    {/* Price & Courier */}
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-slate-100 text-xs">
                        {selectedTenant.currency} {product.price.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        + Courier: {selectedTenant.currency} {product.courierCharge}
                      </div>
                    </td>

                    {/* Stock */}
                    <td className="py-3 px-4">
                      <span
                        className={`text-[11px] font-semibold font-mono px-2 py-0.5 rounded-full ${
                          isOutOfStock
                            ? 'bg-rose-500/20 text-rose-300'
                            : isLowStock
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        {product.stock} units
                      </span>
                    </td>

                    {/* Facebook Share Status */}
                    <td className="py-3 px-4">
                      {isOutOfStock ? (
                        <div
                          title="Facebook sharing auto-blocked because stock is 0"
                          className="inline-flex items-center gap-1.5 text-rose-300 bg-rose-500/12 border border-rose-500/30 px-2 py-0.5 rounded-md font-bold text-[10px]"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
                          <span>🚫 Blocked (Stock 0)</span>
                        </div>
                      ) : product.facebookShared ? (
                        <div className="flex items-center gap-1.5 text-blue-300 font-medium text-[11px]">
                          <span className="w-2 h-2 rounded-full bg-blue-600" />
                          <span>Published</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                          <span className="w-2 h-2 rounded-full bg-slate-300" />
                          <span>Draft only</span>
                        </div>
                      )}
                    </td>

                    {/* Active/Inactive */}
                    <td className="py-3 px-4">
                      <button
                        onClick={() => toggleProductActive(product.id)}
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded cursor-pointer transition-colors ${
                          product.active
                            ? 'bg-emerald-500/12 text-emerald-400 hover:bg-emerald-500/25'
                            : 'bg-slate-800/90 text-slate-400 hover:bg-slate-700'
                        }`}
                      >
                        {product.active ? 'Active' : 'Inactive'}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Quick Customer Test Link */}
                        <button
                          onClick={() => {
                            setTargetProductForCustomer(product);
                            setCustomerModalOpen(true);
                          }}
                          title="Simulate ordering this product as a customer"
                          className="p-1.5 text-emerald-600 hover:bg-emerald-500/15 rounded-lg transition-colors cursor-pointer"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>

                        {/* Share to Facebook (Auto-Blocked if Stock is 0) */}
                        <button
                          type="button"
                          onClick={() => {
                            if (isOutOfStock) {
                              showToast(
                                `⛔ Facebook Share Blocked: "${product.name}" has 0 stock! Replenish stock to enable sharing.`,
                                'warning'
                              );
                              return;
                            }
                            publishToFacebook(product.id);
                          }}
                          title={
                            isOutOfStock
                              ? 'Facebook sharing auto-blocked: Stock is 0!'
                              : 'Publish/Share to Facebook Page'
                          }
                          className={`p-1.5 rounded-lg transition-colors ${
                            isOutOfStock
                              ? 'text-slate-300 hover:text-rose-300 hover:bg-rose-500/15 cursor-not-allowed'
                              : 'text-blue-400 hover:bg-blue-500/15 cursor-pointer'
                          }`}
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Promote via WhatsApp (Auto-Blocked if Stock is 0) */}
                        <button
                          type="button"
                          onClick={() => {
                            if (isOutOfStock) {
                              showToast(
                                `⛔ WhatsApp Promo Blocked: "${product.name}" has 0 stock! Replenish stock to promote.`,
                                'warning'
                              );
                              return;
                            }
                            setTargetProductIdForWaPromo(product.id);
                            setActiveTab('whatsapp_promo');
                          }}
                          title={
                            isOutOfStock
                              ? 'WhatsApp promotion blocked: Stock is 0!'
                              : 'Promote this product via WhatsApp link'
                          }
                          className={`p-1.5 rounded-lg transition-colors ${
                            isOutOfStock
                              ? 'text-slate-300 hover:text-rose-300 hover:bg-rose-500/15 cursor-not-allowed'
                              : 'text-emerald-600 hover:bg-emerald-500/15 cursor-pointer'
                          }`}
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </button>

                        {/* Duplicate */}
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => duplicateProduct(product.id)}
                            title="Duplicate Product"
                            className="p-1.5 text-slate-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {/* Edit */}
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => onEditProduct(product, false)}
                            title="Edit Product Details"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 bg-slate-800/90 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                        )}

                        {/* Delete */}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setProductToDelete(product)}
                            title="Delete Product"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-rose-300 bg-rose-500/12 hover:bg-rose-500/25 border border-rose-500/30 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <Package className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                    <p className="text-sm font-semibold text-slate-400">No products found</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Try adjusting your search query or add a new product to your inventory
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Video Lightbox Modal */}
      {previewVideoUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-slate-900 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-700 flex flex-col">
            <div className="p-4 flex items-center justify-between text-white border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-rose-500" />
                <span className="font-bold text-sm">Product Video Preview</span>
              </div>
              <button
                onClick={() => setPreviewVideoUrl(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video bg-black flex items-center justify-center">
              {previewVideoUrl.includes('youtube.com') || previewVideoUrl.includes('youtu.be') ? (
                <div className="w-full h-full relative group bg-black flex items-center justify-center">
                  <img
                    src={`https://img.youtube.com/vi/${
                      previewVideoUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/)?.[1] || 'default'
                    }/hqdefault.jpg`}
                    alt="YouTube Video Preview"
                    className="w-full h-full object-cover opacity-80"
                  />
                  <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-2 p-3 text-center">
                    <div className="w-14 h-14 bg-red-600 rounded-2xl flex items-center justify-center text-white shadow-xl">
                      <Play className="w-7 h-7 fill-white translate-x-0.5" />
                    </div>
                    <span className="text-xs font-bold text-white bg-slate-900/90 px-3 py-1 rounded-full border border-slate-700">
                      YouTube Video Linked
                    </span>
                  </div>
                </div>
              ) : (
                <video
                  src={previewVideoUrl}
                  controls
                  autoPlay
                  preload="metadata"
                  className="w-full h-full object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
      {/* Terms & Conditions Preview Modal */}
      {previewTermsProduct && (
        <div
          onClick={() => setPreviewTermsProduct(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#111827] rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-slate-800 flex flex-col"
          >
            <div className="px-5 py-4 bg-amber-500/12 border-b border-amber-500/30 flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-amber-100 truncate">
                    Terms & Conditions
                  </h3>
                  <p className="text-[11px] text-amber-300 truncate">
                    {previewTermsProduct.name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTermsProduct(null)}
                className="p-1.5 rounded-lg text-amber-400 hover:bg-amber-500/25 transition-colors cursor-pointer"
                aria-label="Close terms preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div className="text-xs text-slate-300 whitespace-pre-line leading-relaxed bg-slate-900/80 border border-slate-800 rounded-xl p-4 max-h-72 overflow-y-auto">
                {previewTermsProduct.termsAndConditions?.trim() || DEFAULT_ITEM_TERMS}
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-400">
                  {previewTermsProduct.termsAndConditions?.trim()
                    ? 'Custom terms configured for this item.'
                    : 'Using default store terms.'}
                </span>
                <div className="flex items-center gap-2">
                  {currentRole !== 'staff' && (
                    <button
                      type="button"
                      onClick={() => {
                        const target = previewTermsProduct;
                        setPreviewTermsProduct(null);
                        onEditProduct(target, false);
                      }}
                      className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold cursor-pointer"
                    >
                      Edit Terms
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPreviewTermsProduct(null)}
                    className="px-3.5 py-1.5 bg-slate-800/90 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manage Categories Modal */}
      {categoryModalOpen && (
        <div
          onClick={() => {
            setCategoryModalOpen(false);
            setEditingCategoryId(null);
            setEditingCategoryName('');
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#111827] rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-slate-800 flex flex-col max-h-[85vh]"
          >
            <div className="px-5 py-4 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderCog className="w-4 h-4 text-emerald-600" />
                <div>
                  <h3 className="font-bold text-sm text-slate-100">Manage Categories</h3>
                  <p className="text-[11px] text-slate-400">Add, rename, or remove product categories</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCategoryModalOpen(false);
                  setEditingCategoryId(null);
                  setEditingCategoryName('');
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-700 transition-colors cursor-pointer"
                aria-label="Close categories manager"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto">
              {/* Quick Add Category */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleCreateCategory();
                    }
                  }}
                  placeholder="New category name..."
                  className="flex-1 px-3 py-2 text-xs border border-slate-700 rounded-xl focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleCreateCategory}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>

              {/* Existing Categories List */}
              <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-2xl overflow-hidden">
                {categories.map((cat) => {
                  const isEditing = editingCategoryId === cat.id;
                  const usedCount = products.filter((p) => p.categoryId === cat.id).length;
                  const isProtected = cat.id === 'cat_general';

                  return (
                    <div
                      key={cat.id}
                      className="px-3.5 py-2.5 bg-[#111827] flex items-center justify-between gap-2"
                    >
                      {isEditing ? (
                        <div className="flex-1 flex items-center gap-2">
                          <input
                            type="text"
                            autoFocus
                            value={editingCategoryName}
                            onChange={(e) => setEditingCategoryName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleSaveCategoryRename(cat.id);
                              } else if (e.key === 'Escape') {
                                setEditingCategoryId(null);
                                setEditingCategoryName('');
                              }
                            }}
                            className="flex-1 px-2.5 py-1.5 text-xs border border-emerald-400 rounded-lg focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveCategoryRename(cat.id)}
                            className="p-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg cursor-pointer"
                            title="Save category name"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCategoryId(null);
                              setEditingCategoryName('');
                            }}
                            className="p-1.5 bg-slate-800/90 hover:bg-slate-700 text-slate-400 rounded-lg cursor-pointer"
                            title="Cancel rename"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-100 truncate">
                              {cat.name}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {usedCount} {usedCount === 1 ? 'item' : 'items'}
                              {isProtected ? ' · Default fallback' : ''}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCategoryId(cat.id);
                                setEditingCategoryName(cat.name);
                              }}
                              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-300 bg-slate-800/90 hover:bg-slate-700 rounded-lg cursor-pointer"
                            >
                              <Edit2 className="w-3 h-3" />
                              Edit
                            </button>
                            {canDelete && !isProtected && (
                              <button
                                type="button"
                                onClick={() => setCategoryToDelete(cat)}
                                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-rose-300 bg-rose-500/12 hover:bg-rose-500/25 rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                Delete
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
                {categories.length === 0 && (
                  <div className="p-6 text-center text-xs text-slate-400">
                    No categories yet. Add one above.
                  </div>
                )}
              </div>
            </div>

            <div className="px-5 py-3.5 bg-slate-900/80 border-t border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setCategoryModalOpen(false);
                  setEditingCategoryId(null);
                  setEditingCategoryName('');
                }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Product Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(productToDelete)}
        title="Delete Product"
        itemName={productToDelete?.name || ''}
        description={(() => {
          if (!productToDelete) return undefined;
          const fbCount = facebookPosts.filter((p) => p.productId === productToDelete.id).length;
          const waCount = whatsappPromotions.filter((p) => p.productId === productToDelete.id).length;
          const parts: string[] = [];
          if (fbCount > 0) parts.push(`${fbCount} linked Facebook campaign${fbCount === 1 ? '' : 's'}`);
          if (waCount > 0) parts.push(`${waCount} linked WhatsApp promotion${waCount === 1 ? '' : 's'}`);
          if (parts.length > 0) {
            return `This will also remove ${parts.join(' and ')}. Existing customer orders will be preserved for history.`;
          }
          return 'Existing customer orders will be preserved for history.';
        })()}
        confirmLabel="Delete Product"
        onCancel={() => setProductToDelete(null)}
        onConfirm={() => {
          if (productToDelete) {
            deleteProduct(productToDelete.id, true);
            setProductToDelete(null);
          }
        }}
      />

      {/* Confirm Delete Category Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(categoryToDelete)}
        title="Delete Category"
        itemName={categoryToDelete?.name || ''}
        description={(() => {
          if (!categoryToDelete) return undefined;
          const count = products.filter((p) => p.categoryId === categoryToDelete.id).length;
          return count > 0
            ? `${count} product${count === 1 ? '' : 's'} currently in this category will be moved to "General".`
            : 'No products are currently using this category.';
        })()}
        confirmLabel="Delete Category"
        onCancel={() => setCategoryToDelete(null)}
        onConfirm={() => {
          if (categoryToDelete) {
            const deletedId = categoryToDelete.id;
            deleteCategory(deletedId);
            if (selectedCategory === deletedId) {
              setSelectedCategory('all');
            }
            setCategoryToDelete(null);
          }
        }}
      />
    </div>
  );
};
