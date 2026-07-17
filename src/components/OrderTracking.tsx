import React, { useState } from 'react';
import { useLanguage } from './LanguageContext';
import { Order } from '../types';
import { getOrderById, getOrdersByPlayerId, defaultPackages } from '../lib/db';
import { Search, Loader2, Calendar, Gem, ShoppingBag, CreditCard, MessageSquare, AlertCircle } from 'lucide-react';

export const OrderTracking: React.FC = () => {
  const { t, language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<Order[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    setHasSearched(true);
    try {
      const trimmed = searchQuery.trim();
      const tempResults: Order[] = [];

      // 1. First, check if it's an Order ID (by attempting direct fetch)
      // Doc IDs in Firestore are usually 20 characters long alphanumeric.
      if (trimmed.length > 10) {
        const order = await getOrderById(trimmed);
        if (order) {
          tempResults.push(order);
        }
      }

      // 2. Also search by Player ID (UID)
      const playerOrders = await getOrdersByPlayerId(trimmed);
      if (playerOrders.length > 0) {
        // Avoid duplicate if already fetched by Doc ID
        playerOrders.forEach(o => {
          if (!tempResults.some(item => item.id === o.id)) {
            tempResults.push(o);
          }
        });
      }

      // Sort by date desc
      tempResults.sort((a, b) => {
        const dateA = a.createdAt instanceof Date ? a.createdAt.getTime() : Number(a.createdAt);
        const dateB = b.createdAt instanceof Date ? b.createdAt.getTime() : Number(b.createdAt);
        return dateB - dateA;
      });

      setResults(tempResults);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'Pending':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse">
            ● {t('statusPending')}
          </span>
        );
      case 'Verified':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
            ● {t('statusVerified')}
          </span>
        );
      case 'Delivered':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            ✓ {t('statusDelivered')}
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/20">
            ✕ {t('statusCancelled')}
          </span>
        );
      default:
        return null;
    }
  };

  const formatDate = (dateInput: any) => {
    if (!dateInput) return '';
    let d = dateInput;
    if (!(dateInput instanceof Date)) {
      d = new Date(dateInput);
    }
    return d.toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto" id="order-tracking-container">
      {/* Title block */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 font-sans tracking-wide">
          {t('trackTitle')}
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm max-w-lg mx-auto">
          {t('trackSubtitle')}
        </p>
      </div>

      {/* Search Input Box */}
      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3" id="tracking-search-form">
        <div className="relative flex-grow">
          <Search className="absolute left-4 top-3.5 text-slate-500 w-5 h-5" />
          <input
            type="text"
            required
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full bg-[#0D1117] border border-white/10 focus:border-orange-500 rounded-2xl pl-12 pr-4 py-3.5 text-slate-100 placeholder-slate-500 font-sans text-sm outline-none focus:ring-1 focus:ring-orange-500/40 transition-all"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-3.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:from-slate-800 disabled:to-slate-800 text-slate-950 font-extrabold rounded-2xl text-sm transition-all shadow-lg shadow-orange-500/10 flex items-center justify-center space-x-1.5 min-w-[120px] active:scale-95"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Search className="w-4 h-4" />
              <span>{t('trackBtn')}</span>
            </>
          )}
        </button>
      </form>

      {/* Results Content */}
      <div className="space-y-4" id="tracking-results">
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12 space-y-2">
            <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
            <p className="text-xs text-slate-400 font-mono">Searching Firestore database...</p>
          </div>
        )}

        {!isLoading && hasSearched && results.length === 0 && (
          <div className="bg-[#161B22] border border-white/10 rounded-2xl p-8 text-center space-y-3" id="tracking-no-results">
            <AlertCircle className="w-10 h-10 text-red-400 mx-auto" />
            <p className="text-sm font-semibold text-slate-300">
              {t('noOrderFound')}
            </p>
          </div>
        )}

        {!isLoading && results.length > 0 && results.map((order) => (
          <div
            key={order.id}
            className="bg-[#161B22] border border-white/10 hover:border-orange-500/20 rounded-2xl p-5 md:p-6 space-y-5 transition-all duration-300 shadow-md"
            id={`tracked-order-${order.id}`}
          >
            {/* Header: ID & Status */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] bg-slate-800 border border-slate-700 font-mono font-semibold px-2 py-0.5 rounded text-slate-400">ORDER ID</span>
                  <span className="text-sm font-mono font-bold text-orange-400 select-all">{order.id}</span>
                </div>
                <div className="text-[11px] text-slate-500 flex items-center space-x-1 mt-1 font-sans">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{formatDate(order.createdAt)}</span>
                </div>
              </div>
              <div className="self-start sm:self-center">
                {getStatusBadge(order.status)}
              </div>
            </div>

            {/* Information Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="space-y-3">
                <div className="flex items-center space-x-2.5">
                  <div className="p-1.5 bg-cyan-500/10 text-cyan-400 rounded">
                    <Gem className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px] font-semibold uppercase">Product Package</span>
                    <span className="text-slate-200 font-bold font-sans">
                      {(() => {
                        const matchedPkg = defaultPackages.find(p => p.id === order.packageId);
                        return matchedPkg
                          ? (language === 'bn' ? (matchedPkg.displayName || `${matchedPkg.diamonds} ${t('diamonds')}`) : (matchedPkg.displayNameEn || matchedPkg.displayName || `${matchedPkg.diamonds} Diamonds`))
                          : `${order.diamonds} Diamonds`;
                      })()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2.5">
                  <div className="p-1.5 bg-amber-500/10 text-amber-400 rounded">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px] font-semibold uppercase">Price (BDT)</span>
                    <span className="text-amber-400 font-extrabold font-sans">{order.price} ৳</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2.5">
                  <div className="p-1.5 bg-orange-500/10 text-orange-400 rounded">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px] font-semibold uppercase">Payment Details</span>
                    <span className="text-slate-200 font-bold font-mono">
                      {order.paymentMethod} ({order.senderNumber})
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2.5">
                  <div className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded">
                    <Search className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px] font-semibold uppercase">Transaction ID</span>
                    <span className="text-slate-200 font-bold font-mono uppercase">{order.transactionId}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Extra Player info block */}
            <div className="bg-[#0D1117] rounded-xl p-3 flex items-center justify-between border border-white/5">
              <span className="text-xs font-semibold text-slate-400">Free Fire Player ID (UID):</span>
              <span className="text-sm font-mono font-extrabold text-slate-200 select-all">{order.playerId}</span>
            </div>

            {/* Admin notes if any */}
            {order.adminNotes && (
              <div className="bg-orange-500/5 border border-orange-500/10 rounded-xl p-3.5 space-y-1">
                <div className="flex items-center space-x-1.5 text-xs text-orange-400 font-bold">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'এডমিন মন্তব্য:' : 'Admin Notes:'}</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed italic">
                  "{order.adminNotes}"
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
