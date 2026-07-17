import React, { useState, useEffect } from 'react';
import { useLanguage } from './LanguageContext';
import { Order, AppSetting, DiamondPackage, OrderStatus } from '../types';
import { 
  getAllOrders, 
  updateOrderStatus, 
  getAppSettings, 
  saveAppSettings, 
  getPackages, 
  savePackage, 
  deletePackage,
  defaultPackages
} from '../lib/db';
import { 
  ShieldCheck, 
  Lock, 
  Loader2, 
  Settings, 
  ShoppingBag, 
  Gem, 
  CheckCircle, 
  XCircle, 
  UserCheck, 
  Search, 
  Trash2, 
  Plus, 
  MessageSquare,
  AlertTriangle,
  RefreshCw,
  ExternalLink
} from 'lucide-react';

interface AdminPanelProps {
  currentUserEmail?: string;
  onSettingsUpdated: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ 
  currentUserEmail = '',
  onSettingsUpdated,
}) => {
  const { t, language } = useLanguage();
  
  // Access control
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  // Active sub-tab
  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'settings' | 'packages'>('orders');

  // Orders State
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersSearch, setOrdersSearch] = useState('');
  const [adminNotesInputs, setAdminNotesInputs] = useState<{[key: string]: string}>({});

  // Settings State
  const [settingsForm, setSettingsForm] = useState<AppSetting>({
    id: 'global_config',
    bkashNumber: '',
    nagadNumber: '',
    rocketNumber: '',
    whatsappNumber: '',
    noticeBanner: ''
  });
  const [settingsSaving, setSettingsSaving] = useState(false);

  // Packages State
  const [packages, setPackages] = useState<DiamondPackage[]>([]);
  const [newPackage, setNewPackage] = useState<Omit<DiamondPackage, 'id'>>({
    diamonds: 100,
    price: 90,
    originalPrice: 100,
    tag: '',
    bonus: 0,
    category: 'diamonds',
    displayName: '',
    displayNameEn: ''
  });
  const [packageSaving, setPackageSaving] = useState(false);

  // 1. Check direct access for the owner email
  useEffect(() => {
    if (currentUserEmail === 'facebookpage780295@gmail.com') {
      setIsAuthenticated(true);
    }
  }, [currentUserEmail]);

  // Load data once authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadAllData();
    }
  }, [isAuthenticated]);

  const loadAllData = async () => {
    setOrdersLoading(true);
    try {
      const [allOrders, currentSettings, allPackages] = await Promise.all([
        getAllOrders(),
        getAppSettings(),
        getPackages()
      ]);
      setOrders(allOrders);
      setSettingsForm(currentSettings);
      setPackages(allPackages);
    } catch (err) {
      console.error(err);
    } finally {
      setOrdersLoading(false);
    }
  };

  // Handle Passcode Login
  const handlePasscodeLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    // Master passcode is simply 'admin123'
    if (passcode === 'admin123' || passcode === 'ffadmin') {
      setIsAuthenticated(true);
    } else {
      setAuthError(t('invalidPasscode'));
    }
  };

  // Update order status
  const handleUpdateStatus = async (orderId: string, status: OrderStatus) => {
    const note = adminNotesInputs[orderId] || '';
    try {
      await updateOrderStatus(orderId, status, note.trim() || undefined);
      // Update local state
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status, adminNotes: note.trim() || o.adminNotes } : o));
    } catch (err) {
      console.error(err);
      alert('Failed to update status.');
    }
  };

  // Save Config Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSaving(true);
    try {
      await saveAppSettings(settingsForm);
      onSettingsUpdated();
      alert(language === 'bn' ? 'সেটিংস সফলভাবে সংরক্ষিত হয়েছে!' : 'Settings successfully saved!');
    } catch (err) {
      console.error(err);
      alert('Failed to save settings.');
    } finally {
      setSettingsSaving(false);
    }
  };

  // Add Dynamic Package
  const handleAddPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    setPackageSaving(true);
    try {
      const generatedId = `pkg_${Date.now()}`;
      const payload: DiamondPackage = {
        id: generatedId,
        diamonds: Number(newPackage.diamonds),
        price: Number(newPackage.price),
        originalPrice: newPackage.originalPrice ? Number(newPackage.originalPrice) : undefined,
        tag: newPackage.tag?.trim() || undefined,
        bonus: newPackage.bonus ? Number(newPackage.bonus) : undefined,
        category: newPackage.category || 'diamonds',
        displayName: newPackage.displayName?.trim() || undefined,
        displayNameEn: newPackage.displayNameEn?.trim() || undefined
      };

      await savePackage(payload);
      setPackages(prev => [...prev, payload].sort((a,b) => a.price - b.price));
      
      // Reset form
      setNewPackage({
        diamonds: 100,
        price: 90,
        originalPrice: 100,
        tag: '',
        bonus: 0,
        category: 'diamonds',
        displayName: '',
        displayNameEn: ''
      });
      alert(language === 'bn' ? 'প্যাকেজ যোগ করা হয়েছে!' : 'Package added successfully!');
    } catch (err) {
      console.error(err);
    } finally {
      setPackageSaving(false);
    }
  };

  // Delete dynamic package
  const handleDeletePackage = async (id: string) => {
    if (!window.confirm(language === 'bn' ? 'আপনি কি আসলেই এই প্যাকেজটি ডিলিট করতে চান?' : 'Are you sure you want to delete this package?')) {
      return;
    }
    try {
      await deletePackage(id);
      setPackages(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // Filter orders by search input
  const filteredOrders = orders.filter(order => {
    const q = ordersSearch.toLowerCase().trim();
    if (!q) return true;
    return (
      order.id.toLowerCase().includes(q) ||
      order.playerId.toLowerCase().includes(q) ||
      order.transactionId.toLowerCase().includes(q) ||
      order.senderNumber.includes(q) ||
      (order.customerPhone && order.customerPhone.includes(q))
    );
  });

  // Access check form if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto py-12" id="admin-passcode-gate">
        <form onSubmit={handlePasscodeLogin} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl">
          <div className="text-center space-y-2">
            <div className="inline-flex p-3 bg-orange-500/10 text-orange-400 rounded-full border border-orange-500/20 mb-2">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-100 font-sans tracking-wide">
              {t('adminTitle')}
            </h2>
            <p className="text-xs text-slate-400">
              {t('enterPasscode')}
            </p>
          </div>

          <div className="space-y-1.5">
            <input
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="e.g. admin123"
              className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-xl px-4 py-3 text-center text-lg font-mono tracking-widest text-slate-100 focus:ring-1 focus:ring-orange-500/40 outline-none transition-all"
            />
            {authError && (
              <p className="text-xs text-red-400 font-semibold text-center mt-1">{authError}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-extrabold rounded-xl text-sm transition-all shadow-lg flex items-center justify-center"
          >
            {t('submit')}
          </button>

          <p className="text-[10px] text-slate-500 text-center font-mono">
            * Default passcode: <span className="text-orange-500/70 font-bold">admin123</span>
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8" id="admin-dashboard">
      {/* Dashboard Title Block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-lg">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-amber-500/10 text-amber-400 rounded-2xl border border-amber-500/20">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-100 font-sans tracking-wide flex items-center gap-2">
              <span>{t('adminTitle')}</span>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-2 py-0.5 rounded uppercase font-mono font-bold tracking-widest">
                Owner Mode
              </span>
            </h1>
            <p className="text-xs text-slate-400">
              {language === 'bn' ? 'অর্ডার প্রসেসিং, দাম পরিবর্তন ও গেটওয়ে নম্বর আপডেট করুন' : 'Manage top-up orders, edit bundle rates, and set wallet numbers'}
            </p>
          </div>
        </div>

        <button
          onClick={loadAllData}
          disabled={ordersLoading}
          className="self-start sm:self-center p-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-orange-400 rounded-xl text-xs font-semibold flex items-center space-x-1 transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${ordersLoading ? 'animate-spin' : ''}`} />
          <span>Reload</span>
        </button>
      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-800/80 gap-1.5" id="admin-sub-tabs">
        <button
          onClick={() => setActiveSubTab('orders')}
          className={`pb-3 px-4 text-sm font-bold border-b-2 transition-all flex items-center space-x-1.5 ${
            activeSubTab === 'orders'
              ? 'border-orange-500 text-orange-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>{language === 'bn' ? 'অর্ডারসমূহ' : 'Orders'} ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('settings')}
          className={`pb-3 px-4 text-sm font-bold border-b-2 transition-all flex items-center space-x-1.5 ${
            activeSubTab === 'settings'
              ? 'border-orange-500 text-orange-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>{t('settings')}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('packages')}
          className={`pb-3 px-4 text-sm font-bold border-b-2 transition-all flex items-center space-x-1.5 ${
            activeSubTab === 'packages'
              ? 'border-orange-500 text-orange-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Gem className="w-4 h-4" />
          <span>{language === 'bn' ? 'ডায়মন্ড প্যাকেজ' : 'Diamond Packages'}</span>
        </button>
      </div>

      {/* CONTENT PANELS */}

      {/* A. ORDERS MANAGEMENT */}
      {activeSubTab === 'orders' && (
        <div className="space-y-4" id="panel-orders">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3 text-slate-500 w-4.5 h-4.5" />
            <input
              type="text"
              value={ordersSearch}
              onChange={(e) => setOrdersSearch(e.target.value)}
              placeholder={t('searchOrders')}
              className="w-full bg-slate-900 border border-slate-800 focus:border-orange-500 rounded-xl pl-11 pr-4 py-2.5 text-slate-200 text-xs placeholder-slate-500 outline-none transition-all"
            />
          </div>

          {/* Orders List / Cards */}
          <div className="space-y-4" id="admin-orders-list">
            {ordersLoading ? (
              <div className="flex flex-col items-center justify-center py-16 space-y-2">
                <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
                <p className="text-xs text-slate-500 font-mono">Loading orders from Firestore...</p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="bg-slate-900/50 border border-slate-850 rounded-2xl p-8 text-center text-slate-500 font-semibold">
                {t('noOrders')}
              </div>
            ) : (
              filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className={`bg-slate-900 border rounded-2xl p-5 space-y-4 transition-all ${
                    order.status === 'Pending' ? 'border-amber-500/30 bg-slate-900/80 shadow-[0_0_15px_rgba(245,158,11,0.03)]' :
                    order.status === 'Verified' ? 'border-blue-500/20' :
                    order.status === 'Cancelled' ? 'border-red-500/10 opacity-70' :
                    'border-slate-800/80'
                  }`}
                  id={`admin-order-card-${order.id}`}
                >
                  {/* Order Card Head */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/60 pb-3 text-xs">
                    <div>
                      <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                        <span className="font-mono font-bold text-slate-300">ID: {order.id}</span>
                        <span className={`px-2 py-0.5 rounded font-extrabold font-mono text-[9px] uppercase ${
                          order.paymentMethod === 'bKash' ? 'bg-[#e2125f]/10 text-[#e2125f]' :
                          order.paymentMethod === 'Nagad' ? 'bg-[#f47321]/10 text-[#f47321]' :
                          'bg-[#8c3494]/10 text-[#8c3494]'
                        }`}>
                          {order.paymentMethod}
                        </span>
                        <span className="text-slate-500">
                          {new Date(order.createdAt).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US')}
                        </span>
                      </div>
                    </div>

                    <div className="font-sans font-extrabold flex items-center space-x-2">
                      <span className="text-slate-400">Status:</span>
                      <span className={`px-2 py-0.5 rounded-full font-bold ${
                        order.status === 'Pending' ? 'bg-amber-500/15 text-amber-400' :
                        order.status === 'Verified' ? 'bg-blue-500/15 text-blue-400' :
                        order.status === 'Delivered' ? 'bg-emerald-500/15 text-emerald-400' :
                        'bg-red-500/15 text-red-400'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                  </div>

                  {/* Core Details Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                    <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                      <span className="text-[10px] text-slate-500 block uppercase font-semibold">Player UID</span>
                      <span className="font-mono font-extrabold text-slate-200 select-all">{order.playerId}</span>
                    </div>

                    <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                      <span className="text-[10px] text-slate-500 block uppercase font-semibold">Package Rate</span>
                      <span className="font-sans font-extrabold text-orange-400">
                        {(() => {
                          const matchedPkg = defaultPackages.find(p => p.id === order.packageId);
                          return matchedPkg
                            ? (language === 'bn' ? (matchedPkg.displayName || `${matchedPkg.diamonds} ${t('diamonds')}`) : (matchedPkg.displayNameEn || matchedPkg.displayName || `${matchedPkg.diamonds} Diamonds`))
                            : `${order.diamonds} Diamonds`;
                        })()}
                      </span>
                    </div>

                    <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                      <span className="text-[10px] text-slate-500 block uppercase font-semibold">Sender Number</span>
                      <span className="font-mono font-bold text-slate-300">{order.senderNumber}</span>
                    </div>

                    <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                      <span className="text-[10px] text-slate-500 block uppercase font-semibold">TrxID (Transaction)</span>
                      <span className="font-mono font-extrabold text-slate-200 select-all uppercase">{order.transactionId}</span>
                    </div>
                  </div>

                  {/* Extra info if any */}
                  {(order.customerPhone || order.customerEmail) && (
                    <div className="text-[11px] text-slate-400 flex items-center gap-3 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-850/50 w-fit">
                      {order.customerPhone && <span>📞 Phone: <span className="font-mono text-slate-200">{order.customerPhone}</span></span>}
                      {order.customerEmail && <span>✉️ Email: <span className="font-mono text-slate-200">{order.customerEmail}</span></span>}
                    </div>
                  )}

                  {/* Action row with admin notes comment box */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                    {/* Admin Notes Field */}
                    <div className="relative flex-grow max-w-md">
                      <MessageSquare className="absolute left-3 top-2.5 text-slate-600 w-4 h-4" />
                      <input
                        type="text"
                        value={adminNotesInputs[order.id] !== undefined ? adminNotesInputs[order.id] : (order.adminNotes || '')}
                        onChange={(e) => setAdminNotesInputs(prev => ({ ...prev, [order.id]: e.target.value }))}
                        placeholder={t('addNotes')}
                        className="w-full bg-slate-950 border border-slate-850 focus:border-orange-500/50 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 outline-none transition-all"
                      />
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center space-x-1.5 self-end sm:self-center shrink-0">
                      {order.status === 'Pending' && (
                        <button
                          onClick={() => handleUpdateStatus(order.id, 'Verified')}
                          className="px-3 py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg text-xs font-bold border border-blue-500/25 flex items-center space-x-1 transition-all"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>{t('verify')}</span>
                        </button>
                      )}

                      {(order.status === 'Pending' || order.status === 'Verified') && (
                        <button
                          onClick={() => handleUpdateStatus(order.id, 'Delivered')}
                          className="px-3 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 rounded-lg text-xs font-bold flex items-center space-x-1 transition-all"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>{t('approve')}</span>
                        </button>
                      )}

                      {order.status !== 'Cancelled' && (
                        <button
                          onClick={() => handleUpdateStatus(order.id, 'Cancelled')}
                          className="px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-xs font-bold border border-red-500/25 flex items-center space-x-1 transition-all"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{t('cancel')}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* B. GATEWAY SETTINGS FORM */}
      {activeSubTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 space-y-6 shadow-md" id="panel-settings">
          <h2 className="text-lg font-bold text-slate-100 font-sans border-b border-slate-800 pb-3 flex items-center space-x-2">
            <Settings className="w-5 h-5 text-orange-400" />
            <span>{language === 'bn' ? 'গেটওয়ে ও সাপোর্ট সেটিংস' : 'Wallet Gateway & Support Numbers'}</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
            {/* bKash */}
            <div className="space-y-1.5">
              <label className="font-bold text-slate-300 flex items-center space-x-1.5">
                <span className="w-2 h-2 bg-[#e2125f] rounded-full" />
                <span>{t('bkash')} ({t('personal')})</span>
              </label>
              <input
                type="text"
                required
                value={settingsForm.bkashNumber}
                onChange={(e) => setSettingsForm(prev => ({ ...prev, bkashNumber: e.target.value }))}
                className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-xl px-4 py-3 font-mono font-semibold text-slate-100 outline-none"
              />
            </div>

            {/* Nagad */}
            <div className="space-y-1.5">
              <label className="font-bold text-slate-300 flex items-center space-x-1.5">
                <span className="w-2 h-2 bg-[#f47321] rounded-full" />
                <span>{t('nagad')} ({t('personal')})</span>
              </label>
              <input
                type="text"
                required
                value={settingsForm.nagadNumber}
                onChange={(e) => setSettingsForm(prev => ({ ...prev, nagadNumber: e.target.value }))}
                className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-xl px-4 py-3 font-mono font-semibold text-slate-100 outline-none"
              />
            </div>

            {/* Rocket */}
            <div className="space-y-1.5">
              <label className="font-bold text-slate-300 flex items-center space-x-1.5">
                <span className="w-2 h-2 bg-[#8c3494] rounded-full" />
                <span>{t('rocket')} ({t('personal')})</span>
              </label>
              <input
                type="text"
                required
                value={settingsForm.rocketNumber}
                onChange={(e) => setSettingsForm(prev => ({ ...prev, rocketNumber: e.target.value }))}
                className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-xl px-4 py-3 font-mono font-semibold text-slate-100 outline-none"
              />
            </div>

            {/* WhatsApp */}
            <div className="space-y-1.5">
              <label className="font-bold text-slate-300 flex items-center space-x-1.5">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                <span>{t('whatsapp')} (Country Code সহ যেমন: 88017xxxxxxxx)</span>
              </label>
              <input
                type="text"
                required
                value={settingsForm.whatsappNumber}
                onChange={(e) => setSettingsForm(prev => ({ ...prev, whatsappNumber: e.target.value }))}
                className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-xl px-4 py-3 font-mono font-semibold text-slate-100 outline-none"
              />
            </div>
          </div>

          {/* Banner Notice Message */}
          <div className="space-y-1.5 text-sm">
            <label className="font-bold text-slate-300">
              {language === 'bn' ? 'হোমপেজ নোটিশ ব্যানার' : 'Homepage Notice Banner'}
            </label>
            <textarea
              rows={3}
              value={settingsForm.noticeBanner}
              onChange={(e) => setSettingsForm(prev => ({ ...prev, noticeBanner: e.target.value }))}
              className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-xl px-4 py-3 text-slate-200 outline-none text-sm leading-relaxed"
            />
          </div>

          <button
            type="submit"
            disabled={settingsSaving}
            className="px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:from-slate-800 text-slate-950 font-bold rounded-xl text-sm transition-all shadow-md flex items-center justify-center space-x-1.5"
          >
            {settingsSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <span>{t('saveSettings')}</span>
            )}
          </button>
        </form>
      )}

      {/* C. DIAMOND PACKAGES MANAGER */}
      {activeSubTab === 'packages' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="panel-packages">
          {/* Add Package Form */}
          <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 space-y-4 shadow-md h-fit">
            <h3 className="font-bold text-slate-100 font-sans border-b border-slate-800 pb-2.5 flex items-center space-x-1.5 text-base">
              <Plus className="w-5 h-5 text-orange-400" />
              <span>{language === 'bn' ? 'নতুন প্যাকেজ যোগ করুন' : 'Add New Bundle'}</span>
            </h3>

            <form onSubmit={handleAddPackage} className="space-y-4 text-xs sm:text-sm">
              <div className="space-y-1">
                <span className="font-bold text-slate-300">Diamonds Count *</span>
                <input
                  type="number"
                  required
                  min={1}
                  value={newPackage.diamonds}
                  onChange={(e) => setNewPackage(prev => ({ ...prev, diamonds: Number(e.target.value) }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-lg px-3 py-2 text-slate-200 outline-none"
                />
              </div>

              <div className="space-y-1">
                <span className="font-bold text-slate-300">Price in BDT (৳) *</span>
                <input
                  type="number"
                  required
                  min={1}
                  value={newPackage.price}
                  onChange={(e) => setNewPackage(prev => ({ ...prev, price: Number(e.target.value) }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-lg px-3 py-2 text-slate-200 outline-none"
                />
              </div>

              <div className="space-y-1">
                <span className="font-bold text-slate-400">Regular Price (for Discount strike - Optional)</span>
                <input
                  type="number"
                  value={newPackage.originalPrice || ''}
                  onChange={(e) => setNewPackage(prev => ({ ...prev, originalPrice: e.target.value ? Number(e.target.value) : undefined }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-lg px-3 py-2 text-slate-200 outline-none"
                />
              </div>

              <div className="space-y-1">
                <span className="font-bold text-slate-400">Bonus Diamonds (Optional)</span>
                <input
                  type="number"
                  value={newPackage.bonus || ''}
                  onChange={(e) => setNewPackage(prev => ({ ...prev, bonus: e.target.value ? Number(e.target.value) : undefined }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-lg px-3 py-2 text-slate-200 outline-none"
                />
              </div>

              <div className="space-y-1">
                <span className="font-bold text-slate-400">Promo Label Tag (Optional, e.g. "HOT")</span>
                <input
                  type="text"
                  placeholder="Popular, Hot, Best Price"
                  value={newPackage.tag}
                  onChange={(e) => setNewPackage(prev => ({ ...prev, tag: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-lg px-3 py-2 text-slate-200 outline-none"
                />
              </div>

              <div className="space-y-1">
                <span className="font-bold text-slate-400">Category *</span>
                <select
                  required
                  value={newPackage.category || 'diamonds'}
                  onChange={(e) => setNewPackage(prev => ({ ...prev, category: e.target.value as any }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-lg px-3 py-2 text-slate-200 outline-none"
                >
                  <option value="diamonds">Diamonds (ডায়মন্ড)</option>
                  <option value="membership">Weekly/Monthly Membership (মেম্বারশিপ)</option>
                  <option value="levelup">Level Up Pass (লেভেল আপ পাস)</option>
                  <option value="evo">Evo Access (ইভো এক্সেস)</option>
                </select>
              </div>

              <div className="space-y-1">
                <span className="font-bold text-slate-400">Custom Title - Bengali (Optional)</span>
                <input
                  type="text"
                  placeholder="যেমন: Weekly Membership (সাপ্তাহিক)"
                  value={newPackage.displayName || ''}
                  onChange={(e) => setNewPackage(prev => ({ ...prev, displayName: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-lg px-3 py-2 text-slate-200 outline-none"
                />
              </div>

              <div className="space-y-1">
                <span className="font-bold text-slate-400">Custom Title - English (Optional)</span>
                <input
                  type="text"
                  placeholder="e.g. Weekly Membership"
                  value={newPackage.displayNameEn || ''}
                  onChange={(e) => setNewPackage(prev => ({ ...prev, displayNameEn: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-lg px-3 py-2 text-slate-200 outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={packageSaving}
                className="w-full py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-bold rounded-xl text-xs transition-all flex items-center justify-center space-x-1"
              >
                {packageSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Add Package</span>}
              </button>
            </form>
          </div>

          {/* List of Current Packages */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 space-y-4 shadow-md">
            <h3 className="font-bold text-slate-100 font-sans border-b border-slate-800 pb-2.5 flex items-center justify-between text-base">
              <span>{language === 'bn' ? 'বর্তমান প্যাকেজের তালিকা' : 'Active Rate Packages'}</span>
              <span className="text-xs text-slate-500">Total: {packages.length}</span>
            </h3>

            <div className="space-y-3" id="admin-packages-list">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="flex items-center justify-between bg-slate-950 border border-slate-850 p-3.5 rounded-xl text-xs sm:text-sm"
                  id={`admin-pkg-row-${pkg.id}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-orange-500/10 text-orange-400 rounded-lg">
                      <Gem className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-extrabold text-slate-100">
                          {pkg.displayName || `${pkg.diamonds} Diamonds`}
                        </span>
                        <span className="bg-slate-800 text-slate-400 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase border border-white/5">
                          {pkg.category || 'diamonds'}
                        </span>
                        {pkg.bonus && <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 text-[9px] px-1.5 py-0.2 rounded font-bold">+{pkg.bonus} Bonus</span>}
                        {pkg.tag && <span className="bg-orange-500/10 text-orange-400 border border-orange-500/25 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">{pkg.tag}</span>}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                        Price: <span className="text-amber-400 font-bold">{pkg.price} BDT</span>
                        {pkg.originalPrice && <span className="line-through text-slate-600 ml-1.5">Reg: {pkg.originalPrice} BDT</span>}
                        {pkg.displayName && <span className="text-slate-500 ml-1.5">({pkg.diamonds} Diamonds)</span>}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeletePackage(pkg.id)}
                    className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-lg border border-red-500/20 transition-all"
                    title="Delete Package"
                    id={`btn-delete-pkg-${pkg.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
