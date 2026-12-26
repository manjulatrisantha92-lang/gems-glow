import React, { useState, useEffect } from 'react';
import { useCommerce } from '../context/CommerceContext';
import { FacebookPost } from '../types';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import {
  Share2,
  Sparkles,
  MessageCircle,
  Smartphone,
  Monitor,
  ExternalLink,
  ThumbsUp,
  MessageSquare,
  Share,
  Globe,
  MoreHorizontal,
  Link2,
  Check,
  Copy,
  AlertCircle,
  Save,
  Edit2,
  Trash2,
  X
} from 'lucide-react';
import {
  normalizeFacebookUrl,
  validateFacebookUrl,
  formatShortUrl
} from '../utils/links';

export const FacebookComposer: React.FC = () => {
  const {
    products,
    selectedTenant,
    updateTenant,
    createFacebookPost,
    updateFacebookPost,
    deleteFacebookPost,
    publishToFacebook,
    facebookPosts,
    setTargetProductForCustomer,
    setCustomerModalOpen,
    currentRole,
    showToast
  } = useCommerce();

  const canEdit = currentRole !== 'staff';
  const canDelete = currentRole === 'business_owner' || currentRole === 'super_admin';

  const tenantProducts = products.filter((p) => p.tenantId === selectedTenant.id);
  const [selectedProductId, setSelectedProductId] = useState<string>(
    tenantProducts[0]?.id || ''
  );

  const selectedProduct =
    tenantProducts.find((p) => p.id === selectedProductId) || tenantProducts[0];

  const buildDefaultCaption = (prod = selectedProduct) => {
    if (!prod) {
      return `🔥 Exclusive Offer 🔥\n\nTap below to order via WhatsApp directly!`;
    }
    return (
      prod.facebookCaption ||
      `🔥 ${prod.name} 🔥\n\nPrice: ${selectedTenant.currency} ${prod.price.toLocaleString()}\n🚚 Islandwide Courier Delivery: ${selectedTenant.currency} ${prod.courierCharge}\n\nTap "Send WhatsApp Message" below to order now!`
    );
  };

  const [caption, setCaption] = useState<string>(() => buildDefaultCaption(selectedProduct));
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'desktop'>('mobile');

  // Facebook Account Link Configuration state
  const [editingFbLink, setEditingFbLink] = useState(false);
  const [fbLinkInput, setFbLinkInput] = useState(selectedTenant.metaPageUrl || '');
  const [fbLinkError, setFbLinkError] = useState('');
  const [copiedCaption, setCopiedCaption] = useState(false);

  // Edit / Delete campaign state
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postToDelete, setPostToDelete] = useState<FacebookPost | null>(null);

  const configuredFbUrl = normalizeFacebookUrl(selectedTenant.metaPageUrl);

  // Sync product selection & FB link input when switching tenants
  useEffect(() => {
    const firstProd = products.find((p) => p.tenantId === selectedTenant.id);
    setSelectedProductId(firstProd?.id || '');
    setCaption(buildDefaultCaption(firstProd));
    setFbLinkInput(selectedTenant.metaPageUrl || '');
    setFbLinkError('');
    setEditingFbLink(false);
    setEditingPostId(null);
    setPostToDelete(null);
  }, [selectedTenant.id]);

  // Keep input synced if updated from Store Settings
  useEffect(() => {
    if (!editingFbLink) {
      setFbLinkInput(selectedTenant.metaPageUrl || '');
    }
  }, [selectedTenant.metaPageUrl, editingFbLink]);

  // When selected product changes, refresh caption
  const handleProductSelect = (prodId: string) => {
    setSelectedProductId(prodId);
    const prod = tenantProducts.find((p) => p.id === prodId);
    if (prod) {
      setCaption(buildDefaultCaption(prod));
    }
  };

  const handleSaveFbLink = () => {
    const check = validateFacebookUrl(fbLinkInput);
    if (!check.valid) {
      setFbLinkError(check.error || 'Please enter a valid Facebook URL.');
      showToast(check.error || 'Please enter a valid Facebook URL.', 'warning');
      return;
    }

    setFbLinkError('');
    updateTenant({
      ...selectedTenant,
      metaPageUrl: check.normalized
    });
    setFbLinkInput(check.normalized);
    setEditingFbLink(false);
    if (check.normalized) {
      showToast('Facebook account link saved for promotions!');
    } else {
      showToast('Facebook account link cleared.', 'info');
    }
  };

  const handleCopyCaption = () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(caption).catch(() => {});
      }
    } catch {
      // Clipboard may be restricted in sandboxed iframe
    }
    setCopiedCaption(true);
    showToast('Promotion caption copied! Paste it into your Facebook post.');
    setTimeout(() => setCopiedCaption(false), 2000);
  };

  const isOutOfStock = selectedProduct ? Number(selectedProduct.stock) <= 0 : false;

  const handleStartEditPost = (post: FacebookPost) => {
    setEditingPostId(post.id);
    setSelectedProductId(post.productId);
    setCaption(post.caption);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEditPost = () => {
    setEditingPostId(null);
    setCaption(buildDefaultCaption(selectedProduct));
  };

  const handleSaveDraft = () => {
    if (!selectedProduct) return;
    if (editingPostId) {
      const existing = facebookPosts.find((p) => p.id === editingPostId);
      if (existing) {
        updateFacebookPost({
          ...existing,
          productId: selectedProduct.id,
          productName: selectedProduct.name,
          caption,
          mediaUrls:
            selectedProduct.images.length > 0
              ? selectedProduct.images
              : existing.mediaUrls,
          mediaType: selectedProduct.videoUrl ? 'video' : 'image',
          videoUrl: selectedProduct.videoUrl,
          facebookAccountUrl: configuredFbUrl || existing.facebookAccountUrl
        });
        setEditingPostId(null);
        return;
      }
    }
    createFacebookPost({
      tenantId: selectedTenant.id,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      caption,
      mediaUrls:
        selectedProduct.images.length > 0
          ? selectedProduct.images
          : ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900&auto=format&fit=crop&q=80'],
      mediaType: selectedProduct.videoUrl ? 'video' : 'image',
      videoUrl: selectedProduct.videoUrl,
      status: 'draft',
      facebookAccountUrl: configuredFbUrl || undefined
    });
    showToast(`Saved "${selectedProduct.name}" promotion as draft.`, 'info');
  };

  const handlePublish = () => {
    if (!selectedProduct) return;
    if (editingPostId) {
      const existing = facebookPosts.find((p) => p.id === editingPostId);
      if (existing) {
        if (isOutOfStock && existing.status !== 'published') {
          showToast(
            `⛔ Sharing Auto-Blocked: "${selectedProduct.name}" has 0 stock! Replenish stock to promote.`,
            'warning'
          );
          return;
        }
        updateFacebookPost({
          ...existing,
          productId: selectedProduct.id,
          productName: selectedProduct.name,
          caption,
          mediaUrls:
            selectedProduct.images.length > 0
              ? selectedProduct.images
              : existing.mediaUrls,
          mediaType: selectedProduct.videoUrl ? 'video' : 'image',
          videoUrl: selectedProduct.videoUrl,
          status: existing.status === 'draft' && isOutOfStock ? 'draft' : 'published',
          publishedAt: existing.publishedAt || new Date().toISOString(),
          facebookAccountUrl: configuredFbUrl || existing.facebookAccountUrl
        });
        setEditingPostId(null);
        return;
      }
    }
    if (isOutOfStock) {
      showToast(
        `⛔ Sharing Auto-Blocked: "${selectedProduct.name}" has 0 stock! Replenish stock to promote.`,
        'warning'
      );
      return;
    }
    publishToFacebook(selectedProduct.id, caption);
  };

  const handleTestAdClick = () => {
    if (!selectedProduct) return;
    setTargetProductForCustomer(selectedProduct);
    setCustomerModalOpen(true);
  };

  const tenantPosts = facebookPosts.filter((p) => p.tenantId === selectedTenant.id);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-[#111827] p-5 rounded-2xl border border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight">
              Facebook Promotions & WhatsApp Ads
            </h1>
            <span className="text-xs bg-blue-500/20 text-blue-300 font-semibold px-2 py-0.5 rounded-full border border-blue-500/30">
              {configuredFbUrl ? 'Account Linked' : 'Setup Needed'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Link your Facebook account or page to promote items directly with WhatsApp order triggers
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {configuredFbUrl && (
            <a
              href={configuredFbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 bg-blue-500/12 hover:bg-blue-500/25 text-blue-300 border border-blue-500/30 text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-xl transition-all"
            >
              <ExternalLink className="w-4 h-4" />
              Open Facebook
            </a>
          )}
          <button
            type="button"
            onClick={handleTestAdClick}
            disabled={!selectedProduct}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow-xs cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            Test Customer Click
          </button>
        </div>
      </div>

      {/* Facebook Account Link Configuration Panel */}
      <div
        className={`rounded-2xl border p-4 sm:p-5 shadow-xs space-y-3 ${
          configuredFbUrl
            ? 'bg-blue-500/10 border-blue-500/30'
            : 'bg-amber-500/12 border-amber-500/40'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                configuredFbUrl ? 'bg-blue-600 text-white' : 'bg-amber-500 text-white'
              }`}
            >
              <Link2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-100 flex flex-wrap items-center gap-2">
                <span>Linked Facebook Account / Page for Promotions</span>
                {configuredFbUrl && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full">
                    <Check className="w-3 h-3" /> Configured
                  </span>
                )}
              </div>
              {configuredFbUrl ? (
                <a
                  href={configuredFbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-mono text-blue-300 hover:underline inline-flex items-center gap-1 mt-0.5 break-all"
                >
                  <span>{configuredFbUrl}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              ) : (
                <p className="text-xs text-amber-200 mt-0.5">
                  Add your Facebook profile or page link below so you can launch promotions directly to that account.
                </p>
              )}
            </div>
          </div>

          {!editingFbLink && (
            <button
              type="button"
              onClick={() => {
                setFbLinkInput(selectedTenant.metaPageUrl || '');
                setFbLinkError('');
                setEditingFbLink(true);
              }}
              className="px-3.5 py-2 bg-[#111827] hover:bg-slate-800/60 border border-slate-700 text-slate-200 rounded-xl text-xs font-bold shrink-0 cursor-pointer shadow-2xs"
            >
              {configuredFbUrl ? 'Change Link' : '+ Add Facebook Link'}
            </button>
          )}
        </div>

        {(editingFbLink || !configuredFbUrl) && (
          <div className="pt-2 border-t border-slate-800/70 space-y-2">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="text"
                placeholder="https://www.facebook.com/yourpage"
                value={fbLinkInput}
                onChange={(e) => {
                  setFbLinkInput(e.target.value);
                  if (fbLinkError) setFbLinkError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSaveFbLink();
                  }
                }}
                className={`flex-1 px-3 py-2 text-xs font-mono bg-[#111827] border rounded-xl focus:outline-none ${
                  fbLinkError
                    ? 'border-rose-500 ring-2 ring-rose-100'
                    : 'border-slate-700 focus:border-blue-500'
                }`}
              />
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleSaveFbLink}
                  className="flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold cursor-pointer shadow-xs"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Link
                </button>
                {editingFbLink && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingFbLink(false);
                      setFbLinkInput(selectedTenant.metaPageUrl || '');
                      setFbLinkError('');
                    }}
                    className="px-3 py-2 bg-[#111827] hover:bg-slate-800 border border-slate-700 text-slate-400 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>

            {fbLinkError ? (
              <p className="text-[11px] text-rose-400 font-semibold flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {fbLinkError}
              </p>
            ) : (() => {
              const check = validateFacebookUrl(fbLinkInput);
              if (check.warning) {
                return <p className="text-[11px] text-amber-300">{check.warning}</p>;
              }
              return (
                <p className="text-[11px] text-slate-400">
                  Accepts Facebook profile, page, or group links (e.g., https://www.facebook.com/yourshop).
                </p>
              );
            })()}
          </div>
        )}
      </div>

      {/* Main Composer Layout: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Post Editor */}
        <div className="lg:col-span-6 bg-[#111827] p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
            <h3 className="font-bold text-slate-100 text-sm">
              {editingPostId ? 'Edit Facebook Campaign' : 'Post Configuration'}
            </h3>
            {configuredFbUrl ? (
              <a
                href={configuredFbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-400 hover:underline inline-flex items-center gap-1 font-medium"
              >
                <span>Target: {selectedTenant.metaPageName}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ) : (
              <span className="text-xs text-slate-400">
                Target Page: {selectedTenant.metaPageName}
              </span>
            )}
          </div>

          {editingPostId && (
            <div className="bg-blue-500/12 border border-blue-500/30 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-blue-200">
              <div className="flex items-center gap-2 font-semibold min-w-0">
                <Edit2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span className="truncate">Editing existing Facebook campaign</span>
              </div>
              <button
                type="button"
                onClick={handleCancelEditPost}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#111827] hover:bg-blue-500/25 border border-blue-500/30 rounded-lg text-[11px] font-bold text-blue-300 cursor-pointer shrink-0"
              >
                <X className="w-3 h-3" />
                Cancel Edit
              </button>
            </div>
          )}

          {/* Product Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Select Product to Promote
            </label>
            <select
              value={selectedProductId}
              onChange={(e) => handleProductSelect(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-700 rounded-lg bg-[#111827] focus:outline-none focus:border-blue-500"
            >
              {tenantProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {selectedTenant.currency} {p.price.toLocaleString()} (
                  {p.stock <= 0 ? 'OUT OF STOCK - Share Blocked' : `${p.stock} in stock`})
                </option>
              ))}
            </select>
          </div>

          {/* Out-of-stock warning */}
          {isOutOfStock && (
            <div className="bg-rose-500/12 border border-rose-500/30 text-rose-300 p-3 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>
                <strong>Stock is 0:</strong> Facebook promotion publishing is automatically blocked for this item. Replenish stock to share.
              </span>
            </div>
          )}

          {/* Caption Composer */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-300">
                Ad Caption / Facebook Text
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyCaption}
                  className="text-[11px] text-slate-400 hover:text-slate-100 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  {copiedCaption ? (
                    <Check className="w-3 h-3 text-emerald-600" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  {copiedCaption ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (selectedProduct) {
                      setCaption(
                        `🔥 MEGA PROMOTION: ${selectedProduct.name} 🔥\n\nOnly ${selectedTenant.currency} ${selectedProduct.price.toLocaleString()}!\n🚚 Islandwide Delivery to your doorstep (${selectedTenant.currency} ${selectedProduct.courierCharge})\n🛡️ 100% Genuine with Warranty\n\n👇 Click "Send WhatsApp Message" below to order now!`
                      );
                    }
                  }}
                  className="text-[11px] text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" /> Optimize Copy
                </button>
              </div>
            </div>
            <textarea
              rows={6}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-700 rounded-lg focus:outline-none focus:border-blue-500 font-sans"
              placeholder="Write an enticing caption..."
            />
          </div>

          {/* Media Info */}
          {selectedProduct && (
            <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800">
              <span className="text-xs font-semibold text-slate-300 block mb-2">
                Attached Media Assets
              </span>
              <div className="flex items-center gap-3">
                <img
                  src={
                    selectedProduct.images[0] ||
                    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&auto=format&fit=crop&q=80'
                  }
                  alt="Product"
                  className="w-16 h-16 rounded-lg object-cover border border-slate-700"
                />
                <div className="text-xs text-slate-400 space-y-0.5 min-w-0">
                  <div className="font-semibold text-slate-200 truncate">
                    {selectedProduct.name}
                  </div>
                  <div className="text-slate-400 font-mono text-[11px]">
                    Price: {selectedTenant.currency} {selectedProduct.price.toLocaleString()}
                  </div>
                  <div className="text-emerald-400 font-medium text-[11px]">
                    WhatsApp CTA: {selectedTenant.whatsappNumber}
                  </div>
                  {configuredFbUrl && (
                    <div className="text-blue-300 font-medium text-[11px] truncate">
                      Promote via: {formatShortUrl(configuredFbUrl)}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80">
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={!selectedProduct}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 bg-slate-800/90 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              Save as Draft
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {configuredFbUrl && !isOutOfStock && (
                <a
                  href={configuredFbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    try {
                      if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(caption).catch(() => {});
                      }
                    } catch {
                      // ignore clipboard restriction
                    }
                    showToast('Caption copied! Opening your linked Facebook account to promote.');
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2.5 bg-blue-500/12 hover:bg-blue-500/25 text-blue-300 border border-blue-500/30 rounded-xl text-xs font-bold transition-all"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Copy & Open FB
                </a>
              )}

              <button
                type="button"
                onClick={handlePublish}
                disabled={!selectedProduct || (isOutOfStock && !editingPostId)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs ${
                  !selectedProduct || (isOutOfStock && !editingPostId)
                    ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-500 text-white cursor-pointer'
                }`}
              >
                {editingPostId ? <Save className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                {editingPostId
                  ? 'Update Campaign'
                  : isOutOfStock
                  ? 'Blocked (Stock 0)'
                  : 'Publish to Facebook Page'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Live Facebook Post Mockup */}
        <div className="lg:col-span-6 bg-slate-800/90 p-4 sm:p-6 rounded-2xl border border-slate-800 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Facebook News Feed Preview
            </span>
            <div className="flex items-center gap-1 bg-[#111827] p-1 rounded-lg border border-slate-800">
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                className={`p-1 rounded cursor-pointer ${
                  previewDevice === 'mobile'
                    ? 'bg-blue-500/12 text-blue-400'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
                title="Mobile View"
              >
                <Smartphone className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`p-1 rounded cursor-pointer ${
                  previewDevice === 'desktop'
                    ? 'bg-blue-500/12 text-blue-400'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
                title="Desktop View"
              >
                <Monitor className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Realistic Facebook Card */}
          <div
            className={`bg-[#111827] rounded-xl shadow-md border border-slate-800 overflow-hidden transition-all ${
              previewDevice === 'mobile' ? 'max-w-md w-full' : 'w-full'
            }`}
          >
            {/* Post Header */}
            <div className="p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                {selectedTenant.logoUrl ? (
                  <img
                    src={selectedTenant.logoUrl}
                    alt={selectedTenant.name}
                    className="w-10 h-10 rounded-full object-cover border border-slate-800 shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-blue-600 border border-slate-800 shrink-0 flex items-center justify-center text-white font-black text-sm">
                    {selectedTenant.name.charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    {configuredFbUrl ? (
                      <a
                        href={configuredFbUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-sm text-slate-100 hover:text-blue-300 hover:underline leading-tight truncate"
                      >
                        {selectedTenant.metaPageName}
                      </a>
                    ) : (
                      <span className="font-bold text-sm text-slate-100 leading-tight truncate">
                        {selectedTenant.metaPageName}
                      </span>
                    )}
                    <span className="w-3.5 h-3.5 bg-blue-500 rounded-full text-white flex items-center justify-center text-[9px] font-bold shrink-0">
                      ✓
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <span>Sponsored</span>
                    <span>·</span>
                    <Globe className="w-3 h-3 text-slate-400" />
                  </div>
                </div>
              </div>

              <MoreHorizontal className="w-5 h-5 text-slate-400 shrink-0" />
            </div>

            {/* Post Caption */}
            <div className="px-3.5 pb-3 text-xs text-slate-200 whitespace-pre-line leading-relaxed">
              {caption}
            </div>

            {/* Product Image */}
            <div className="relative aspect-4/3 bg-slate-800/90 overflow-hidden">
              <img
                src={
                  selectedProduct?.images[0] ||
                  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900&auto=format&fit=crop&q=80'
                }
                alt={selectedProduct?.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Facebook Action Card Strip (WhatsApp CTA) */}
            <div className="p-3 bg-slate-900/80 border-t border-slate-800 flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  WHATSAPP.COM
                </div>
                <div className="font-bold text-xs text-slate-100 truncate">
                  {selectedProduct?.name}
                </div>
                <div className="text-[11px] font-mono text-emerald-400 font-bold">
                  {selectedTenant.currency} {selectedProduct?.price.toLocaleString()}{' '}
                  <span className="text-slate-400 font-normal font-sans">
                    + {selectedTenant.currency} {selectedProduct?.courierCharge} courier
                  </span>
                </div>
              </div>

              {/* High-Impact WhatsApp Button */}
              <button
                type="button"
                onClick={handleTestAdClick}
                className="flex items-center gap-1.5 bg-[#25D366] hover:bg-[#20ba59] text-white px-3.5 py-2 rounded-lg font-bold text-xs shadow-sm transition-all shrink-0 cursor-pointer"
                title="Simulates customer clicking WhatsApp CTA"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Send WhatsApp</span>
              </button>
            </div>

            {/* Engagement Metrics */}
            <div className="px-4 py-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">
                  👍
                </span>
                <span className="w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center text-[10px]">
                  ❤️
                </span>
                <span className="text-[11px] text-slate-400 font-mono">1.4K</span>
              </div>
              <div className="flex items-center gap-3 text-[11px]">
                <span>284 Comments</span>
                <span>95 Shares</span>
              </div>
            </div>

            {/* Interactive Bottom Bar */}
            <div className="px-2 py-1.5 border-t border-slate-800 grid grid-cols-3 text-center text-xs font-semibold text-slate-400">
              <button type="button" className="py-1.5 hover:bg-slate-800/60 rounded flex items-center justify-center gap-1.5">
                <ThumbsUp className="w-4 h-4" /> Like
              </button>
              <button type="button" className="py-1.5 hover:bg-slate-800/60 rounded flex items-center justify-center gap-1.5">
                <MessageSquare className="w-4 h-4" /> Comment
              </button>
              <button type="button" className="py-1.5 hover:bg-slate-800/60 rounded flex items-center justify-center gap-1.5">
                <Share className="w-4 h-4" /> Share
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Active Facebook Promotions Table */}
      <div className="bg-[#111827] rounded-2xl border border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-800">
          <h3 className="font-bold text-base text-slate-100">
            Active Facebook Campaigns & WhatsApp Lead Generation
          </h3>
          <p className="text-xs text-slate-400">
            Campaigns linked to your configured Facebook account with customer order flow testing
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Post & Product</th>
                <th className="py-3 px-4">Facebook Account Link</th>
                <th className="py-3 px-4">Status / Date</th>
                <th className="py-3 px-4">FB Reach</th>
                <th className="py-3 px-4">WhatsApp Inquiries</th>
                <th className="py-3 px-4">Orders</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-300">
              {tenantPosts.map((post) => {
                const postFbUrl = normalizeFacebookUrl(post.facebookAccountUrl || selectedTenant.metaPageUrl);
                return (
                  <tr key={post.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-100 max-w-[220px] truncate">
                      {post.productName}
                    </td>
                    <td className="py-3 px-4 max-w-[200px]">
                      {postFbUrl ? (
                        <a
                          href={postFbUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:underline inline-flex items-center gap-1 font-mono text-[11px] truncate max-w-full"
                          title={postFbUrl}
                        >
                          <span className="truncate">{formatShortUrl(postFbUrl)}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-slate-400 text-[11px]">Not linked</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      {post.status === 'draft' ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-800/90 text-slate-400 text-[10px] font-semibold">
                          Draft
                        </span>
                      ) : (
                        <span>
                          {post.publishedAt
                            ? new Date(post.publishedAt).toLocaleDateString()
                            : 'Published'}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-200">
                      {post.metrics.reach.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-600">
                      {post.metrics.whatsappClicks.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-blue-300">
                      {post.metrics.ordersCount} Orders
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const prod = tenantProducts.find((p) => p.id === post.productId);
                            if (prod) {
                              setTargetProductForCustomer(prod);
                              setCustomerModalOpen(true);
                            } else {
                              handleTestAdClick();
                            }
                          }}
                          className="text-xs text-emerald-400 hover:text-emerald-200 font-semibold bg-emerald-500/12 hover:bg-emerald-500/25 px-2.5 py-1 rounded-lg cursor-pointer"
                        >
                          Test Flow
                        </button>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => handleStartEditPost(post)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-300 bg-slate-800/90 hover:bg-slate-700 px-2.5 py-1 rounded-lg cursor-pointer"
                            title="Edit campaign"
                          >
                            <Edit2 className="w-3 h-3" />
                            Edit
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setPostToDelete(post)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-300 bg-rose-500/12 hover:bg-rose-500/25 border border-rose-500/30 px-2.5 py-1 rounded-lg cursor-pointer"
                            title="Delete campaign"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {tenantPosts.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400 text-xs">
                    No Facebook campaigns yet for {selectedTenant.name}. Select a product above to create your first promotion.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDeleteModal
        isOpen={Boolean(postToDelete)}
        title="Delete Facebook Campaign"
        itemName={postToDelete?.productName || ''}
        description="This removes the campaign record from your promotions list. The product itself will remain in your inventory."
        confirmLabel="Delete Campaign"
        onCancel={() => setPostToDelete(null)}
        onConfirm={() => {
          if (postToDelete) {
            if (editingPostId === postToDelete.id) {
              setEditingPostId(null);
            }
            deleteFacebookPost(postToDelete.id);
            setPostToDelete(null);
          }
        }}
      />
    </div>
  );
};
