import React, { useState } from 'react';
import { useCommerce } from '../context/CommerceContext';
import { Tenant } from '../types';
import {
  ShieldCheck,
  Building2,
  Plus,
  CheckCircle2,
  Ban,
  TrendingUp,
  Server,
  Layers,
  ExternalLink,
  Users,
  CreditCard,
  Search
} from 'lucide-react';

export const SuperAdminView: React.FC<{ onOpenNewTenant: () => void }> = ({
  onOpenNewTenant
}) => {
  const {
    tenants,
    setSelectedTenant,
    updateTenant,
    orders,
    products
  } = useCommerce();

  const [searchTerm, setSearchTerm] = useState('');

  const toggleTenantStatus = (tenant: Tenant) => {
    const nextStatus = tenant.status === 'active' ? 'suspended' : 'active';
    updateTenant({ ...tenant, status: nextStatus });
  };

  const filteredTenants = tenants.filter(
    (t) =>
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.whatsappNumber.includes(searchTerm)
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-[#111827] p-5 sm:p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight">
              WCS Super Admin Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Multi-tenant business directory and workspace administration
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenNewTenant}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors whitespace-nowrap shadow-xs cursor-pointer self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          Provision New Tenant
        </button>
      </div>

      {/* Super Admin Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#111827] p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Registered Businesses</span>
            <Building2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-100 font-mono">
            {tenants.length}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Active workspaces</p>
        </div>

        <div className="bg-[#111827] p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Catalog Products</span>
            <Layers className="w-4 h-4 text-slate-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-100 font-mono">
            {products.length}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Across all stores</p>
        </div>

        <div className="bg-[#111827] p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total System Orders</span>
            <TrendingUp className="w-4 h-4 text-slate-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-100 font-mono">
            {orders.length}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Facebook-to-WhatsApp pipeline</p>
        </div>

        <div className="bg-[#111827] p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Platform Status</span>
            <Server className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-emerald-400 font-bold text-base">
            Operational
          </div>
          <p className="text-[11px] text-slate-400 mt-1">All local modules ready</p>
        </div>
      </div>

      {/* Businesses Table */}
      <div className="bg-[#111827] rounded-2xl border border-slate-800 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-slate-100">Registered Commercial Businesses</h3>
            <p className="text-xs text-slate-400">
              Each tenant has strict isolation with isolated tenantId records
            </p>
          </div>

          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search business, owner, phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 rounded-lg focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/90 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Business</th>
                <th className="py-3 px-4">Tenant ID</th>
                <th className="py-3 px-4">Owner & WhatsApp</th>
                <th className="py-3 px-4">Subscription Plan</th>
                <th className="py-3 px-4">Products</th>
                <th className="py-3 px-4">Orders</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-300">
              {filteredTenants.map((t) => {
                const tenantProds = products.filter((p) => p.tenantId === t.id).length;
                const tenantOrds = orders.filter((o) => o.tenantId === t.id).length;

                return (
                  <tr key={t.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={t.logoUrl}
                          alt={t.name}
                          className="w-8 h-8 rounded-lg object-cover border border-slate-700"
                        />
                        <div>
                          <div className="font-bold text-slate-100">{t.name}</div>
                          <div className="text-[10px] text-slate-400">{t.metaPageName}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                      {t.id}
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-200">{t.ownerName}</div>
                      <div className="text-[11px] text-emerald-400 font-mono">
                        {t.whatsappNumber}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-200 border border-slate-700">
                        {t.plan}
                      </span>
                    </td>

                    <td className="py-3 px-4 font-mono font-bold text-slate-100">
                      {tenantProds}
                    </td>

                    <td className="py-3 px-4 font-mono font-bold text-slate-100">
                      {tenantOrds}
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          t.status === 'active'
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                        }`}
                      >
                        {t.status.toUpperCase()}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedTenant(t)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded font-semibold text-[11px] cursor-pointer"
                        >
                          Switch To
                        </button>
                        <button
                          onClick={() => toggleTenantStatus(t)}
                          className={`px-2 py-1 rounded text-[11px] font-semibold border cursor-pointer ${
                            t.status === 'active'
                              ? 'bg-rose-500/10 text-rose-300 border-rose-500/30 hover:bg-rose-500/20'
                              : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
                          }`}
                        >
                          {t.status === 'active' ? 'Suspend' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
