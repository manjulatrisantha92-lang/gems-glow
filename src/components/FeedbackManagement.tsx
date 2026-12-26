import React, { useState } from 'react';
import { useCommerce } from '../context/CommerceContext';
import { CustomerFeedback, FeedbackCategory, FeedbackStatus } from '../types';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import {
  MessageSquareHeart,
  Star,
  Search,
  CheckCircle2,
  Clock,
  Reply,
  Trash2,
  Plus,
  Phone,
  Package,
  ShoppingBag,
  Edit2,
  X,
  Save
} from 'lucide-react';

const CATEGORY_LABELS: Record<FeedbackCategory, string> = {
  product_quality: 'Product Quality',
  delivery: 'Delivery & Courier',
  customer_service: 'Customer Service',
  pricing: 'Pricing & Value',
  other: 'Other'
};

const STATUS_STYLES: Record<FeedbackStatus, { label: string; className: string }> = {
  new: { label: 'New', className: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  reviewed: { label: 'Reviewed', className: 'bg-blue-500/12 text-blue-300 border-blue-500/30' },
  resolved: { label: 'Resolved', className: 'bg-emerald-500/12 text-emerald-400 border-emerald-500/30' }
};

export const FeedbackManagement: React.FC = () => {
  const {
    feedbacks,
    selectedTenant,
    updateFeedbackStatus,
    replyToFeedback,
    deleteFeedback,
    openFeedbackModal,
    currentRole
  } = useCommerce();

  const canReplyOrUpdate = currentRole !== 'staff';
  const canDelete = currentRole === 'business_owner' || currentRole === 'super_admin';

  const [searchTerm, setSearchTerm] = useState('');
  const [ratingFilter, setRatingFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | FeedbackStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | FeedbackCategory>('all');

  // Inline reply state
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  // Delete confirmation state
  const [feedbackToDelete, setFeedbackToDelete] = useState<CustomerFeedback | null>(null);

  const tenantFeedbacks = feedbacks.filter((f) => f.tenantId === selectedTenant.id);

  const totalCount = tenantFeedbacks.length;
  const averageRating =
    totalCount > 0
      ? tenantFeedbacks.reduce((acc, item) => acc + item.rating, 0) / totalCount
      : 0;
  const newCount = tenantFeedbacks.filter((f) => f.status === 'new').length;
  const resolvedCount = tenantFeedbacks.filter((f) => f.status === 'resolved').length;

  const filteredFeedbacks = tenantFeedbacks.filter((item) => {
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !q ||
      item.customerName.toLowerCase().includes(q) ||
      item.message.toLowerCase().includes(q) ||
      (item.orderNumber || '').toLowerCase().includes(q) ||
      (item.productName || '').toLowerCase().includes(q);
    const matchesRating = ratingFilter === 'all' || item.rating === Number(ratingFilter);
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    return matchesSearch && matchesRating && matchesStatus && matchesCategory;
  });

  const handleOpenReply = (item: CustomerFeedback) => {
    setReplyingId(item.id);
    setReplyText(item.ownerReply || '');
  };

  const handleSaveReply = (feedbackId: string) => {
    if (!replyText.trim()) return;
    replyToFeedback(feedbackId, replyText.trim());
    setReplyingId(null);
    setReplyText('');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111827] p-5 rounded-2xl border border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight">
              Customer Feedback
            </h1>
            <span className="text-xs bg-slate-800/90 text-slate-300 font-mono font-bold px-2 py-0.5 rounded-md">
              {totalCount} Reviews
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Collect ratings, delivery comments, and suggestions from customers of {selectedTenant.name}
          </p>
        </div>

        <button
          type="button"
          onClick={() => openFeedbackModal()}
          className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Open Feedback Form</span>
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-[#111827] p-4 rounded-2xl border border-slate-800 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Total Feedback
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-100 font-mono">{totalCount}</span>
            <span className="text-xs text-slate-400">submissions</span>
          </div>
        </div>

        <div className="bg-[#111827] p-4 rounded-2xl border border-slate-800 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Average Rating
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <span className="text-2xl font-black text-slate-100 font-mono">
              {totalCount > 0 ? averageRating.toFixed(1) : '—'}
            </span>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-3.5 h-3.5 ${
                    s <= Math.round(averageRating)
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-slate-600 fill-slate-800'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="bg-[#111827] p-4 rounded-2xl border border-slate-800 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Needs Review
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-black text-amber-600 font-mono">{newCount}</span>
            <span className="text-xs text-slate-400">new</span>
          </div>
        </div>

        <div className="bg-[#111827] p-4 rounded-2xl border border-slate-800 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Resolved
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-600 font-mono">{resolvedCount}</span>
            <span className="text-xs text-slate-400">closed</span>
          </div>
        </div>
      </div>

      {/* Rating Breakdown */}
      {totalCount > 0 && (
        <div className="bg-[#111827] p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xs grid grid-cols-1 md:grid-cols-5 gap-3">
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = tenantFeedbacks.filter((f) => f.rating === stars).length;
            const pct = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
            return (
              <button
                key={stars}
                type="button"
                onClick={() =>
                  setRatingFilter((prev) => (prev === String(stars) ? 'all' : String(stars)))
                }
                className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  ratingFilter === String(stars)
                    ? 'bg-amber-500/12 border-amber-500/40'
                    : 'bg-slate-900/80 border-slate-800 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    {stars} <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  </span>
                  <span className="font-mono text-slate-400">{count}</span>
                </div>
                <div className="mt-1.5 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-[#111827] p-4 rounded-xl border border-slate-800 shadow-xs flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[210px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by customer, order #, product, or comment..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-900/80 border border-slate-800 rounded-lg focus:outline-none focus:border-emerald-500"
          />
        </div>

        <select
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
          className="text-xs bg-slate-900/80 border border-slate-800 rounded-lg px-2.5 py-2 text-slate-300 focus:outline-none focus:border-emerald-500"
        >
          <option value="all">All Ratings</option>
          {[5, 4, 3, 2, 1].map((s) => (
            <option key={s} value={String(s)}>
              {s} Star{s === 1 ? '' : 's'}
            </option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'all' | FeedbackCategory)}
          className="text-xs bg-slate-900/80 border border-slate-800 rounded-lg px-2.5 py-2 text-slate-300 focus:outline-none focus:border-emerald-500"
        >
          <option value="all">All Topics</option>
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | FeedbackStatus)}
          className="text-xs bg-slate-900/80 border border-slate-800 rounded-lg px-2.5 py-2 text-slate-300 focus:outline-none focus:border-emerald-500"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="reviewed">Reviewed</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {/* Feedback Cards */}
      <div className="space-y-3">
        {filteredFeedbacks.map((item) => {
          const statusStyle = STATUS_STYLES[item.status];
          const isReplying = replyingId === item.id;

          return (
            <div
              key={item.id}
              className="bg-[#111827] rounded-2xl border border-slate-800 shadow-xs p-4 sm:p-5 space-y-3"
            >
              {/* Top Row */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-slate-100">
                      {item.customerName}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= item.rating
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-600 fill-slate-800'
                          }`}
                        />
                      ))}
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusStyle.className}`}
                    >
                      {statusStyle.label}
                    </span>
                    <span className="text-[10px] font-semibold bg-slate-800/90 text-slate-400 px-2 py-0.5 rounded-full">
                      {CATEGORY_LABELS[item.category]}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                    {item.customerPhone && (
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Phone className="w-3 h-3" />
                        {item.customerPhone}
                      </span>
                    )}
                    {item.orderNumber && (
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-slate-300">
                        <ShoppingBag className="w-3 h-3 text-emerald-600" />
                        Order {item.orderNumber}
                      </span>
                    )}
                    {item.productName && (
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Package className="w-3 h-3 text-blue-400" />
                        {item.productName}
                      </span>
                    )}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {canReplyOrUpdate && item.status !== 'resolved' && (
                    <button
                      type="button"
                      onClick={() => updateFeedbackStatus(item.id, 'resolved')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-400 bg-emerald-500/12 hover:bg-emerald-500/25 border border-emerald-500/30 rounded-lg cursor-pointer"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      Resolve
                    </button>
                  )}
                  {canReplyOrUpdate && item.status === 'resolved' && (
                    <button
                      type="button"
                      onClick={() => updateFeedbackStatus(item.id, 'reviewed')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 bg-slate-800/90 hover:bg-slate-700 rounded-lg cursor-pointer"
                    >
                      Reopen
                    </button>
                  )}
                  {canReplyOrUpdate && (
                    <button
                      type="button"
                      onClick={() => handleOpenReply(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 bg-slate-800/90 hover:bg-slate-700 rounded-lg cursor-pointer"
                    >
                      {item.ownerReply ? (
                        <>
                          <Edit2 className="w-3 h-3" />
                          Edit Reply
                        </>
                      ) : (
                        <>
                          <Reply className="w-3 h-3" />
                          Reply
                        </>
                      )}
                    </button>
                  )}
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => setFeedbackToDelete(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-rose-300 bg-rose-500/12 hover:bg-rose-500/25 border border-rose-500/30 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      Delete
                    </button>
                  )}
                </div>
              </div>

              {/* Message Body */}
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-900/80 border border-slate-800/80 rounded-xl p-3.5">
                {item.message}
              </p>

              {/* Saved Owner Reply */}
              {item.ownerReply && !isReplying && (
                <div className="bg-emerald-500/12 border border-emerald-500/30 rounded-xl p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-emerald-200">
                      Store Response ({selectedTenant.name})
                    </span>
                    {item.repliedAt && (
                      <span className="text-emerald-400/80">
                        {new Date(item.repliedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <p className="text-emerald-100 leading-relaxed">{item.ownerReply}</p>
                </div>
              )}

              {/* Inline Reply Editor */}
              {isReplying && (
                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 space-y-2">
                  <label className="block text-[11px] font-bold text-slate-300">
                    {item.ownerReply ? 'Edit Store Response' : 'Write a Store Response'}
                  </label>
                  <textarea
                    rows={2}
                    autoFocus
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Thank the customer or explain how their feedback is being handled..."
                    className="w-full px-3 py-2 text-xs bg-[#111827] border border-slate-700 rounded-lg focus:outline-none focus:border-emerald-500"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setReplyingId(null);
                        setReplyText('');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold text-slate-400 bg-[#111827] border border-slate-800 hover:bg-slate-800 rounded-lg cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveReply(item.id)}
                      disabled={!replyText.trim()}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 rounded-lg cursor-pointer"
                    >
                      <Save className="w-3 h-3" />
                      Save Reply
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filteredFeedbacks.length === 0 && (
          <div className="bg-[#111827] rounded-2xl border border-slate-800 p-12 text-center space-y-2">
            <MessageSquareHeart className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-300">No feedback found</p>
            <p className="text-xs text-slate-400">
              {totalCount === 0
                ? 'Click "Open Feedback Form" above to collect your first customer review.'
                : 'Try clearing your search or filter selections.'}
            </p>
          </div>
        )}
      </div>

      {/* Delete Feedback Confirmation */}
      <ConfirmDeleteModal
        isOpen={Boolean(feedbackToDelete)}
        title="Delete Customer Feedback"
        itemName={
          feedbackToDelete
            ? `${feedbackToDelete.customerName}'s ${feedbackToDelete.rating}-star feedback`
            : ''
        }
        description="This permanently removes the customer feedback entry from your store records."
        confirmLabel="Delete Feedback"
        onCancel={() => setFeedbackToDelete(null)}
        onConfirm={() => {
          if (feedbackToDelete) {
            deleteFeedback(feedbackToDelete.id);
            setFeedbackToDelete(null);
          }
        }}
      />
    </div>
  );
};
