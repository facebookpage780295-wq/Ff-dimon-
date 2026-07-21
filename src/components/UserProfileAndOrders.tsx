import React, { useState, useEffect } from 'react';
import { useLanguage } from './LanguageContext';
import { getOrdersByUser, UserProfile } from '../lib/db';
import { Order } from '../types';
import { User as FirebaseUser } from 'firebase/auth';
import { 
  User, 
  Mail, 
  Phone, 
  Clock, 
  ShoppingBag, 
  TrendingUp, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  ExternalLink, 
  RefreshCw,
  Calendar,
  Layers,
  MessageSquare,
  HelpCircle,
  Copy,
  Check
} from 'lucide-react';

interface UserProfileAndOrdersProps {
  currentUser: FirebaseUser;
  userProfile: UserProfile | null;
  settings: { whatsappNumber: string };
}

export const UserProfileAndOrders: React.FC<UserProfileAndOrdersProps> = ({
  currentUser,
  userProfile,
  settings,
}) => {
  const { t, language } = useLanguage();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchOrders = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const userOrders = await getOrdersByUser(
        currentUser.uid,
        currentUser.email || undefined,
        userProfile?.phone || undefined
      );
      setOrders(userOrders);
    } catch (err) {
      console.error('Error fetching user orders:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [currentUser, userProfile]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Status Badge styling helper
  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'Pending':
        return (
          <span className="inline-flex items-center space-x-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-1 rounded-full text-xs font-semibold">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{t('statusPending')}</span>
          </span>
        );
      case 'Verified':
        return (
          <span className="inline-flex items-center space-x-1 bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2.5 py-1 rounded-full text-xs font-semibold">
            <Clock className="w-3.5 h-3.5 animate-pulse" />
            <span>{t('statusVerified')}</span>
          </span>
        );
      case 'Delivered':
        return (
          <span className="inline-flex items-center space-x-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full text-xs font-semibold">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>{t('statusDelivered')}</span>
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center space-x-1 bg-red-500/10 text-red-400 border border-red-500/20 px-2.5 py-1 rounded-full text-xs font-semibold">
            <XCircle className="w-3.5 h-3.5" />
            <span>{t('statusCancelled')}</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in" id="user-profile-and-orders-section">
      {/* 1. PROFILE DETAILS CARD */}
      <div className="bg-[#161B22] border border-white/10 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/5 blur-3xl rounded-full pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-slate-950 font-extrabold text-2xl shadow-lg shadow-orange-500/20">
              {userProfile?.name ? userProfile.name.charAt(0).toUpperCase() : (currentUser.email ? currentUser.email.charAt(0).toUpperCase() : 'U')}
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-slate-100 font-sans flex items-center space-x-2">
                <span>{userProfile?.name || currentUser.displayName || (language === 'bn' ? 'ফ্রি ফায়ার গেমার' : 'Free Fire Gamer')}</span>
              </h2>
              <p className="text-slate-400 text-xs md:text-sm mt-0.5 font-medium flex items-center space-x-1.5">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{language === 'bn' ? 'অ্যাক্টিভ মেম্বার' : 'Active Member'}</span>
              </p>
            </div>
          </div>

          <button
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-950 border border-slate-800 hover:border-orange-500/30 text-xs text-slate-300 hover:text-orange-400 font-bold rounded-xl flex items-center space-x-1.5 transition-all self-stretch md:self-auto justify-center"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-orange-400' : ''}`} />
            <span>{language === 'bn' ? 'রিলোড করুন' : 'Refresh Orders'}</span>
          </button>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-8 pt-6 border-t border-slate-800/60 text-slate-300">
          <div className="bg-[#0D1117] border border-white/5 p-4 rounded-2xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider flex items-center space-x-1">
              <Mail className="w-3 h-3 text-orange-400" />
              <span>Email Address</span>
            </span>
            <span className="text-xs sm:text-sm font-semibold truncate block">
              {currentUser.email || 'N/A'}
            </span>
          </div>

          <div className="bg-[#0D1117] border border-white/5 p-4 rounded-2xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider flex items-center space-x-1">
              <Phone className="w-3 h-3 text-orange-400" />
              <span>Phone Number</span>
            </span>
            <span className="text-xs sm:text-sm font-semibold truncate block">
              {userProfile?.phone || (language === 'bn' ? 'সংযুক্ত নয়' : 'Not Connected')}
            </span>
          </div>

          <div className="bg-[#0D1117] border border-white/5 p-4 rounded-2xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider flex items-center space-x-1">
              <Calendar className="w-3 h-3 text-orange-400" />
              <span>Member Since</span>
            </span>
            <span className="text-xs sm:text-sm font-semibold truncate block font-mono">
              {currentUser.metadata.creationTime ? new Date(currentUser.metadata.creationTime).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              }) : 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. ORDER HISTORY LIST */}
      <div className="space-y-4" id="order-history-section">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
            <ShoppingBag className="w-5 h-5 text-orange-400" />
            <span>{language === 'bn' ? 'আমার অর্ডার ইতিহাস' : 'My Order History'}</span>
          </h3>
          <span className="text-xs font-mono font-bold bg-[#161B22] text-slate-400 border border-slate-850 px-2.5 py-1 rounded-full">
            {orders.length} {language === 'bn' ? 'টি অর্ডার' : 'Orders'}
          </span>
        </div>

        {loading ? (
          /* Loading Placeholder Skeleton */
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-[#161B22] border border-white/5 rounded-2xl p-5 animate-pulse flex flex-col sm:flex-row justify-between gap-4">
                <div className="space-y-2 flex-grow">
                  <div className="h-4 bg-slate-800 rounded w-1/3" />
                  <div className="h-3 bg-slate-800 rounded w-1/2" />
                </div>
                <div className="h-8 bg-slate-800 rounded w-24 self-start sm:self-center" />
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          /* Empty Order History state */
          <div className="bg-[#161B22]/40 border border-dashed border-white/10 rounded-3xl p-10 text-center text-slate-400 space-y-4" id="empty-orders-view">
            <div className="w-12 h-12 bg-slate-900 border border-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-500">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="font-bold text-slate-300">
                {language === 'bn' ? 'কোনো পূর্ববর্তী অর্ডার পাওয়া যায়নি!' : 'No previous orders found!'}
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {language === 'bn' 
                  ? 'আপনি এখনও কোনো অর্ডার করেননি। হোম পেজ থেকে আপনার প্রথম ডায়মন্ড টপ-আপ অর্ডারটি করুন।' 
                  : 'You haven\'t placed any orders yet. Place your first diamond top-up order from the home tab.'}
              </p>
            </div>
          </div>
        ) : (
          /* Main Order List cards */
          <div className="space-y-3.5" id="orders-list">
            {orders.map((order) => {
              const formattedDate = order.createdAt instanceof Date 
                ? order.createdAt.toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US', {
                    dateStyle: 'medium',
                    timeStyle: 'short'
                  })
                : new Date(order.createdAt).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US', {
                    dateStyle: 'medium',
                    timeStyle: 'short'
                  });

              const supportMsg = language === 'bn'
                ? `হ্যালো, আমার ডায়মন্ড টপ-আপ অর্ডারটি নিয়ে সাহায্য প্রয়োজন। অর্ডার আইডি: ${order.id}`
                : `Hello, I need help with my diamond top-up order. Order ID: ${order.id}`;
              const whatsappSupportUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(supportMsg)}`;

              return (
                <div 
                  key={order.id} 
                  className="bg-[#161B22] border border-white/10 hover:border-orange-500/20 rounded-2xl p-4 sm:p-5 transition-all duration-300 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-orange-400 bg-orange-500/5 border border-orange-500/10 px-2 py-0.5 rounded">
                        {order.paymentMethod}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 select-all font-bold tracking-wide flex items-center space-x-1.5 bg-[#0D1117] border border-white/5 px-2.5 py-0.5 rounded">
                        <span>ID: {order.id}</span>
                        <button 
                          onClick={() => copyToClipboard(order.id)} 
                          className="hover:text-orange-400 text-slate-500 focus:outline-none"
                          title="Copy ID"
                        >
                          {copiedId === order.id ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-sm sm:text-base font-extrabold text-slate-200">
                        {order.diamonds} {language === 'bn' ? 'ডায়মন্ড' : 'Diamonds'}
                        <span className="text-xs text-slate-400 font-normal ml-1.5">
                          ({language === 'bn' ? 'প্লেয়ার আইডি:' : 'Player UID:'} <span className="font-mono font-bold text-orange-300">{order.playerId}</span>)
                        </span>
                      </h4>
                      <p className="text-slate-500 text-[11px] font-medium flex items-center space-x-1">
                        <Calendar className="w-3 h-3 shrink-0" />
                        <span>{formattedDate}</span>
                      </p>
                    </div>

                    {order.adminNotes && (
                      <div className="bg-[#0D1117] border border-white/5 rounded-lg p-2.5 mt-2">
                        <span className="text-[9px] uppercase tracking-wider font-bold text-slate-500 block">
                          {language === 'bn' ? 'এডমিন নোটস' : 'Admin Notes'}
                        </span>
                        <span className="text-xs text-slate-300 font-medium leading-relaxed block">
                          {order.adminNotes}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Actions & Status Column */}
                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-3 border-t md:border-t-0 border-slate-800 pt-3 md:pt-0 shrink-0">
                    <div className="text-left md:text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-500 block">
                        {language === 'bn' ? 'পেমেন্ট মূল্য' : 'Price BDT'}
                      </span>
                      <span className="text-base font-extrabold text-amber-400 font-sans">
                        ৳{order.price}
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {getStatusBadge(order.status)}

                      <a 
                        href={whatsappSupportUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-emerald-400 border border-slate-800 rounded-lg transition-all"
                        title={language === 'bn' ? 'হেল্প নিন' : 'Get Help'}
                      >
                        <MessageSquare className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. REFUND POLICY INFO BOX */}
      <div className="bg-[#161B22]/60 border border-white/5 rounded-2xl p-5 flex items-start space-x-3 text-xs text-slate-400">
        <HelpCircle className="w-5 h-5 text-orange-400/75 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-slate-300">
            {language === 'bn' ? 'ডেলিভারি সংক্রান্ত নোটিশ' : 'Delivery Information'}
          </p>
          <p className="leading-relaxed">
            {language === 'bn'
              ? 'আপনার অর্ডার পেন্ডিং থাকা অবস্থায় পেমেন্ট ভেরিফাই করা হচ্ছে। যাচাইকরণ সম্পন্ন হলে স্ট্যাটাস "Verified" হবে এবং ৫-১০ মিনিটের মধ্যে স্ট্যাটাস "Delivered" দেখাবে। অতিরিক্ত তথ্যের জন্য নিচে হোয়াটসঅ্যাপ বাটন চাপুন।'
              : 'While pending, your payment is being validated. Once checked, it transitions to "Verified" and diamonds are top-up delivered inside 5-10 minutes. Click the support icon for any query.'
            }
          </p>
        </div>
      </div>
    </div>
  );
};
