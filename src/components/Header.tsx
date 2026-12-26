import React, { useState } from 'react';
import { useCommerce } from '../context/CommerceContext';
import {
  Building2,
  ChevronDown,
  UserCheck,
  Smartphone,
  RotateCcw,
  Sparkles,
  ExternalLink,
  PlusCircle,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { UserRole, Tenant } from '../types';

interface HeaderProps {
  onOpenNewTenant: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenNewTenant }) => {
  const {
    tenants,
    selectedTenant,
    setSelectedTenant,
    currentRole,
    setCurrentRole,
    setCustomerModalOpen,
    resetAllData,
    products
  } = useCommerce();

  const [tenantDropdownOpen, setTenantDropdownOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const roles: { role: UserRole; label: string; badge: string; desc: string }[] = [
    {
      role: 'business_owner',
      label: 'Business Owner',
      badge: 'Full Access',
      desc: 'Can manage products, orders, payments, Facebook ads, and store settings'
    },
    {
      role: 'staff',
      label: 'Store Staff',
      badge: 'Restricted',
      desc: 'Can view orders, update courier status, view products (no payments/settings)'
    },
    {
      role: 'super_admin',
      label: 'WCS Super Admin',
      badge: 'System Admin',
      desc: 'Can manage all business tenants, subscriptions, and system-wide configurations'
    }
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#0d1424]/92 backdrop-blur-md text-slate-100 border-b border-slate-800/90">
      <div className="px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Left: Brand & Business Switcher */}
        <div className="flex items-center gap-3 sm:gap-5 min-w-0">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-black text-xs tracking-wider shadow-xs">
              WCS
            </div>
            <div className="leading-tight">
              <span className="font-bold text-sm sm:text-[15px] tracking-tight text-slate-100 whitespace-nowrap block">
                Social Commerce
              </span>
              <p className="text-[11px] text-slate-400 hidden lg:block whitespace-nowrap">
                Facebook Promotions to WhatsApp Fulfillment
              </p>
            </div>
          </div>

          <div className="h-6 w-px bg-slate-800 hidden md:block shrink-0" />

          {/* Business / Tenant Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setTenantDropdownOpen(!tenantDropdownOpen)}
              className="flex items-center gap-2.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-left transition-colors cursor-pointer"
            >
              {selectedTenant.logoUrl ? (
                <img
                  src={selectedTenant.logoUrl}
                  alt={selectedTenant.name}
                  className="w-5 h-5 rounded object-cover border border-slate-700 shrink-0"
                />
              ) : (
                <div className="w-5 h-5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-[10px] shrink-0">
                  {selectedTenant.name.charAt(0)}
                </div>
              )}
              <div className="max-w-[130px] sm:max-w-[170px] truncate">
                <div className="font-semibold text-slate-100 truncate leading-tight">
                  {selectedTenant.name}
                </div>
                <div className="text-[10px] text-slate-400 font-mono">
                  {selectedTenant.whatsappNumber}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5 shrink-0" />
            </button>

            {tenantDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setTenantDropdownOpen(false)}
                />
                <div className="absolute left-0 mt-1.5 w-64 bg-[#111827] border border-slate-700/90 rounded-xl shadow-2xl py-1 z-50 divide-y divide-slate-800">
                  <div className="px-3 py-2 text-[11px] font-semibold text-slate-400">
                    Switch Active Business
                  </div>
                  <div className="max-h-56 overflow-y-auto py-1">
                    {tenants.map((tenant) => (
                      <button
                        type="button"
                        key={tenant.id}
                        onClick={() => {
                          setSelectedTenant(tenant);
                          setTenantDropdownOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs text-left transition-colors cursor-pointer ${
                          selectedTenant.id === tenant.id
                            ? 'bg-emerald-500/15 text-emerald-300 font-semibold'
                            : 'text-slate-300 hover:bg-slate-800/80'
                        }`}
                      >
                        {tenant.logoUrl ? (
                          <img
                            src={tenant.logoUrl}
                            alt={tenant.name}
                            className="w-6 h-6 rounded object-cover border border-slate-700 shrink-0"
                          />
                        ) : (
                          <div className="w-6 h-6 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-xs shrink-0">
                            {tenant.name.charAt(0)}
                          </div>
                        )}
                        <div className="truncate flex-1">
                          <div className="truncate">{tenant.name}</div>
                          <div className="text-[10px] text-slate-400 font-normal">
                            {tenant.plan} · {tenant.whatsappNumber}
                          </div>
                        </div>
                        {selectedTenant.id === tenant.id && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="p-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setTenantDropdownOpen(false);
                        onOpenNewTenant();
                      }}
                      className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs text-emerald-400 hover:bg-emerald-500/15 rounded-lg transition-colors font-semibold cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      Add New Business Tenant
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Primary Action: Try Customer Flow */}
          <button
            type="button"
            onClick={() => setCustomerModalOpen(true)}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-3.5 py-2 rounded-lg shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Experience the Facebook ad click to WhatsApp and Order placement as a customer"
          >
            <Smartphone className="w-3.5 h-3.5 text-emerald-100" />
            <span className="hidden sm:inline">Try</span> Customer Flow
          </button>

          {/* Role Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
              className="flex items-center gap-1.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs font-medium px-2.5 py-2 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden md:inline capitalize">
                {currentRole.replace('_', ' ')}
              </span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {roleDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setRoleDropdownOpen(false)}
                />
                <div className="absolute right-0 mt-1.5 w-64 bg-[#111827] border border-slate-700/90 rounded-xl shadow-2xl p-1.5 z-50">
                  <div className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-400">
                    Simulate Role & Permissions
                  </div>
                  {roles.map((r) => (
                    <button
                      type="button"
                      key={r.role}
                      onClick={() => {
                        setCurrentRole(r.role);
                        setRoleDropdownOpen(false);
                      }}
                      className={`w-full text-left p-2.5 rounded-lg text-xs transition-colors cursor-pointer ${
                        currentRole === r.role
                          ? 'bg-emerald-500/15 text-emerald-300 font-semibold'
                          : 'text-slate-300 hover:bg-slate-800/80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span>{r.label}</span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {r.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-normal mt-0.5 leading-snug">
                        {r.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Reset Demo Data button */}
          <button
            type="button"
            onClick={resetAllData}
            title="Reset to initial sample products & orders"
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
