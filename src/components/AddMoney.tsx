import React, { useState, useEffect } from 'react';
import { useLanguage } from './LanguageContext';
import { AppSetting, AddMoneyRequest } from '../types';
import { UserProfile, submitAddMoneyRequest, getAddMoneyRequestsByUser } from '../lib/db';
import { User as FirebaseUser } from 'firebase/auth';
import { 
  Wallet, 
  Copy, 
  Check, 
  ArrowUpRight, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  HelpCircle, 
  RefreshCw,
  Plus,
  ArrowRight,
  TrendingUp,
  CreditCard
} from 'lucide-react';

interface AddMoneyProps {
  currentUser: FirebaseUser;
  userProfile: UserProfile | null;
  settings: AppSetting;
  onRefreshProfile: () => Promise<void>;
}

export const AddMoney: React.FC<AddMoneyProps> = ({
  currentUser,
  userProfile,
  settings,
  onRefreshProfile
}) => {
  const { t, language } = useLanguage();
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad' | 'Rocket'>('bKash');
  const [senderNumber, setSenderNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');
  
  // UI states
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [history, setHistory] = useState<AddMoneyRequest[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch request history
  const fetchHistory = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoadingHistory(true);
    try {
      const userRequests = await getAddMoneyRequestsByUser(currentUser.uid);
      setHistory(userRequests);
    } catch (err) {
      console.error('Error fetching Add Money history:', err);
    } finally {
      setLoadingHistory(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [currentUser]);

  // Copy helper
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedNumber(true);
    setTimeout(() => setCopiedNumber(false), 2000);
  };

  // Get active gateway number
  const getGatewayNumber = () => {
    switch (paymentMethod) {
      case 'bKash': return settings.bkashNumber;
      case 'Nagad': return settings.nagadNumber;
      case 'Rocket': return settings.rocketNumber;
      default: return '';
    }
  };

  const handleAddMoneySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const numericAmount = Number(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setErrorMsg(language === 'bn' ? 'সঠিক টাকার পরিমাণ দিন।' : 'Please enter a valid amount.');
      return;
    }
    if (numericAmount < 10) {
      setErrorMsg(language === 'bn' ? 'সর্বনিম্ন ১০ টাকা লোড করা যাবে।' : 'Minimum deposit amount is ৳10.');
      return;
    }
    if (!senderNumber.trim() || senderNumber.length < 11 || isNaN(Number(senderNumber))) {
      setErrorMsg(language === 'bn' ? 'সঠিক ১১-ডিজিটের মোবাইল নম্বর দিন।' : 'Please enter a valid 11-digit sender mobile number.');
      return;
    }
    if (!transactionId.trim()) {
      setErrorMsg(language === 'bn' ? 'ট্রানজেকশন আইডি (TrxID) দিন।' : 'Please enter the transaction ID.');
      return;
    }

    setIsSubmitting(true);
    try {
      await submitAddMoneyRequest(
        currentUser.uid,
        userProfile?.name || currentUser.displayName || 'Gamer',
        currentUser.email || '',
        numericAmount,
        paymentMethod,
        senderNumber.trim(),
        transactionId.trim().toUpperCase()
      );

      setSuccessMsg(language === 'bn' ? 'টাকা এড করার রিকোয়েস্ট সফলভাবে পাঠানো হয়েছে! এডমিন যাচাই করে আপনার ওয়ালেটে টাকা যুক্ত করে দেবেন।' : 'Add Money request sent successfully! Admin will verify and add the balance to your wallet shortly.');
      setAmount('');
      setSenderNumber('');
      setTransactionId('');
      
      // Refresh list & profile
      fetchHistory();
      onRefreshProfile();
    } catch (err) {
      console.error(err);
      setErrorMsg(language === 'bn' ? 'রিকোয়েস্ট পাঠাতে সমস্যা হয়েছে। দয়া করে আবার চেষ্টা করুন।' : 'Failed to submit request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: AddMoneyRequest['status']) => {
    switch (status) {
      case 'Pending':
        return (
          <span className="inline-flex items-center space-x-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
            <Clock className="w-3 h-3" />
            <span>{language === 'bn' ? 'পেন্ডিং' : 'Pending'}</span>
          </span>
        );
      case 'Approved':
        return (
          <span className="inline-flex items-center space-x-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
            <CheckCircle2 className="w-3 h-3" />
            <span>{language === 'bn' ? 'অনুমোদিত' : 'Approved'}</span>
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center space-x-1 bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
            <XCircle className="w-3 h-3" />
            <span>{language === 'bn' ? 'বাতিল' : 'Rejected'}</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in" id="add-money-view">
      {/* 1. HERO BALANCE BANNER */}
      <div className="bg-[#161B22] border border-white/10 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-3xl rounded-full pointer-events-none" />
        
        <div className="flex items-center space-x-4 relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/10">
            <Wallet className="w-7 h-7" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">
              {language === 'bn' ? 'আপনার ওয়ালেট ব্যালেন্স' : 'Your Wallet Balance'}
            </span>
            <span className="text-3xl md:text-4xl font-extrabold text-emerald-400 font-sans tracking-tight">
              ৳{userProfile?.balance !== undefined ? userProfile.balance : 0}
            </span>
          </div>
        </div>

        <button
          onClick={() => {
            fetchHistory(true);
            onRefreshProfile();
          }}
          disabled={refreshing}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/30 text-xs text-slate-300 hover:text-emerald-400 font-bold rounded-xl flex items-center space-x-1.5 transition-all self-stretch md:self-auto justify-center z-10"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-400' : ''}`} />
          <span>{language === 'bn' ? 'ব্যালেন্স আপডেট করুন' : 'Refresh Balance'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* 2. REQUEST DEPOSIT FORM (7 cols) */}
        <div className="lg:col-span-7 bg-[#161B22] border border-white/10 rounded-3xl p-6 md:p-8 space-y-6">
          <h3 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
            <Plus className="w-5 h-5 text-emerald-400" />
            <span>{language === 'bn' ? 'টাকা লোড করুন' : 'Load Wallet Balance'}</span>
          </h3>

          {/* Steps Helper Info */}
          <div className="bg-[#0D1117] border border-white/5 p-4 rounded-2xl text-xs text-slate-400 space-y-2.5">
            <div className="flex items-start space-x-2">
              <span className="w-5 h-5 bg-orange-500/10 border border-orange-500/20 text-orange-400 rounded-full flex items-center justify-center shrink-0 font-bold font-mono text-[10px]">১</span>
              <p className="leading-relaxed">
                {language === 'bn' 
                  ? 'নিচে আপনার পেমেন্ট গেটওয়ে সিলেক্ট করে অফিসিয়াল ওয়ালেট নম্বরটি কপি করুন।' 
                  : 'Select your gateway below and copy our official personal wallet number.'}
              </p>
            </div>
            <div className="flex items-start space-x-2">
              <span className="w-5 h-5 bg-orange-500/10 border border-orange-500/20 text-orange-400 rounded-full flex items-center justify-center shrink-0 font-bold font-mono text-[10px]">২</span>
              <p className="leading-relaxed">
                {language === 'bn' 
                  ? 'আপনার বিকাশ, নগদ বা রকেট অ্যাপে গিয়ে "Send Money" অপশন ব্যবহার করে টাকা পাঠান।' 
                  : 'Open your bKash, Nagad or Rocket app and "Send Money" to our number.'}
              </p>
            </div>
            <div className="flex items-start space-x-2">
              <span className="w-5 h-5 bg-orange-500/10 border border-orange-500/20 text-orange-400 rounded-full flex items-center justify-center shrink-0 font-bold font-mono text-[10px]">৩</span>
              <p className="leading-relaxed">
                {language === 'bn' 
                  ? 'টাকা পাঠানোর পর নিচের ফর্মে সঠিক ট্রানজেকশন আইডি এবং টাকার পরিমাণ দিয়ে সাবমিট করুন।' 
                  : 'After a successful payment, fill the form with sender mobile, amount and TrxID.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleAddMoneySubmit} className="space-y-4">
            {/* Payment Method Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                {language === 'bn' ? 'পেমেন্ট গেটওয়ে নির্বাচন করুন' : 'Select Payment Gateway'}
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(['bKash', 'Nagad', 'Rocket'] as const).map((method) => {
                  const getColors = () => {
                    if (paymentMethod !== method) return 'bg-[#0D1117] hover:bg-[#12161E] border-white/5 text-slate-400';
                    switch (method) {
                      case 'bKash': return 'bg-pink-500/10 text-pink-400 border-pink-500/30 ring-2 ring-pink-500/10';
                      case 'Nagad': return 'bg-orange-500/10 text-orange-400 border-orange-500/30 ring-2 ring-orange-500/10';
                      case 'Rocket': return 'bg-violet-500/10 text-violet-400 border-violet-500/30 ring-2 ring-violet-500/10';
                    }
                  };

                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`py-3 px-2 rounded-2xl border text-xs sm:text-sm font-bold flex flex-col items-center justify-center gap-1.5 transition-all duration-200 ${getColors()}`}
                    >
                      <CreditCard className="w-5 h-5" />
                      <span>{method}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Merchant Gateway Number Display */}
            <div className="bg-[#0D1117] border border-white/5 p-4 rounded-2xl flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider flex items-center space-x-1">
                  <span className={`w-1.5 h-1.5 rounded-full ${paymentMethod === 'bKash' ? 'bg-pink-500' : paymentMethod === 'Nagad' ? 'bg-orange-500' : 'bg-violet-500'}`} />
                  <span>FF TopUp {paymentMethod} (Personal)</span>
                </span>
                <span className="text-base sm:text-lg font-extrabold text-slate-200 block font-mono select-all">
                  {getGatewayNumber()}
                </span>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(getGatewayNumber())}
                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-xs font-bold rounded-xl border border-white/5 hover:border-emerald-500/30 text-slate-300 hover:text-emerald-400 flex items-center space-x-1.5 transition-all"
              >
                {copiedNumber ? <Check className="w-3.5 h-3.5 text-emerald-400 animate-scale-up" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedNumber ? (language === 'bn' ? 'কপি হয়েছে' : 'Copied') : (language === 'bn' ? 'কপি করুন' : 'Copy Number')}</span>
              </button>
            </div>

            {/* Inputs Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  {language === 'bn' ? 'টাকার পরিমাণ (BDT)' : 'Amount (BDT)'}
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">৳</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g. 500"
                    className="w-full pl-8 pr-4 py-3 bg-[#0D1117] border border-white/5 focus:border-emerald-500/40 rounded-2xl text-sm font-bold text-slate-200 outline-none transition-all placeholder:text-slate-600 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  {language === 'bn' ? 'টাকা পাঠানোর মোবাইল নম্বর' : 'Sender Mobile Number'}
                </label>
                <input
                  type="tel"
                  value={senderNumber}
                  onChange={(e) => setSenderNumber(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full px-4 py-3 bg-[#0D1117] border border-white/5 focus:border-emerald-500/40 rounded-2xl text-sm font-bold text-slate-200 outline-none transition-all placeholder:text-slate-600 font-mono"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                {language === 'bn' ? 'পেমেন্ট ট্রানজেকশন আইডি (TrxID)' : 'Transaction ID (TrxID)'}
              </label>
              <input
                type="text"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="e.g. AHN3JKS98A"
                className="w-full px-4 py-3 bg-[#0D1117] border border-white/5 focus:border-emerald-500/40 rounded-2xl text-sm font-bold text-slate-200 outline-none transition-all placeholder:text-slate-600 uppercase font-mono tracking-wider"
                required
              />
            </div>

            {/* Notifications */}
            {successMsg && (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl text-xs flex items-start space-x-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <p>{successMsg}</p>
              </div>
            )}
            {errorMsg && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl text-xs flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <p>{errorMsg}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:from-emerald-900 disabled:to-teal-900 text-slate-950 font-extrabold rounded-2xl text-sm sm:text-base transition-all shadow-lg shadow-emerald-500/10 flex items-center justify-center space-x-2 active:scale-[0.98]"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  <span>{language === 'bn' ? 'রিকোয়েস্ট সাবমিট করা হচ্ছে...' : 'Submitting Request...'}</span>
                </>
              ) : (
                <>
                  <span>{language === 'bn' ? 'ওয়ালেটে টাকা লোড করুন' : 'Confirm Deposit'}</span>
                  <ArrowRight className="w-4 h-4 text-slate-950" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* 3. DEPOSIT TRANSACTIONS HISTORY (5 cols) */}
        <div className="lg:col-span-5 bg-[#161B22] border border-white/10 rounded-3xl p-6 md:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              <span>{language === 'bn' ? 'টাকা লোডের ইতিহাস' : 'Deposit Requests'}</span>
            </h3>
            <span className="text-xs font-mono font-bold bg-[#0D1117] text-slate-400 border border-white/5 px-2 py-0.5 rounded-full">
              {history.length}
            </span>
          </div>

          {loadingHistory ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-[#0D1117] border border-white/5 rounded-2xl p-4 animate-pulse flex justify-between gap-4">
                  <div className="space-y-2 flex-grow">
                    <div className="h-3.5 bg-slate-800 rounded w-1/3" />
                    <div className="h-2.5 bg-slate-800 rounded w-1/2" />
                  </div>
                  <div className="h-6 bg-slate-800 rounded w-16" />
                </div>
              ))}
            </div>
          ) : history.length === 0 ? (
            <div className="text-center text-slate-500 py-10 space-y-3 border border-dashed border-white/5 rounded-2xl">
              <Wallet className="w-10 h-10 mx-auto text-slate-700" />
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-slate-400">
                  {language === 'bn' ? 'কোনো লেনদেন নেই' : 'No history found'}
                </p>
                <p className="text-[10px] text-slate-600 max-w-xs mx-auto">
                  {language === 'bn' ? 'আপনার পেমেন্ট লোড রিকোয়েস্টগুলো এখানে জমা থাকবে।' : 'Your previous wallet load requests will be listed here.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5 max-h-[480px] overflow-y-auto pr-1">
              {history.map((req) => {
                const reqDate = req.createdAt instanceof Date 
                  ? req.createdAt.toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US', {
                      dateStyle: 'short',
                      timeStyle: 'short'
                    })
                  : new Date(req.createdAt).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US', {
                      dateStyle: 'short',
                      timeStyle: 'short'
                    });

                return (
                  <div key={req.id} className="bg-[#0D1117] border border-white/5 rounded-2xl p-4 space-y-2.5 hover:border-emerald-500/10 transition-all">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-emerald-400 font-sans">
                        +৳{req.amount}
                      </span>
                      {getStatusBadge(req.status)}
                    </div>

                    <div className="text-[11px] text-slate-500 space-y-1 font-medium">
                      <div className="flex justify-between">
                        <span>Gateway:</span>
                        <span className="text-slate-300 font-bold">{req.paymentMethod}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Sender:</span>
                        <span className="text-slate-300 font-mono">{req.senderNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>TrxID:</span>
                        <span className="text-slate-300 font-mono tracking-wider uppercase select-all font-bold text-[10px] bg-[#161B22] border border-white/5 px-1 py-0.5 rounded">{req.transactionId}</span>
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span>Time:</span>
                        <span>{reqDate}</span>
                      </div>
                    </div>

                    {req.adminNotes && (
                      <div className="bg-[#161B22]/50 border border-white/5 rounded-lg p-2 text-[10px]">
                        <span className="text-slate-500 font-bold block uppercase tracking-wider mb-0.5">Admin Note:</span>
                        <span className="text-slate-300 block">{req.adminNotes}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
