import React, { useState, useEffect } from 'react';
import { useCommerce } from '../context/CommerceContext';
import { WhatsAppPromotion } from '../types';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import {
  MessageCircle,
  Sparkles,
  ExternalLink,
  Link2,
  Check,
  Copy,
  AlertCircle,
  Save,
  Send,
  Smartphone,
  CheckCheck,
  FileText,
  Edit2,
  Trash2,
  X
} from 'lucide-react';
import {
  normalizeWhatsAppUrl,
  validateWhatsAppUrl,
  buildWhatsAppUrlFromPhone,
  buildWhatsAppShareUrl,
  isDirectWhatsAppChatUrl,
  formatShortUrl,
  DEFAULT_ITEM_TERMS
} from '../utils/links';

export const WhatsAppPromotionView: React.FC = () => {
  const {
    products,
    selectedTenant,
    updateTenant,
    whatsappPromotions,
    createWhatsAppPromotion,
    updateWhatsAppPromotion,
    deleteWhatsAppPromotion,
    publishWhatsAppPromotion,
    targetProductIdForWaPromo,
    setTargetProductIdForWaPromo,
    setTargetProductForCustomer,
    setCustomerModalOpen,
    currentRole,
    showToast
  } = useCommerce();

  const canEdit = currentRole !== 'staff';
  const canDelete = currentRole === 'business_owner' || currentRole === 'super_admin';

  const tenantProducts = products.filter((p) => p.tenantId === selectedTenant.id);
  const [selectedProductId, setSelectedProductId] = useState<string>(
    targetProductIdForWaPromo || tenantProducts[0]?.id || ''
  );

  const selectedProduct =
    tenantProducts.find((p) => p.id === selectedProductId) || tenantProducts[0];

  const [includeTerms, setIncludeTerms] = useState(true);
  const [includeWaLink, setIncludeWaLink] = useState(true);

  const configuredWaUrl = normalizeWhatsAppUrl(selectedTenant.whatsappAccountUrl);
  const storeWaFromPhone = buildWhatsAppUrlFromPhone(selectedTenant.whatsappNumber);

  const buildPromoMessage = (
    prod = selectedProduct,
    withTerms = includeTerms,
    withLink = includeWaLink,
    waUrl = configuredWaUrl
  ) => {
    if (!prod) {
      return `🔥 Special Offer from ${selectedTenant.name} 🔥\nReply to order now!`;
    }
    const total = prod.price + prod.courierCharge;
    const lines: string[] = [
      `*${prod.name}*`,
      ``,
      `💰 Price: ${selectedTenant.currency} ${prod.price.toLocaleString()}`,
      `🚚 Islandwide Courier: ${selectedTenant.currency} ${prod.courierCharge.toLocaleString()}`,
      `📦 Total: *${selectedTenant.currency} ${total.toLocaleString()}*`
    ];
    if (prod.description?.trim()) {
      lines.push(``, prod.description.trim());
    }
    if (withTerms) {
      const termsText = prod.termsAndConditions?.trim() || DEFAULT_ITEM_TERMS;
      const summary = termsText.split('\n').slice(0, 2).join('\n');
      lines.push(``, `📋 *Terms & Conditions:*`, summary);
    }
    if (withLink && waUrl) {
      lines.push(``, `👉 Order on WhatsApp: ${waUrl}`);
    } else {
      lines.push(``, `👉 Reply to this message to place your order!`);
    }
    return lines.join('\n');
  };

  const [message, setMessage] = useState<string>(() =>
    buildPromoMessage(selectedProduct, includeTerms, includeWaLink, configuredWaUrl)
  );

  // WhatsApp Account Link Configuration state
  const [editingWaLink, setEditingWaLink] = useState(false);
  const [waLinkInput, setWaLinkInput] = useState(selectedTenant.whatsappAccountUrl || '');
  const [waLinkError, setWaLinkError] = useState('');
  const [copiedMsg, setCopiedMsg] = useState(false);

  // Edit / Delete promotion state
  const [editingPromoId, setEditingPromoId] = useState<string | null>(null);
  const [promoToDelete, setPromoToDelete] = useState<WhatsAppPromotion | null>(null);

  // Pick up product passed from Products table
  useEffect(() => {
    if (targetProductIdForWaPromo) {
      const prod = tenantProducts.find((p) => p.id === targetProductIdForWaPromo);
      if (prod) {
        setSelectedProductId(prod.id);
        setMessage(buildPromoMessage(prod, includeTerms, includeWaLink, configuredWaUrl));
        setEditingPromoId(null);
      }
      setTargetProductIdForWaPromo(null);
    }
  }, [targetProductIdForWaPromo]);

  // Sync when switching tenants
  useEffect(() => {
    const firstProd = products.find((p) => p.tenantId === selectedTenant.id);
    const nextUrl = normalizeWhatsAppUrl(selectedTenant.whatsappAccountUrl);
    setSelectedProductId(firstProd?.id || '');
    setMessage(buildPromoMessage(firstProd, includeTerms, includeWaLink, nextUrl));
    setWaLinkInput(selectedTenant.whatsappAccountUrl || '');
    setWaLinkError('');
    setEditingWaLink(false);
    setEditingPromoId(null);
    setPromoToDelete(null);
  }, [selectedTenant.id]);

  // Keep input synced if updated from Store Settings
  useEffect(() => {
    if (!editingWaLink) {
      setWaLinkInput(selectedTenant.whatsappAccountUrl || '');
    }
  }, [selectedTenant.whatsappAccountUrl, editingWaLink]);

  const handleProductSelect = (prodId: string) => {
    setSelectedProductId(prodId);
    const prod = tenantProducts.find((p) => p.id === prodId);
    if (prod) {
      setMessage(buildPromoMessage(prod, includeTerms, includeWaLink, configuredWaUrl));
    }
  };

  const handleSaveWaLink = () => {
    const check = validateWhatsAppUrl(waLinkInput);
    if (!check.valid) {
      setWaLinkError(check.error || 'Please enter a valid WhatsApp URL.');
      showToast(check.error || 'Please enter a valid WhatsApp link.', 'warning');
      return;
    }

    setWaLinkError('');
    updateTenant({
      ...selectedTenant,
      whatsappAccountUrl: check.normalized
    });
    setWaLinkInput(check.normalized);
    setEditingWaLink(false);
    setMessage(buildPromoMessage(selectedProduct, includeTerms, includeWaLink, check.normalized));
    if (check.normalized) {
      showToast('WhatsApp account link saved for promotions!');
    } else {
      showToast('WhatsApp account link cleared.', 'info');
    }
  };

  const handleUseStorePhone = () => {
    if (!storeWaFromPhone) {
      showToast('No valid phone number found in Store Settings.', 'warning');
      return;
    }
    setWaLinkInput(storeWaFromPhone);
    setWaLinkError('');
  };

  const copyTextSafely = (text: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
    } catch {
      // Clipboard may be restricted in sandboxed iframe
    }
  };

  const handleCopyMessage = (text = message) => {
    copyTextSafely(text);
    setCopiedMsg(true);
    showToast('WhatsApp promotion message copied!');
    setTimeout(() => setCopiedMsg(false), 2000);
  };

  const isOutOfStock = selectedProduct ? Number(selectedProduct.stock) <= 0 : false;
  const shareUrl = buildWhatsAppShareUrl(configuredWaUrl, message);
  const directPrefill = isDirectWhatsAppChatUrl(configuredWaUrl);

  const handleStartEditPromo = (promo: WhatsAppPromotion) => {
    setEditingPromoId(promo.id);
    setSelectedProductId(promo.productId);
    setMessage(promo.message);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEditPromo = () => {
    setEditingPromoId(null);
    setMessage(buildPromoMessage(selectedProduct, includeTerms, includeWaLink, configuredWaUrl));
  };

  const handleSaveDraft = () => {
    if (!selectedProduct) return;
    if (editingPromoId) {
      const existing = whatsappPromotions.find((p) => p.id === editingPromoId);
      if (existing) {
        updateWhatsAppPromotion({
          ...existing,
          productId: selectedProduct.id,
          productName: selectedProduct.name,
          message,
          whatsappAccountUrl: configuredWaUrl || existing.whatsappAccountUrl,
          mediaUrl: selectedProduct.images[0] || existing.mediaUrl
        });
        setEditingPromoId(null);
        return;
      }
    }
    createWhatsAppPromotion({
      tenantId: selectedTenant.id,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      message,
      whatsappAccountUrl: configuredWaUrl || undefined,
      mediaUrl: selectedProduct.images[0] || undefined,
      status: 'draft'
    });
    showToast(`Saved "${selectedProduct.name}" WhatsApp promotion as draft.`, 'info');
  };

  const handlePublish = () => {
    if (!selectedProduct) return;
    if (editingPromoId) {
      const existing = whatsappPromotions.find((p) => p.id === editingPromoId);
      if (existing) {
        if (isOutOfStock && existing.status !== 'sent') {
          showToast(
            `⛔ WhatsApp Promo Blocked: "${selectedProduct.name}" has 0 stock! Replenish stock to promote.`,
            'warning'
          );
          return;
        }
        updateWhatsAppPromotion({
          ...existing,
          productId: selectedProduct.id,
          productName: selectedProduct.name,
          message,
          whatsappAccountUrl: configuredWaUrl || existing.whatsappAccountUrl,
          mediaUrl: selectedProduct.images[0] || existing.mediaUrl,
          status: existing.status === 'draft' && isOutOfStock ? 'draft' : 'sent'
        });
        setEditingPromoId(null);
        return;
      }
    }
    publishWhatsAppPromotion(selectedProduct.id, message);
  };

  const handleTestOrderFlow = (prod = selectedProduct) => {
    if (!prod) return;
    setTargetProductForCustomer(prod);
    setCustomerModalOpen(true);
  };

  const tenantPromos = whatsappPromotions.filter((p) => p.tenantId === selectedTenant.id);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-[#111827] p-5 rounded-2xl border border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight">
              WhatsApp Promotions & Broadcast Links
            </h1>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                configuredWaUrl
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
              }`}
            >
              {configuredWaUrl ? 'Account Linked' : 'Setup Needed'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Link your WhatsApp business chat, group, or channel to promote products directly to customers
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {configuredWaUrl && (
            <a
              href={configuredWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 bg-emerald-500/12 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-xl transition-all"
            >
              <ExternalLink className="w-4 h-4" />
              Open WhatsApp
            </a>
          )}
          <button
            type="button"
            onClick={() => handleTestOrderFlow(selectedProduct)}
            disabled={!selectedProduct}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-700 disabled:text-slate-400 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow-xs cursor-pointer"
          >
            <Smartphone className="w-4 h-4 text-emerald-400" />
            Test Customer Order
          </button>
        </div>
      </div>

      {/* WhatsApp Account Link Configuration Panel */}
      <div
        className={`rounded-2xl border p-4 sm:p-5 shadow-xs space-y-3 ${
          configuredWaUrl
            ? 'bg-emerald-500/10 border-emerald-500/30'
            : 'bg-amber-500/12 border-amber-500/40'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                configuredWaUrl ? 'bg-[#25D366] text-white' : 'bg-amber-500 text-white'
              }`}
            >
              <Link2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-100 flex flex-wrap items-center gap-2">
                <span>Linked WhatsApp Account / Channel for Promotions</span>
                {configuredWaUrl && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full">
                    <Check className="w-3 h-3" /> Configured
                  </span>
                )}
              </div>
              {configuredWaUrl ? (
                <div className="flex flex-wrap items-center gap-2 mt-0.5">
                  <a
                    href={configuredWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono text-emerald-300 hover:underline inline-flex items-center gap-1 break-all"
                  >
                    <span>{configuredWaUrl}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                  <span className="text-[10px] text-slate-400">
                    ({directPrefill ? 'Supports pre-filled message' : 'Group / Channel — copies message for pasting'})
                  </span>
                </div>
              ) : (
                <p className="text-xs text-amber-200 mt-0.5">
                  Add your WhatsApp Business link (wa.me), group invite (chat.whatsapp.com), or channel link below to promote items directly.
                </p>
              )}
            </div>
          </div>

          {!editingWaLink && (
            <button
              type="button"
              onClick={() => {
                setWaLinkInput(selectedTenant.whatsappAccountUrl || '');
                setWaLinkError('');
                setEditingWaLink(true);
              }}
              className="px-3.5 py-2 bg-[#111827] hover:bg-slate-800/60 border border-slate-700 text-slate-200 rounded-xl text-xs font-bold shrink-0 cursor-pointer shadow-2xs"
            >
              {configuredWaUrl ? 'Change Link' : '+ Add WhatsApp Link'}
            </button>
          )}
        </div>

        {(editingWaLink || !configuredWaUrl) && (
          <div className="pt-2 border-t border-slate-800/70 space-y-2">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="text"
                placeholder="https://wa.me/94771234567 or https://chat.whatsapp.com/..."
                value={waLinkInput}
                onChange={(e) => {
                  setWaLinkInput(e.target.value);
                  if (waLinkError) setWaLinkError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSaveWaLink();
                  }
                }}
                className={`flex-1 px-3 py-2 text-xs font-mono bg-[#111827] border rounded-xl focus:outline-none ${
                  waLinkError
                    ? 'border-rose-500 ring-2 ring-rose-100'
                    : 'border-slate-700 focus:border-emerald-500'
                }`}
              />
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {storeWaFromPhone && (
                  <button
                    type="button"
                    onClick={handleUseStorePhone}
                    className="px-3 py-2 bg-emerald-500/12 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs font-semibold cursor-pointer"
                    title={`Fill with ${storeWaFromPhone}`}
                  >
                    Use Store Phone
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSaveWaLink}
                  className="flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold cursor-pointer shadow-xs"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Link
                </button>
                {editingWaLink && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingWaLink(false);
                      setWaLinkInput(selectedTenant.whatsappAccountUrl || '');
                      setWaLinkError('');
                    }}
                    className="px-3 py-2 bg-[#111827] hover:bg-slate-800 border border-slate-700 text-slate-400 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>

            {waLinkError ? (
              <p className="text-[11px] text-rose-400 font-semibold flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {waLinkError}
              </p>
            ) : (() => {
              const check = validateWhatsAppUrl(waLinkInput);
              if (check.warning) {
                return <p className="text-[11px] text-amber-300">{check.warning}</p>;
              }
              return (
                <p className="text-[11px] text-slate-400">
                  Supports direct links (wa.me/94771234567), WhatsApp Business API links, groups (chat.whatsapp.com/...), and channels (whatsapp.com/channel/...).
                </p>
              );
            })()}
          </div>
        )}
      </div>

      {/* Main Composer Layout: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Composer */}
        <div className="lg:col-span-7 bg-[#111827] p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
            <h3 className="font-bold text-slate-100 text-sm">
              {editingPromoId ? 'Edit WhatsApp Promotion' : 'WhatsApp Promotion Message'}
            </h3>
            <span className="text-xs text-slate-400 font-mono">
              {selectedTenant.whatsappNumber}
            </span>
          </div>

          {editingPromoId && (
            <div className="bg-emerald-500/12 border border-emerald-500/30 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-emerald-200">
              <div className="flex items-center gap-2 font-semibold min-w-0">
                <Edit2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">Editing existing WhatsApp promotion</span>
              </div>
              <button
                type="button"
                onClick={handleCancelEditPromo}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#111827] hover:bg-emerald-500/25 border border-emerald-500/30 rounded-lg text-[11px] font-bold text-emerald-300 cursor-pointer shrink-0"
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
              className="w-full px-3 py-2 text-xs border border-slate-700 rounded-lg bg-[#111827] focus:outline-none focus:border-emerald-500"
            >
              {tenantProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {selectedTenant.currency} {p.price.toLocaleString()} (
                  {p.stock <= 0 ? 'OUT OF STOCK - Promo Blocked' : `${p.stock} in stock`})
                </option>
              ))}
            </select>
          </div>

          {/* Zero-stock block notice */}
          {isOutOfStock && (
            <div className="bg-rose-500/12 border border-rose-500/30 text-rose-300 p-3 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>
                <strong>Stock is 0:</strong> WhatsApp promotional sharing is automatically blocked for this item. Replenish stock to promote.
              </span>
            </div>
          )}

          {/* Message toggles */}
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none text-slate-300">
              <input
                type="checkbox"
                checked={includeTerms}
                onChange={(e) => {
                  const next = e.target.checked;
                  setIncludeTerms(next);
                  setMessage(buildPromoMessage(selectedProduct, next, includeWaLink, configuredWaUrl));
                }}
                className="w-3.5 h-3.5 rounded border-slate-700 text-emerald-600 focus:ring-emerald-500"
              />
              <span className="inline-flex items-center gap-1 font-medium">
                <FileText className="w-3.5 h-3.5 text-amber-600" />
                Include Terms & Conditions summary
              </span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer select-none text-slate-300">
              <input
                type="checkbox"
                checked={includeWaLink}
                onChange={(e) => {
                  const next = e.target.checked;
                  setIncludeWaLink(next);
                  setMessage(buildPromoMessage(selectedProduct, includeTerms, next, configuredWaUrl));
                }}
                className="w-3.5 h-3.5 rounded border-slate-700 text-emerald-600 focus:ring-emerald-500"
              />
              <span className="inline-flex items-center gap-1 font-medium">
                <Link2 className="w-3.5 h-3.5 text-emerald-600" />
                Include WhatsApp link in message
              </span>
            </label>
          </div>

          {/* Message Composer */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-300">
                Promotion Message Text
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleCopyMessage(message)}
                  className="text-[11px] text-slate-400 hover:text-slate-100 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  {copiedMsg ? (
                    <Check className="w-3 h-3 text-emerald-600" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  {copiedMsg ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMessage(buildPromoMessage(selectedProduct, includeTerms, includeWaLink, configuredWaUrl));
                    showToast('Generated fresh WhatsApp promo message!');
                  }}
                  className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" /> Regenerate Copy
                </button>
              </div>
            </div>
            <textarea
              rows={8}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-700 rounded-lg focus:outline-none focus:border-emerald-500 font-sans leading-relaxed"
              placeholder="Write your WhatsApp promotion message..."
            />
          </div>

          {/* Media Info */}
          {selectedProduct && (
            <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 flex items-center gap-3">
              <img
                src={
                  selectedProduct.images[0] ||
                  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&auto=format&fit=crop&q=80'
                }
                alt={selectedProduct.name}
                className="w-16 h-16 rounded-lg object-cover border border-slate-700 shrink-0"
              />
              <div className="text-xs text-slate-400 space-y-0.5 min-w-0">
                <div className="font-semibold text-slate-200 truncate">
                  {selectedProduct.name}
                </div>
                <div className="text-slate-400 font-mono text-[11px]">
                  Price: {selectedTenant.currency} {selectedProduct.price.toLocaleString()} + Courier: {selectedTenant.currency} {selectedProduct.courierCharge}
                </div>
                {configuredWaUrl && (
                  <div className="text-emerald-400 font-medium text-[11px] truncate">
                    Promote via: {formatShortUrl(configuredWaUrl)}
                  </div>
                )}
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
              {shareUrl && !isOutOfStock && (
                <a
                  href={shareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    copyTextSafely(message);
                    showToast(
                      directPrefill
                        ? 'Opening WhatsApp with your promotion message pre-filled!'
                        : 'Message copied! Opening your WhatsApp group/channel to paste and promote.'
                    );
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2.5 bg-emerald-500/12 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-bold transition-all"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {directPrefill ? 'Open in WhatsApp' : 'Copy & Open WA'}
                </a>
              )}

              <button
                type="button"
                onClick={handlePublish}
                disabled={!selectedProduct || (isOutOfStock && !editingPromoId)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs ${
                  !selectedProduct || (isOutOfStock && !editingPromoId)
                    ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                    : 'bg-[#25D366] hover:bg-[#1ebe5a] text-white cursor-pointer'
                }`}
              >
                {editingPromoId ? <Save className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                {editingPromoId
                  ? 'Update Promotion'
                  : isOutOfStock
                  ? 'Blocked (Stock 0)'
                  : 'Save & Record Promotion'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Live WhatsApp Preview */}
        <div className="lg:col-span-5 bg-slate-800/90 p-4 sm:p-6 rounded-2xl border border-slate-800 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              WhatsApp Promotion Preview
            </span>
            <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/12 border border-emerald-500/30 px-2 py-0.5 rounded">
              Mobile Bubble
            </span>
          </div>

          <div className="w-full max-w-sm rounded-3xl overflow-hidden shadow-xl border border-slate-700 bg-[#0b141a]">
            {/* WhatsApp Header */}
            <div className="bg-[#008069] text-white px-4 py-3 flex items-center gap-2.5">
              {selectedTenant.logoUrl ? (
                <img
                  src={selectedTenant.logoUrl}
                  alt={selectedTenant.name}
                  className="w-9 h-9 rounded-full object-cover border border-white/30 shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-white/20 border border-white/30 shrink-0 flex items-center justify-center font-bold text-sm">
                  {selectedTenant.name.charAt(0)}
                </div>
              )}
              <div className="min-w-0 flex-1">
                {configuredWaUrl ? (
                  <a
                    href={configuredWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-xs text-white hover:underline block truncate"
                  >
                    {selectedTenant.name}
                  </a>
                ) : (
                  <div className="font-bold text-xs text-white truncate">
                    {selectedTenant.name}
                  </div>
                )}
                <div className="text-[10px] text-emerald-100 truncate">
                  {configuredWaUrl ? formatShortUrl(configuredWaUrl) : selectedTenant.whatsappNumber}
                </div>
              </div>
              <MessageCircle className="w-4 h-4 text-emerald-100 shrink-0" />
            </div>

            {/* Chat Body */}
            <div className="p-3.5 space-y-2 min-h-[320px]">
              <div className="bg-[#005c4b] text-slate-100 rounded-2xl rounded-tr-xs shadow-xs overflow-hidden max-w-[95%] ml-auto border border-emerald-500/30">
                {selectedProduct && (
                  <div className="aspect-4/3 bg-slate-700 overflow-hidden">
                    <img
                      src={
                        selectedProduct.images[0] ||
                        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700&auto=format&fit=crop&q=80'
                      }
                      alt={selectedProduct.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-3 text-[11px] text-emerald-50 whitespace-pre-line leading-relaxed break-words">
                  {message}
                  <div className="flex items-center justify-end gap-1 text-[9px] text-slate-400 mt-1.5">
                    <span>Just now</span>
                    <CheckCheck className="w-3 h-3 text-blue-500" />
                  </div>
                </div>
                {shareUrl && (
                  <a
                    href={shareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => copyTextSafely(message)}
                    className="border-t border-emerald-500/30 px-3 py-2 text-center text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/25 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Open WhatsApp Account</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* WhatsApp Promotion History Table */}
      <div className="bg-[#111827] rounded-2xl border border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-800">
          <h3 className="font-bold text-base text-slate-100">
            WhatsApp Promotion Campaigns
          </h3>
          <p className="text-xs text-slate-400">
            Saved drafts and sent promotions linked to your WhatsApp account URL
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">WhatsApp Account Link</th>
                <th className="py-3 px-4">Status / Date</th>
                <th className="py-3 px-4">Message Preview</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-300">
              {tenantPromos.map((promo) => {
                const promoWaUrl = normalizeWhatsAppUrl(
                  promo.whatsappAccountUrl || selectedTenant.whatsappAccountUrl
                );
                const promoShareUrl = buildWhatsAppShareUrl(promoWaUrl, promo.message);
                const linkedProd = tenantProducts.find((p) => p.id === promo.productId);
                return (
                  <tr key={promo.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-100 max-w-[200px] truncate">
                      {promo.productName}
                    </td>
                    <td className="py-3 px-4 max-w-[190px]">
                      {promoWaUrl ? (
                        <a
                          href={promoWaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-emerald-400 hover:underline inline-flex items-center gap-1 font-mono text-[11px] truncate max-w-full"
                          title={promoWaUrl}
                        >
                          <span className="truncate">{formatShortUrl(promoWaUrl)}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-slate-400 text-[11px]">Not linked</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                      {promo.status === 'draft' ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-800/90 text-slate-400 text-[10px] font-semibold">
                          Draft
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-emerald-500/12 text-emerald-400 text-[10px] font-semibold">
                          Sent · {new Date(promo.createdAt).toLocaleDateString()}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 max-w-[260px] truncate text-slate-400">
                      {promo.message.replace(/\n+/g, ' ')}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(promo.message)}
                          className="px-2 py-1 text-[11px] font-semibold text-slate-400 hover:bg-slate-800 rounded cursor-pointer"
                          title="Copy promotion message"
                        >
                          Copy
                        </button>
                        {promoShareUrl && (
                          <a
                            href={promoShareUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => copyTextSafely(promo.message)}
                            className="px-2.5 py-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/12 hover:bg-emerald-500/25 rounded inline-flex items-center gap-1"
                          >
                            Share <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                        {linkedProd && (
                          <button
                            type="button"
                            onClick={() => handleTestOrderFlow(linkedProd)}
                            className="px-2 py-1 text-[11px] font-semibold text-slate-300 bg-slate-800/90 hover:bg-slate-700 rounded cursor-pointer"
                          >
                            Test
                          </button>
                        )}
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => handleStartEditPromo(promo)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-300 bg-slate-800/90 hover:bg-slate-700 rounded cursor-pointer"
                            title="Edit promotion"
                          >
                            <Edit2 className="w-3 h-3" />
                            Edit
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setPromoToDelete(promo)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-rose-300 bg-rose-500/12 hover:bg-rose-500/25 border border-rose-500/30 rounded cursor-pointer"
                            title="Delete promotion"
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

              {tenantPromos.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400 text-xs">
                    No WhatsApp promotions yet for {selectedTenant.name}. Select a product above to create your first promotion.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDeleteModal
        isOpen={Boolean(promoToDelete)}
        title="Delete WhatsApp Promotion"
        itemName={promoToDelete?.productName || ''}
        description="This removes the promotion record from your WhatsApp campaign history. The product itself will remain in your inventory."
        confirmLabel="Delete Promotion"
        onCancel={() => setPromoToDelete(null)}
        onConfirm={() => {
          if (promoToDelete) {
            if (editingPromoId === promoToDelete.id) {
              setEditingPromoId(null);
            }
            deleteWhatsAppPromotion(promoToDelete.id);
            setPromoToDelete(null);
          }
        }}
      />
    </div>
  );
};
