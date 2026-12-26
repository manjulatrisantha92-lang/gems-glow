import React from 'react';
import { useCommerce } from '../context/CommerceContext';
import {
  LayoutDashboard,
  Package,
  Share2,
  ShoppingCart,
  Receipt,
  MessageSquare,
  Settings,
  Shield,
  Truck,
  CheckCircle,
  ExternalLink,
  MessageCircle,
  MessageSquareHeart
} from 'lucide-react';
import { normalizeFacebookUrl, normalizeWhatsAppUrl } from '../utils/links';

export const Sidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    orders,
    products,
    feedbacks,
    currentRole,
    selectedTenant
  } = useCommerce();

  // Counts for badges
  const pendingPaymentsCount = orders.filter(
    (o) => o.paymentStatus === 'RECEIPT_UPLOADED' && o.tenantId === selectedTenant.id
  ).length;

  const newOrdersCount = orders.filter(
    (o) => (o.orderStatus === 'NEW' || o.orderStatus === 'CUSTOMER_DETAILS_RECEIVED') && o.tenantId === selectedTenant.id
  ).length;

  const activeProductsCount = products.filter(
    (p) => p.active && p.tenantId === selectedTenant.id
  ).length;

  const newFeedbackCount = feedbacks.filter(
    (f) => f.status === 'new' && f.tenantId === selectedTenant.id
  ).length;

  interface NavItem {
    id: string;
    label: string;
    icon: any;
    badge?: string | number | null;
    badgeColor?: string;
    staffHidden?: boolean;
  }

  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'products',
      label: 'Products',
      icon: Package,
      badge: activeProductsCount > 0 ? activeProductsCount : null
    },
    {
      id: 'facebook',
      label: 'Facebook Promotion',
      icon: Share2,
      badge: null
    },
    {
      id: 'whatsapp_promo',
      label: 'WhatsApp Promotion',
      icon: MessageCircle,
      badge: null
    },
    {
      id: 'orders',
      label: 'Orders & WhatsApp',
      icon: ShoppingCart,
      badge: newOrdersCount > 0 ? newOrdersCount : null,
      badgeColor: 'bg-emerald-600 text-white'
    },
    {
      id: 'payments',
      label: 'Payment Receipts',
      icon: Receipt,
      badge: pendingPaymentsCount > 0 ? pendingPaymentsCount : null,
      badgeColor: 'bg-amber-500/20 text-amber-300 font-semibold'
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp Bot Desk',
      icon: MessageSquare,
      badge: null
    },
    {
      id: 'feedback',
      label: 'Customer Feedback',
      icon: MessageSquareHeart,
      badge: newFeedbackCount > 0 ? newFeedbackCount : null,
      badgeColor: 'bg-amber-500/20 text-amber-300 font-semibold'
    },
    {
      id: 'settings',
      label: 'Store Settings',
      icon: Settings,
      badge: null,
      staffHidden: currentRole === 'staff'
    }
  ];

  if (currentRole === 'super_admin') {
    navItems.push({
      id: 'superadmin',
      label: 'WCS Super Admin',
      icon: Shield,
      badge: 'Admin'
    });
  }

  return (
    <aside className="w-64 bg-[#0d1424] border-r border-slate-800/90 flex flex-col shrink-0 min-h-[calc(100vh-57px)] select-none">
      {/* Business Mini Info */}
      <div className="p-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          {selectedTenant.logoUrl ? (
            <img
              src={selectedTenant.logoUrl}
              alt={selectedTenant.name}
              className="w-10 h-10 rounded-xl object-cover border border-slate-700 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-emerald-600 shrink-0 flex items-center justify-center text-white font-black text-sm">
              {selectedTenant.name.charAt(0)}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-bold text-slate-100 truncate">
              {selectedTenant.name}
            </h2>
            <div className="text-[11px] text-emerald-400 font-medium">
              WhatsApp Connected
            </div>
          </div>
        </div>

        <div className="mt-3 space-y-1.5 text-[11px] text-slate-300">
          <div className="bg-slate-900/80 rounded-lg px-2.5 py-2 flex items-center justify-between border border-slate-800 gap-2">
            <span className="text-slate-400 shrink-0">FB Page</span>
            {(() => {
              const fbUrl = normalizeFacebookUrl(selectedTenant.metaPageUrl);
              if (fbUrl) {
                return (
                  <a
                    href={fbUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={fbUrl}
                    className="font-semibold text-blue-400 hover:underline truncate max-w-[135px] inline-flex items-center gap-1"
                  >
                    <span className="truncate">{selectedTenant.metaPageName}</span>
                    <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                  </a>
                );
              }
              return (
                <span className="font-medium text-slate-200 truncate max-w-[130px]">
                  {selectedTenant.metaPageName}
                </span>
              );
            })()}
          </div>

          {(() => {
            const waUrl = normalizeWhatsAppUrl(selectedTenant.whatsappAccountUrl);
            if (!waUrl) return null;
            return (
              <div className="bg-slate-900/80 rounded-lg px-2.5 py-2 flex items-center justify-between border border-slate-800 gap-2">
                <span className="text-slate-400 shrink-0">WhatsApp</span>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={waUrl}
                  className="font-semibold text-emerald-400 hover:underline truncate max-w-[135px] inline-flex items-center gap-1"
                >
                  <span className="truncate">Open Account</span>
                  <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                </a>
              </div>
            );
          })()}
        </div>
      </div>

      {/* Nav List */}
      <nav className="p-2.5 space-y-0.5 flex-1">
        {navItems.map((item) => {
          if (item.staffHidden) return null;
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              type="button"
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13px] transition-colors cursor-pointer ${
                isActive
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold'
                  : 'text-slate-400 border border-transparent hover:text-slate-100 hover:bg-slate-800/60 font-medium'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-400' : 'text-slate-500'}`} />
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge !== null && item.badge !== undefined && (
                <span
                  className={`text-[10px] font-semibold font-mono px-1.5 py-0.5 rounded-md shrink-0 ${
                    item.badgeColor || 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Store Defaults Summary Footer */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/30">
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3 text-[11px] text-slate-300 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Default Courier</span>
            <span className="font-semibold text-slate-100 font-mono">
              {selectedTenant.currency} {selectedTenant.defaultCourierCharge}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Settlement Bank</span>
            <span className="font-medium text-emerald-400 truncate max-w-[110px]">
              {selectedTenant.bankDetails.bankName.split(' ')[0]}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};
