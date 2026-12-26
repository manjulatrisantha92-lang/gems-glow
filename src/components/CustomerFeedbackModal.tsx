import React, { useState, useEffect } from 'react';
import { useCommerce } from '../context/CommerceContext';
import { FeedbackCategory } from '../types';
import {
  X,
  Star,
  Send,
  CheckCircle2,
  MessageSquareHeart,
  ExternalLink
} from 'lucide-react';
import { normalizeWhatsAppUrl, normalizeFacebookUrl } from '../utils/links';

export interface FeedbackModalPrefill {
  customerName?: string;
  customerPhone?: string;
  orderNumber?: string;
  productId?: string;
}

interface CustomerFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefill?: FeedbackModalPrefill | null;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent'
};

const CATEGORY_OPTIONS: { value: FeedbackCategory; label: string }[] = [
  { value: 'product_quality', label: 'Product Quality' },
  { value: 'delivery', label: 'Delivery & Courier' },
  { value: 'customer_service', label: 'Customer Service' },
  { value: 'pricing', label: 'Pricing & Value' },
  { value: 'other', label: 'Other' }
];

export const CustomerFeedbackModal: React.FC<CustomerFeedbackModalProps> = ({
  isOpen,
  onClose,
  prefill
}) => {
  const { selectedTenant, products, submitFeedback, showToast } = useCommerce();

  const tenantProducts = products.filter((p) => p.tenantId === selectedTenant.id);

  const [rating, setRating] = useState<number>(5);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [category, setCategory] = useState<FeedbackCategory>('product_quality');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [productId, setProductId] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setRating(5);
    setHoveredRating(0);
    setCategory('product_quality');
    setCustomerName(prefill?.customerName || '');
    setCustomerPhone(prefill?.customerPhone || '');
    setOrderNumber(prefill?.orderNumber || '');
    setProductId(prefill?.productId || '');
    setMessage('');
    setError('');
    setSubmitted(false);
  }, [isOpen, prefill]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const storeWaUrl = normalizeWhatsAppUrl(selectedTenant.whatsappAccountUrl);
  const storeFbUrl = normalizeFacebookUrl(selectedTenant.metaPageUrl);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = customerName.trim();
    const cleanMessage = message.trim();

    if (!cleanName) {
      setError('Please enter your name.');
      return;
    }
    if (rating < 1 || rating > 5) {
      setError('Please select a star rating.');
      return;
    }
    if (cleanMessage.length < 5) {
      setError('Please write a short feedback message (at least 5 characters).');
      return;
    }

    const matchedProduct = tenantProducts.find((p) => p.id === productId);

    submitFeedback({
      tenantId: selectedTenant.id,
      customerName: cleanName,
      customerPhone: customerPhone.trim() || undefined,
      orderNumber: orderNumber.trim() || undefined,
      productId: matchedProduct?.id || undefined,
      productName: matchedProduct?.name || undefined,
      rating,
      category,
      message: cleanMessage
    });

    setError('');
    setSubmitted(true);
    showToast('Thank you! Your feedback has been submitted.');
  };

  const displayRating = hoveredRating || rating;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#111827] rounded-3xl w-full max-w-lg shadow-2xl border border-slate-800 overflow-hidden my-4 flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shrink-0">
              <MessageSquareHeart className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-sm truncate">Customer Feedback</h2>
              <p className="text-[11px] text-slate-400 truncate">
                Share your experience with {selectedTenant.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close feedback form"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 sm:p-6">
          {submitted ? (
            <div className="py-6 text-center space-y-5">
              <div className="w-16 h-16 bg-emerald-500/20 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-lg font-black text-slate-100">
                  Thank You for Your Feedback!
                </h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                  We appreciate your {rating}-star rating and comments. Our team at{' '}
                  <span className="font-semibold text-slate-300">{selectedTenant.name}</span>{' '}
                  will review your feedback shortly.
                </p>
              </div>

              <div className="flex items-center justify-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-6 h-6 ${
                      star <= rating
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-600 fill-slate-800'
                    }`}
                  />
                ))}
              </div>

              {(storeWaUrl || storeFbUrl) && (
                <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
                  {storeWaUrl && (
                    <a
                      href={storeWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:underline"
                    >
                      Contact on WhatsApp <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {storeFbUrl && (
                    <a
                      href={storeFbUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:underline"
                    >
                      Visit Facebook Page <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}

              <div className="flex items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage('');
                    setOrderNumber('');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-slate-300 bg-slate-800/90 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
                >
                  Submit Another
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Star Rating */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 text-center space-y-2">
                <label className="block text-xs font-bold text-slate-200">
                  How would you rate your experience? *
                </label>
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      className="p-1 rounded-lg transition-transform hover:scale-110 cursor-pointer focus:outline-none"
                      aria-label={`Rate ${star} star${star === 1 ? '' : 's'}`}
                    >
                      <Star
                        className={`w-8 h-8 transition-colors ${
                          star <= displayRating
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-600 fill-slate-800'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <div className="text-xs font-bold text-amber-400">
                  {displayRating}/5 — {RATING_LABELS[displayRating]}
                </div>
              </div>

              {/* Feedback Category */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Feedback Topic
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORY_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setCategory(opt.value)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                        category === opt.value
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-[#111827] text-slate-400 border-slate-800 hover:bg-slate-800/60'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Kasun Perera"
                    className="w-full px-3 py-2 text-xs border border-slate-700 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    WhatsApp / Phone <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+94 77 123 4567"
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-700 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Optional Product & Order */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Product <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <select
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-700 rounded-xl bg-[#111827] focus:outline-none focus:border-emerald-500"
                  >
                    <option value="">General Store Feedback</option>
                    {tenantProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Order Number <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder="e.g. #10025"
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-700 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Feedback Message */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Your Feedback *
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Tell us about product quality, delivery speed, packaging, or how we can improve..."
                  className="w-full px-3 py-2 text-xs border border-slate-700 rounded-xl focus:outline-none focus:border-emerald-500 leading-relaxed"
                />
              </div>

              {error && (
                <p className="text-xs text-rose-400 font-semibold">{error}</p>
              )}

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 bg-slate-800/90 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-colors inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Submit Feedback
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
