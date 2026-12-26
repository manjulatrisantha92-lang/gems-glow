import React, { useState, useEffect, useRef } from 'react';
import { useCommerce } from '../context/CommerceContext';
import {
  Building,
  CreditCard,
  Truck,
  Share2,
  Save,
  Upload,
  Image as ImageIcon,
  Trash2,
  Check,
  Sparkles,
  ExternalLink,
  Link2,
  AlertCircle
} from 'lucide-react';
import {
  validateFacebookUrl,
  validateWhatsAppUrl,
  buildWhatsAppUrlFromPhone
} from '../utils/links';

export const SettingsModal: React.FC = () => {
  const { selectedTenant, updateTenant, showToast } = useCommerce();

  const [name, setName] = useState(selectedTenant.name);
  const [logoUrl, setLogoUrl] = useState(selectedTenant.logoUrl || '');
  const [whatsappNumber, setWhatsappNumber] = useState(selectedTenant.whatsappNumber);
  const [whatsappAccountUrl, setWhatsappAccountUrl] = useState(
    selectedTenant.whatsappAccountUrl || ''
  );
  const [waUrlError, setWaUrlError] = useState('');
  const [defaultCourierCharge, setDefaultCourierCharge] = useState(
    selectedTenant.defaultCourierCharge
  );
  const [metaPageName, setMetaPageName] = useState(selectedTenant.metaPageName);
  const [metaPageId, setMetaPageId] = useState(selectedTenant.metaPageId);
  const [metaPageUrl, setMetaPageUrl] = useState(selectedTenant.metaPageUrl || '');
  const [metaUrlError, setMetaUrlError] = useState('');

  // Bank details
  const [bankName, setBankName] = useState(selectedTenant.bankDetails.bankName);
  const [accountNumber, setAccountNumber] = useState(
    selectedTenant.bankDetails.accountNumber
  );
  const [accountName, setAccountName] = useState(
    selectedTenant.bankDetails.accountName
  );
  const [branch, setBranch] = useState(selectedTenant.bankDetails.branch);

  const [showUrlInput, setShowUrlInput] = useState(false);
  const [customUrl, setCustomUrl] = useState('');
  const logoFileInputRef = useRef<HTMLInputElement>(null);

  // Sync state when selected business changes
  useEffect(() => {
    setName(selectedTenant.name);
    setLogoUrl(selectedTenant.logoUrl || '');
    setWhatsappNumber(selectedTenant.whatsappNumber);
    setWhatsappAccountUrl(selectedTenant.whatsappAccountUrl || '');
    setWaUrlError('');
    setDefaultCourierCharge(selectedTenant.defaultCourierCharge);
    setMetaPageName(selectedTenant.metaPageName);
    setMetaPageId(selectedTenant.metaPageId);
    setMetaPageUrl(selectedTenant.metaPageUrl || '');
    setMetaUrlError('');
    setBankName(selectedTenant.bankDetails.bankName);
    setAccountNumber(selectedTenant.bankDetails.accountNumber);
    setAccountName(selectedTenant.bankDetails.accountName);
    setBranch(selectedTenant.bankDetails.branch);
  }, [selectedTenant]);

  // Sample Logo Presets for quick selection
  const sampleLogos = [
    {
      title: 'Modern Tech Icon',
      url: 'https://images.unsplash.com/photo-1596558450255-7c0b7be9d56a?w=150&auto=format&fit=crop&q=80'
    },
    {
      title: 'Minimal Retail Badge',
      url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=150&auto=format&fit=crop&q=80'
    },
    {
      title: 'Ceylon Gold Motif',
      url: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=150&auto=format&fit=crop&q=80'
    },
    {
      title: 'Fashion Emblem',
      url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=150&auto=format&fit=crop&q=80'
    }
  ];

  // Handle local file upload
  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setLogoUrl(event.target.result as string);
          showToast(`Logo attached from file: ${file.name}`);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyCustomUrl = () => {
    if (customUrl.trim()) {
      setLogoUrl(customUrl.trim());
      setCustomUrl('');
      setShowUrlInput(false);
      showToast('Logo URL applied');
    }
  };

  const handleRemoveLogo = () => {
    setLogoUrl('');
    showToast('Company logo removed (Optional)', 'info');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const urlCheck = validateFacebookUrl(metaPageUrl);
    if (!urlCheck.valid) {
      setMetaUrlError(urlCheck.error || 'Invalid Facebook account URL.');
      showToast(urlCheck.error || 'Please enter a valid Facebook account link.', 'warning');
      return;
    }
    const waCheck = validateWhatsAppUrl(whatsappAccountUrl);
    if (!waCheck.valid) {
      setWaUrlError(waCheck.error || 'Invalid WhatsApp account URL.');
      showToast(waCheck.error || 'Please enter a valid WhatsApp account link.', 'warning');
      return;
    }
    setMetaUrlError('');
    setMetaPageUrl(urlCheck.normalized);
    setWaUrlError('');
    setWhatsappAccountUrl(waCheck.normalized);

    updateTenant({
      ...selectedTenant,
      name: name.trim() || selectedTenant.name,
      logoUrl: logoUrl.trim(),
      whatsappNumber,
      whatsappAccountUrl: waCheck.normalized,
      defaultCourierCharge: Number(defaultCourierCharge) || 0,
      metaPageName,
      metaPageId,
      metaPageUrl: urlCheck.normalized,
      bankDetails: {
        ...selectedTenant.bankDetails,
        bankName,
        accountNumber,
        accountName,
        branch
      }
    });
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-4xl mx-auto">
      <div className="bg-[#111827] p-5 rounded-2xl border border-slate-800 shadow-xs flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight">
            Store & Business Configuration
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Configure company branding, WhatsApp API, bank accounts, and islandwide courier rates
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Company Branding & Optional Logo */}
        <div className="bg-[#111827] p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-emerald-600" />
              <div>
                <h2 className="font-bold text-sm text-slate-100 flex items-center gap-2">
                  <span>Company Brand & Logo</span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider bg-emerald-500/12 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30">
                    Optional
                  </span>
                </h2>
              </div>
            </div>
            {logoUrl && (
              <button
                type="button"
                onClick={handleRemoveLogo}
                className="text-xs text-rose-400 hover:text-rose-200 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove Logo
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Logo Preview Avatar */}
            <div className="relative shrink-0">
              <div className="w-20 h-20 rounded-2xl border-2 border-slate-800 bg-slate-900/80 overflow-hidden flex items-center justify-center shadow-xs">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="Company Logo Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-2">
                    <Building className="w-7 h-7 text-slate-300 mx-auto mb-0.5" />
                    <span className="text-[9px] text-slate-400 font-semibold block leading-tight">
                      No Logo
                    </span>
                  </div>
                )}
              </div>
              {logoUrl && (
                <div
                  title="Active Logo"
                  className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-600 rounded-full text-white flex items-center justify-center text-xs shadow-md border-2 border-[#111827]"
                >
                  <Check className="w-3.5 h-3.5" />
                </div>
              )}
            </div>

            {/* Logo Controls */}
            <div className="flex-1 space-y-3">
              <p className="text-xs text-slate-400 leading-relaxed">
                Add an optional company logo to appear on your top navigation bar, customer WhatsApp greeting portal, and invoice receipts.
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="file"
                  ref={logoFileInputRef}
                  onChange={handleLogoFileUpload}
                  accept="image/png, image/jpeg, image/webp, image/svg+xml"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => logoFileInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Logo File</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowUrlInput(!showUrlInput)}
                  className="px-3.5 py-2 bg-[#111827] hover:bg-slate-800 text-slate-300 border border-slate-700 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  {showUrlInput ? 'Cancel URL' : 'Paste Logo URL'}
                </button>

                {logoUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    className="px-3 py-2 text-rose-400 hover:bg-rose-500/15 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Clear (Keep Blank)
                  </button>
                )}
              </div>

              {/* Paste URL Box */}
              {showUrlInput && (
                <div className="flex items-center gap-2 pt-1 max-w-lg">
                  <input
                    type="text"
                    placeholder="Enter image URL (https://example.com/logo.png)"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs font-mono border border-slate-700 rounded-xl bg-[#111827] focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCustomUrl}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              )}

              {/* Quick Sample Presets */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-500" /> Presets:
                </span>
                {sampleLogos.map((sample) => (
                  <button
                    key={sample.title}
                    type="button"
                    onClick={() => {
                      setLogoUrl(sample.url);
                      showToast(`Applied preset: ${sample.title}`);
                    }}
                    className="text-[10px] bg-slate-900/80 hover:bg-emerald-500/15 border border-slate-800 hover:border-emerald-300 rounded-md px-2 py-1 text-slate-400 hover:text-emerald-300 transition-colors cursor-pointer"
                  >
                    {sample.title}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Business Profile Details */}
        <div className="bg-[#111827] p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <Building className="w-5 h-5 text-emerald-600" />
            <h2 className="font-bold text-sm text-slate-100">Business Profile Details</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Business Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-700 rounded-lg focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Official WhatsApp Business Number
              </label>
              <input
                type="text"
                required
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono border border-slate-700 rounded-lg focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>WhatsApp Account / Promotion Link (URL)</span>
                </label>
                <div className="flex items-center gap-3">
                  {buildWhatsAppUrlFromPhone(whatsappNumber) && (
                    <button
                      type="button"
                      onClick={() => {
                        setWhatsappAccountUrl(buildWhatsAppUrlFromPhone(whatsappNumber));
                        setWaUrlError('');
                      }}
                      className="text-[11px] font-semibold text-emerald-400 hover:underline cursor-pointer"
                    >
                      Use Store Number
                    </button>
                  )}
                  {(() => {
                    const preview = validateWhatsAppUrl(whatsappAccountUrl);
                    if (preview.valid && preview.normalized) {
                      return (
                        <a
                          href={preview.normalized}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-bold text-emerald-400 hover:underline inline-flex items-center gap-1"
                        >
                          Open WhatsApp Link <ExternalLink className="w-3 h-3" />
                        </a>
                      );
                    }
                    return null;
                  })()}
                </div>
              </div>
              <input
                type="text"
                placeholder="https://wa.me/94771234567 or https://chat.whatsapp.com/..."
                value={whatsappAccountUrl}
                onChange={(e) => {
                  setWhatsappAccountUrl(e.target.value);
                  if (waUrlError) setWaUrlError('');
                }}
                className={`w-full px-3 py-2 text-xs font-mono border rounded-lg focus:outline-none ${
                  waUrlError
                    ? 'border-rose-500 ring-2 ring-rose-100'
                    : 'border-slate-700 focus:border-emerald-500'
                }`}
              />
              {waUrlError ? (
                <p className="text-[11px] text-rose-400 font-semibold mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {waUrlError}
                </p>
              ) : (() => {
                const check = validateWhatsAppUrl(whatsappAccountUrl);
                if (check.warning) {
                  return <p className="text-[11px] text-amber-400 mt-1">{check.warning}</p>;
                }
                return (
                  <p className="text-[10px] text-slate-400 mt-1">
                    Supports wa.me direct chat links, WhatsApp API links, group invites (chat.whatsapp.com), and channels (whatsapp.com/channel/...).
                  </p>
                );
              })()}
            </div>
          </div>
        </div>

        {/* Courier & Delivery Defaults */}
        <div className="bg-[#111827] p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <Truck className="w-5 h-5 text-orange-600" />
            <h2 className="font-bold text-sm text-slate-100">Courier & Islandwide Rates</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Default Islandwide Courier Charge ({selectedTenant.currency})
              </label>
              <input
                type="number"
                min="0"
                value={defaultCourierCharge}
                onChange={(e) => setDefaultCourierCharge(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-700 rounded-lg focus:outline-none focus:border-emerald-500"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Standard charge applied to customer delivery form unless custom item rate is set.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Default Delivery SLA
              </label>
              <input
                type="text"
                readOnly
                value="24 to 48 Hours Islandwide"
                className="w-full px-3 py-2 text-xs bg-slate-900/80 border border-slate-700 rounded-lg text-slate-400"
              />
            </div>
          </div>
        </div>

        {/* Bank Details for Customer Receipt Uploads */}
        <div className="bg-[#111827] p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <CreditCard className="w-5 h-5 text-purple-600" />
            <h2 className="font-bold text-sm text-slate-100">
              Bank Deposit Information (Presented to Customers on Order Form)
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Bank Name
              </label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="e.g. Commercial Bank of Ceylon"
                className="w-full px-3 py-2 text-xs border border-slate-700 rounded-lg focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Account Number
              </label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="e.g. 8004592019"
                className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-700 rounded-lg focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Account Name / Title
              </label>
              <input
                type="text"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="e.g. Apex Mobile Solutions (Pvt) Ltd"
                className="w-full px-3 py-2 text-xs border border-slate-700 rounded-lg focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Bank Branch
              </label>
              <input
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                placeholder="e.g. Kollupitiya Branch"
                className="w-full px-3 py-2 text-xs border border-slate-700 rounded-lg focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Facebook Page Integration */}
        <div className="bg-[#111827] p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <Share2 className="w-5 h-5 text-blue-400" />
            <h2 className="font-bold text-sm text-slate-100">Meta / Facebook Page Settings</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Facebook Page Name
              </label>
              <input
                type="text"
                value={metaPageName}
                onChange={(e) => setMetaPageName(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-700 rounded-lg focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Page ID / Graph Token
              </label>
              <input
                type="text"
                value={metaPageId}
                onChange={(e) => setMetaPageId(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono border border-slate-700 rounded-lg focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-blue-400" />
                  <span>Facebook Account / Page Link (URL)</span>
                </label>
                {(() => {
                  const preview = validateFacebookUrl(metaPageUrl);
                  if (preview.valid && preview.normalized) {
                    return (
                      <a
                        href={preview.normalized}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-bold text-blue-400 hover:text-blue-200 hover:underline inline-flex items-center gap-1"
                      >
                        Open Facebook Link <ExternalLink className="w-3 h-3" />
                      </a>
                    );
                  }
                  return null;
                })()}
              </div>
              <input
                type="text"
                placeholder="https://www.facebook.com/yourbusinesspage"
                value={metaPageUrl}
                onChange={(e) => {
                  setMetaPageUrl(e.target.value);
                  if (metaUrlError) setMetaUrlError('');
                }}
                className={`w-full px-3 py-2 text-xs font-mono border rounded-lg focus:outline-none ${
                  metaUrlError
                    ? 'border-rose-500 ring-2 ring-rose-100'
                    : 'border-slate-700 focus:border-blue-500'
                }`}
              />
              {metaUrlError ? (
                <p className="text-[11px] text-rose-400 font-semibold mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {metaUrlError}
                </p>
              ) : (() => {
                const check = validateFacebookUrl(metaPageUrl);
                if (check.warning) {
                  return (
                    <p className="text-[11px] text-amber-400 mt-1">
                      {check.warning}
                    </p>
                  );
                }
                return (
                  <p className="text-[10px] text-slate-400 mt-1">
                    Used on the Facebook Promotion page so you can promote items directly through this Facebook account or page.
                  </p>
                );
              })()}
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Store Settings
          </button>
        </div>
      </form>
    </div>
  );
};
