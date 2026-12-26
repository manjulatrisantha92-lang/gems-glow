import React from 'react';
import { useCommerce } from '../context/CommerceContext';
import {
  TrendingUp,
  Package,
  ShoppingCart,
  Receipt,
  Truck,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Eye,
  MessageCircle,
  ExternalLink,
  MapPin,
  Plus
} from 'lucide-react';
import { OrderStatus } from '../types';

export const DashboardView: React.FC<{
  onOpenAddProduct: () => void;
  onOpenOrder: (orderId: string) => void;
}> = ({ onOpenAddProduct, onOpenOrder }) => {
  const {
    orders,
    products,
    selectedTenant,
    setActiveTab,
    setCustomerModalOpen,
    setReceiptModalOrder
  } = useCommerce();

  // Filter orders by tenant
  const tenantOrders = orders.filter((o) => o.tenantId === selectedTenant.id);

  // Metrics
  const totalRevenue = tenantOrders
    .filter((o) => ['PAYMENT_VERIFIED', 'PROCESSING', 'READY_FOR_COURIER', 'SHIPPED', 'DELIVERED'].includes(o.orderStatus))
    .reduce((sum, o) => sum + o.grandTotal, 0);

  const newOrders = tenantOrders.filter((o) => o.orderStatus === 'NEW').length;
  const pendingPayment = tenantOrders.filter((o) => ['PAYMENT_PENDING', 'CUSTOMER_DETAILS_RECEIVED'].includes(o.orderStatus)).length;
  const pendingSlipVerification = tenantOrders.filter((o) => o.orderStatus === 'PAYMENT_RECEIVED' || o.paymentStatus === 'RECEIPT_UPLOADED').length;
  const processing = tenantOrders.filter((o) => ['PROCESSING', 'READY_FOR_COURIER'].includes(o.orderStatus)).length;
  const delivered = tenantOrders.filter((o) => o.orderStatus === 'DELIVERED').length;

  const statusColors: Record<OrderStatus, string> = {
    NEW: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    CUSTOMER_DETAILS_RECEIVED: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    PAYMENT_PENDING: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    PAYMENT_RECEIVED: 'bg-amber-500/20 text-amber-200 border-amber-500/40 font-semibold',
    PAYMENT_VERIFIED: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    PROCESSING: 'bg-slate-800 text-slate-300 border-slate-700',
    READY_FOR_COURIER: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    SHIPPED: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    DELIVERED: 'bg-emerald-500/20 text-emerald-200 border-emerald-500/40 font-semibold',
    CANCELLED: 'bg-slate-800 text-slate-400 border-slate-700',
    RETURNED: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    PAYMENT_REJECTED: 'bg-rose-500/20 text-rose-200 border-rose-500/40'
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#111827] p-5 rounded-2xl border border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight">
            {selectedTenant.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Facebook-to-WhatsApp order fulfillment overview · {selectedTenant.currency}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenAddProduct}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4 text-slate-400" />
            Add Product
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('facebook')}
            className="flex items-center gap-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <ArrowUpRight className="w-4 h-4" />
            FB Promotion
          </button>
          <button
            type="button"
            onClick={() => setCustomerModalOpen(true)}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-lg transition-colors whitespace-nowrap shadow-xs cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            Simulate Customer Order
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {/* Total Sales */}
        <div className="col-span-2 sm:col-span-1 lg:col-span-1 bg-[#111827] p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Verified Revenue</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold text-slate-100 tracking-tight font-mono">
            {selectedTenant.currency} {totalRevenue.toLocaleString()}
          </div>
          <p className="text-[11px] text-emerald-400 font-medium mt-1">
            Bank-verified orders
          </p>
        </div>

        {/* New Orders */}
        <div className="bg-[#111827] p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>New Leads</span>
            <ShoppingCart className="w-4 h-4 text-slate-500" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold text-slate-100 tracking-tight font-mono">
            {newOrders}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Pending customer details</p>
        </div>

        {/* Pending Slips */}
        <div className="bg-[#111827] p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Verify Receipts</span>
            <Receipt className={`w-4 h-4 ${pendingSlipVerification > 0 ? 'text-amber-400' : 'text-slate-500'}`} />
          </div>
          <div className={`mt-2 text-xl sm:text-2xl font-bold tracking-tight font-mono ${pendingSlipVerification > 0 ? 'text-amber-400' : 'text-slate-100'}`}>
            {pendingSlipVerification}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {pendingSlipVerification > 0 ? 'Awaiting approval' : 'All slips verified'}
          </p>
        </div>

        {/* Processing / Ready */}
        <div className="bg-[#111827] p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Ready for Courier</span>
            <Package className="w-4 h-4 text-slate-500" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold text-slate-100 tracking-tight font-mono">
            {processing}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Packing & dispatch queue</p>
        </div>

        {/* Delivered */}
        <div className="bg-[#111827] p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Delivered</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold text-slate-100 tracking-tight font-mono">
            {delivered}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Completed parcels</p>
        </div>
      </div>

      {/* Social Commerce Conversion Funnel */}
      <div className="bg-[#111827] rounded-2xl p-5 sm:p-6 border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="font-bold text-base text-slate-100">
              Facebook to WhatsApp Conversion Funnel
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Customer journey from Facebook promotion reach to verified payment delivery
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('facebook')}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 self-start sm:self-auto cursor-pointer"
          >
            View Facebook Campaigns <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 block font-medium">1. Ad Impressions</span>
            <span className="text-xl sm:text-2xl font-bold text-slate-100 font-mono mt-1 block">
              23,750
            </span>
            <span className="text-[11px] text-slate-400 mt-1 block">Facebook audience reach</span>
          </div>

          <div className="bg-emerald-500/10 p-4 rounded-xl border border-emerald-500/30">
            <div className="text-[11px] text-emerald-300 font-medium flex items-center justify-between gap-2">
              <span>2. WhatsApp Clicks</span>
              <span className="font-mono text-[11px] text-emerald-400">2.2% CTR</span>
            </div>
            <span className="text-xl sm:text-2xl font-bold text-emerald-200 font-mono mt-1 block">
              540
            </span>
            <span className="text-[11px] text-emerald-400/90 mt-1 block">Started conversations</span>
          </div>

          <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 block font-medium">3. Orders Submitted</span>
            <span className="text-xl sm:text-2xl font-bold text-slate-100 font-mono mt-1 block">
              {tenantOrders.length}
            </span>
            <span className="text-[11px] text-slate-400 mt-1 block">Delivery forms completed</span>
          </div>

          <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 block font-medium">4. Verified Payments</span>
            <span className="text-xl sm:text-2xl font-bold text-slate-100 font-mono mt-1 block">
              {tenantOrders.filter((o) => o.paymentStatus === 'VERIFIED').length}
            </span>
            <span className="text-[11px] text-slate-400 mt-1 block">Approved bank slips</span>
          </div>
        </div>
      </div>

      {/* Pending Receipts Alert Box (if any) */}
      {pendingSlipVerification > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-200">
                {pendingSlipVerification} payment receipt{pendingSlipVerification === 1 ? '' : 's'} awaiting verification
              </h4>
              <p className="text-xs text-amber-300/80">
                Review uploaded bank deposit slips to approve orders for packing and courier dispatch.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('payments')}
            className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            Review Receipts
          </button>
        </div>
      )}

      {/* Recent Orders Section */}
      <div className="bg-[#111827] rounded-2xl border border-slate-800 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-slate-100">Recent WhatsApp & Facebook Orders</h3>
            <p className="text-xs text-slate-400">
              Live incoming customer orders with Google Location and payment slips
            </p>
          </div>
          <button
            onClick={() => setActiveTab('orders')}
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer"
          >
            View All ({tenantOrders.length}) Orders <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/90 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Order #</th>
                <th className="py-3 px-4">Customer & WhatsApp</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Total Amount</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-300">
              {tenantOrders.slice(0, 6).map((order) => (
                <tr key={order.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-100">
                    {order.orderNumber}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-100">{order.customerName}</div>
                    <div className="text-[11px] text-emerald-400 font-mono flex items-center gap-1">
                      <MessageCircle className="w-3 h-3 text-emerald-400" />
                      {order.phone1}
                    </div>
                  </td>
                  <td className="py-3 px-4 max-w-[200px] truncate">
                    <span className="font-medium text-slate-200">
                      {order.items[0]?.productName || 'Product'}
                    </span>
                    {order.items.length > 1 && (
                      <span className="text-[10px] text-slate-500 ml-1">
                        +{order.items.length - 1} more
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-slate-100">
                    {selectedTenant.currency} {order.grandTotal.toLocaleString()}
                    <div className="text-[10px] text-slate-400 font-sans font-normal">
                      Incl. Rs. {order.courierCharge} courier
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {order.googleMapsUrl ? (
                      <a
                        href={order.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 hover:underline"
                        title="Open customer GPS location on Google Maps"
                      >
                        <MapPin className="w-3 h-3 text-rose-400" />
                        {order.city || 'GPS Location'}
                      </a>
                    ) : (
                      <span className="text-slate-500 text-[11px]">No GPS pinned</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                        statusColors[order.orderStatus] || 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {order.orderStatus.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {order.receiptUrl && order.paymentStatus === 'RECEIPT_UPLOADED' && (
                        <button
                          onClick={() => setReceiptModalOrder(order)}
                          className="px-2 py-1 bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/30 font-semibold rounded text-[11px] cursor-pointer"
                        >
                          Verify Slip
                        </button>
                      )}
                      <button
                        onClick={() => onOpenOrder(order.id)}
                        className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded text-[11px] font-medium cursor-pointer"
                      >
                        Manage
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
