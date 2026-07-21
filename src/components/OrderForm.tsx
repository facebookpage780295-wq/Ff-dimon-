import React, { useState } from 'react';
import { useLanguage } from './LanguageContext';
import { DiamondPackage, AppSetting } from '../types';
import { PackageList } from './PackageList';
import { UserProfile } from '../lib/db';
import { 
  User, 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  Copy, 
  Check, 
  CreditCard, 
  PhoneCall, 
  Hash, 
  Loader2, 
  CheckCircle,
  TrendingUp,
  MessageSquare,
  Wallet
} from 'lucide-react';

interface OrderFormProps {
  packages: DiamondPackage[];
  settings: AppSetting;
  selectedPackage: DiamondPackage | null;
  setSelectedPackage: (pkg: DiamondPackage | null) => void;
  onSubmitOrder: (orderData: {
    playerId: string;
    packageId: string;
    diamonds: number;
    price: number;
    paymentMethod: 'bKash' | 'Nagad' | 'Rocket' | 'Wallet';
    senderNumber: string;
    transactionId: string;
    customerPhone?: string;
    customerEmail?: string;
  }) => Promise<string | null>;
  currentUserEmail?: string;
  currentUserPhone?: string;
  userProfile?: UserProfile | null;
  onRefreshProfile?: () => Promise<void>;
  onLoginClick?: () => void;
}

export const OrderForm: React.FC<OrderFormProps> = ({
  packages,
  settings,
  selectedPackage,
  setSelectedPackage,
  onSubmitOrder,
  currentUserEmail = '',
  currentUserPhone = '',
  userProfile = null,
  onRefreshProfile,
  onLoginClick,
}) => {
  const { t, language } = useLanguage();
  const [playerId, setPlayerId] = useState('');
  const [paymentCategory, setPaymentCategory] = useState<'wallet' | 'direct'>(userProfile ? 'wallet' : 'direct');
  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad' | 'Rocket' | 'Wallet'>(userProfile ? 'Wallet' : 'bKash');
  const [senderNumber, setSenderNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [customerPhone, setCustomerPhone] = useState(currentUserPhone);
  const [customerEmail, setCustomerEmail] = useState(currentUserEmail);
  
  // UI states
  const [showUidGuide, setShowUidGuide] = useState(false);
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successOrderId, setSuccessOrderId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync state when userProfile shifts (login / logout)
  React.useEffect(() => {
    if (userProfile) {
      setPaymentCategory('wallet');
      setPaymentMethod('Wallet');
    } else {
      setPaymentCategory('direct');
      setPaymentMethod('bKash');
    }
  }, [userProfile]);

  // Copy number helper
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

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Strict Login Validation
    if (!userProfile) {
      setErrorMessage(language === 'bn' ? 'অর্ডার করতে আপনাকে অবশ্যই লগইন করতে হবে।' : 'You must log in to place an order.');
      if (onLoginClick) onLoginClick();
      return;
    }

    // Validations
    if (!playerId.trim()) {
      setErrorMessage(language === 'bn' ? 'দয়া করে আপনার প্লেয়ার আইডি (UID) দিন।' : 'Please enter your Player ID (UID).');
      return;
    }
    if (playerId.length < 5 || isNaN(Number(playerId))) {
      setErrorMessage(language === 'bn' ? 'সঠিক প্লেয়ার আইডি (UID) দিন (শুধুমাত্র সংখ্যা)।' : 'Please enter a valid numeric Player ID (UID).');
      return;
    }
    if (!selectedPackage) {
      setErrorMessage(language === 'bn' ? 'দয়া করে একটি ডায়মন্ড প্যাকেজ সিলেক্ট করুন।' : 'Please select a diamond package.');
      return;
    }
    if (paymentMethod === 'Wallet') {
      if (!userProfile) {
        setErrorMessage(language === 'bn' ? 'ওয়ালেট ব্যালেন্স দিয়ে কিনতে দয়া করে লগইন করুন।' : 'Please log in to purchase using wallet balance.');
        return;
      }
      const balance = userProfile.balance || 0;
      if (balance < selectedPackage.price) {
        setErrorMessage(language === 'bn' ? 'আপনার ওয়ালেটে পর্যাপ্ত ব্যালেন্স নেই। দয়া করে টাকা লোড করুন।' : 'Insufficient wallet balance. Please add money first.');
        return;
      }
    } else {
      if (!senderNumber.trim()) {
        setErrorMessage(language === 'bn' ? 'টাকা পাঠানোর মোবাইল নম্বরটি দিন।' : 'Please enter your sender mobile number.');
        return;
      }
      if (senderNumber.length < 11 || isNaN(Number(senderNumber))) {
        setErrorMessage(language === 'bn' ? 'সঠিক ১১-ডিজিটের মোবাইল নম্বর দিন।' : 'Please enter a valid 11-digit mobile number.');
        return;
      }
      if (!transactionId.trim()) {
        setErrorMessage(language === 'bn' ? 'পেমেন্ট ট্রানজেকশন আইডি (TrxID) দিন।' : 'Please enter the Transaction ID.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const isWallet = paymentMethod === 'Wallet';
      const orderId = await onSubmitOrder({
        playerId: playerId.trim(),
        packageId: selectedPackage.id,
        diamonds: selectedPackage.diamonds + (selectedPackage.bonus || 0),
        price: selectedPackage.price,
        paymentMethod,
        senderNumber: isWallet ? 'Wallet' : senderNumber.trim(),
        transactionId: isWallet ? `WALLET_PAID_${Date.now()}` : transactionId.trim().toUpperCase(),
        customerPhone: customerPhone.trim() || undefined,
        customerEmail: customerEmail.trim() || undefined,
      });

      if (orderId) {
        setSuccessOrderId(orderId);
        // Refresh balance after wallet purchase
        if (isWallet && onRefreshProfile) {
          await onRefreshProfile();
        }
        // Reset form
        setPlayerId('');
        setSenderNumber('');
        setTransactionId('');
        setSelectedPackage(null);
      } else {
        setErrorMessage(language === 'bn' ? 'অর্ডার সাবমিট করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।' : 'Failed to submit order. Please try again.');
      }
    } catch (err) {
      console.error(err);
      const isInsufficient = err instanceof Error && err.message.toLowerCase().includes('insufficient');
      if (isInsufficient) {
        setErrorMessage(language === 'bn' ? 'আপনার ওয়ালেটে পর্যাপ্ত ব্যালেন্স নেই।' : 'Insufficient wallet balance.');
      } else {
        setErrorMessage(language === 'bn' ? 'সার্ভার ত্রুটি! আবার চেষ্টা করুন।' : 'Server error! Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // If order was successfully placed
  if (successOrderId) {
    const whatsappLink = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
      language === 'bn' 
        ? `হ্যালো, আমি FF Diamond Top-up BD-তে একটি টপ-আপ করেছি। আমার অর্ডার আইডি: ${successOrderId} এবং প্লেয়ার আইডি: ${playerId}`
        : `Hello, I placed a top-up on FF Diamond Top-up BD. My Order ID: ${successOrderId} and Player UID: ${playerId}`
    )}`;

    return (
      <div className="bg-slate-900 border border-emerald-500/30 rounded-3xl p-6 md:p-8 text-center max-w-2xl mx-auto shadow-2xl shadow-emerald-500/5 animate-fade-in" id="success-panel">
        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-500/10">
          <CheckCircle className="w-10 h-10 animate-bounce" />
        </div>
        
        <h2 className="text-2xl font-bold text-slate-100 font-sans mb-3">
          {t('orderSuccessTitle')}
        </h2>
        
        <p className="text-slate-300 text-sm md:text-base leading-relaxed mb-6">
          {t('orderSuccessMsg')}
        </p>

        {/* Order ID display box */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row items-center justify-between space-y-3 sm:space-y-0 sm:space-x-4">
          <div className="text-left">
            <span className="text-xs text-slate-400 block font-mono uppercase tracking-wider">Order ID</span>
            <span className="text-lg font-mono font-bold text-orange-400 select-all">{successOrderId}</span>
          </div>
          <button
            onClick={() => copyToClipboard(successOrderId)}
            className="w-full sm:w-auto px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-orange-400 rounded-xl border border-slate-800 text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all"
          >
            {copiedNumber ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">{t('copied')}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>{t('copyId')}</span>
              </>
            )}
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center space-x-2"
          >
            <MessageSquare className="w-4 h-4" />
            <span>{t('whatsappSupport')}</span>
          </a>
          <button
            onClick={() => setSuccessOrderId(null)}
            className="px-6 py-3 bg-slate-950 hover:bg-slate-900 text-slate-300 hover:text-orange-400 rounded-xl text-sm font-semibold border border-slate-800 transition-all flex items-center justify-center"
          >
            {language === 'bn' ? 'নতুন অর্ডার করুন' : 'Place Another Order'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Strict Authentication Banner */}
      {!userProfile && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-3xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg animate-fade-in" id="auth-requirement-banner">
          <div className="flex items-center space-x-4 text-left">
            <div className="p-3 bg-amber-500/20 text-amber-400 rounded-2xl shrink-0">
              <Wallet className="w-6 h-6 animate-pulse" />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-base font-extrabold text-slate-100">
                {language === 'bn' ? 'অর্ডার করতে লগইন করুন' : 'Authentication Required'}
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed max-w-md">
                {language === 'bn' 
                  ? 'ডায়মন্ড টপ-আপ অর্ডার করতে প্রথমে আপনার অ্যাকাউন্টে লগইন অথবা রেজিস্টার করুন।' 
                  : 'You must log in or register your account before you can place any top-up orders.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLoginClick}
            className="px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider transition-all active:scale-95 shrink-0 w-full sm:w-auto shadow-md"
          >
            {language === 'bn' ? 'লগইন / রেজিস্টার' : 'Log In / Register'}
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-500/15 border border-red-500/20 rounded-2xl p-4 text-red-400 text-sm font-semibold flex items-center space-x-2.5 animate-fade-in" id="order-error-message">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleFormSubmit} className="space-y-8" id="order-form">
        {/* STEP 1: CHOOSE PACKAGE */}
        <div className="bg-[#161B22] border border-white/10 rounded-3xl p-6 shadow-2xl" id="step-package">
          <label className="text-base font-bold text-slate-200 flex items-center space-x-2 mb-4">
            <TrendingUp className="w-5 h-5 text-orange-400" />
            <span>{t('selectPackageStep')}</span>
          </label>
          
          <PackageList
            packages={packages}
            selectedPackage={selectedPackage}
            onSelectPackage={(pkg) => {
              if (!userProfile) {
                setErrorMessage(language === 'bn' ? 'অর্ডার করতে আপনাকে অবশ্যই লগইন করতে হবে।' : 'You must log in to place an order.');
                if (onLoginClick) onLoginClick();
                return;
              }
              setSelectedPackage(pkg);
            }}
          />
        </div>

        {/* STEP 2: PLAYER ID */}
        <div className="bg-[#161B22] border border-white/10 rounded-3xl p-6 space-y-4 shadow-2xl" id="step-uid">
          <div className="flex items-start justify-between">
            <label htmlFor="player-id-input" className="text-base font-bold text-slate-200 flex items-center space-x-2">
              <User className="w-5 h-5 text-orange-400" />
              <span>{t('enterUid')}</span>
            </label>
            <button
              type="button"
              onClick={() => setShowUidGuide(!showUidGuide)}
              className="text-xs text-orange-400 hover:text-orange-300 flex items-center space-x-1 font-semibold transition-all focus:outline-none"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>{t('howToFindUid')}</span>
              {showUidGuide ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>

          {/* Input box */}
          <div className="relative">
            <input
              id="player-id-input"
              type="text"
              required
              pattern="[0-9]*"
              inputMode="numeric"
              value={playerId}
              onFocus={() => {
                if (!userProfile) {
                  setErrorMessage(language === 'bn' ? 'অর্ডার করতে আপনাকে অবশ্যই লগইন করতে হবে।' : 'You must log in to place an order.');
                  if (onLoginClick) onLoginClick();
                }
              }}
              onChange={(e) => {
                if (!userProfile) {
                  if (onLoginClick) onLoginClick();
                  return;
                }
                setPlayerId(e.target.value.replace(/\D/g, ''));
              }}
              placeholder={t('uidPlaceholder')}
              className="w-full bg-[#0D1117] border border-white/10 focus:border-orange-500 rounded-xl px-4 py-3.5 text-lg font-mono font-bold text-slate-100 placeholder-slate-600 focus:ring-1 focus:ring-orange-500/40 outline-none transition-all"
            />
          <span className="absolute right-3.5 top-3.5 text-xs text-slate-500 font-mono tracking-widest hidden sm:inline">
            UID
          </span>
        </div>

        {/* Expandable UID guide */}
        {showUidGuide && (
          <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-4 text-xs text-slate-300 leading-relaxed animate-slide-down" id="uid-guide-content">
            <p className="mb-2 font-semibold text-orange-400">{t('howToFindUid')}</p>
            <p>{t('uidInstruction')}</p>
            <div className="mt-3 flex justify-center">
              <div className="border border-slate-800 rounded p-1 bg-slate-900/60 max-w-xs text-center font-mono text-[9px] text-slate-500 select-none">
                {/* Visual simulator representation of a standard game badge */}
                <div className="border-b border-slate-800 pb-1 mb-1 font-bold text-slate-400">FREE FIRE PROFILE</div>
                <div className="text-slate-300 font-bold">GAMER_PRO_BD</div>
                <div className="text-orange-400 font-bold text-xs mt-0.5">UID: 2847194827</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* STEP 3: PAYMENT & SUBMISSION (Only shows after selecting a package to keep it simple and clean) */}
      {selectedPackage && (
        <div className="bg-[#161B22] border border-white/10 rounded-3xl p-6 space-y-6 shadow-2xl animate-fade-in" id="step-payment-section">
          
          {/* Payment Option Selection Header */}
          <div className="space-y-3.5">
            <label className="text-base font-bold text-slate-200 flex items-center space-x-2">
              <CreditCard className="w-5 h-5 text-orange-400" />
              <span>{language === 'bn' ? 'কীভাবে পেমেন্ট করবেন তা সিলেক্ট করুন' : 'Choose How to Pay'}</span>
            </label>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5" id="payment-category-selector">
              {/* Option A: Wallet Balance */}
              <button
                type="button"
                onClick={() => {
                  setPaymentCategory('wallet');
                  setPaymentMethod('Wallet');
                }}
                className={`p-4 rounded-2xl border text-left transition-all duration-200 flex items-start space-x-3.5 ${
                  paymentCategory === 'wallet'
                    ? 'bg-emerald-500/10 border-emerald-500 shadow-lg shadow-emerald-500/5'
                    : 'bg-[#0D1117]/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className={`p-2 rounded-xl mt-0.5 ${paymentCategory === 'wallet' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-950 text-slate-500'}`}>
                  <Wallet className="w-5 h-5" />
                </div>
                <div className="flex-grow space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-200">
                      {language === 'bn' ? 'ওয়ালেট ব্যালেন্স দিয়ে কিনুন' : 'Buy with Wallet Balance'}
                    </span>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                      ৳ Instant
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {language === 'bn' 
                      ? 'আপনার ওয়ালেটের জমা টাকা দিয়ে সরাসরি এবং সাথে সাথে ডায়মন্ড কিনুন।' 
                      : 'Purchase directly and instantly using your deposited wallet balance.'}
                  </p>
                  {userProfile && (
                    <span className="inline-block text-xs text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-lg font-sans mt-1">
                      {language === 'bn' ? `বর্তমান ব্যালেন্স: ৳${userProfile.balance || 0}` : `Wallet Balance: ৳${userProfile.balance || 0}`}
                    </span>
                  )}
                </div>
              </button>

              {/* Option B: Direct Mobile Send Money */}
              <button
                type="button"
                onClick={() => {
                  setPaymentCategory('direct');
                  if (paymentMethod === 'Wallet') {
                    setPaymentMethod('bKash');
                  }
                }}
                className={`p-4 rounded-2xl border text-left transition-all duration-200 flex items-start space-x-3.5 ${
                  paymentCategory === 'direct'
                    ? 'bg-orange-500/10 border-orange-500 shadow-lg shadow-orange-500/5'
                    : 'bg-[#0D1117]/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className={`p-2 rounded-xl mt-0.5 ${paymentCategory === 'direct' ? 'bg-orange-500/20 text-orange-400' : 'bg-slate-950 text-slate-500'}`}>
                  <CreditCard className="w-5 h-5" />
                </div>
                <div className="flex-grow space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-200">
                      {language === 'bn' ? 'বিকাশ / নগদ / রকেট Send Money' : 'Direct Mobile Send Money'}
                    </span>
                    <span className="text-[10px] bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded-full font-bold">
                      Manual
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {language === 'bn' 
                      ? 'আমাদের পার্সোনাল নাম্বারে টাকা পাঠিয়ে অর্ডার সাবমিট করুন।' 
                      : 'Send money to our personal numbers and verify using sender info.'}
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Conditional Subsections based on Option Choice */}
          {paymentCategory === 'wallet' ? (
            /* WALLET OPTION CHOSEN */
            !userProfile ? (
              /* Not logged in wallet auth prompt */
              <div className="bg-[#0D1117]/90 border border-slate-800 rounded-2xl p-6 text-center space-y-4" id="wallet-auth-prompt">
                <div className="w-12 h-12 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full flex items-center justify-center mx-auto">
                  <Wallet className="w-5 h-5" />
                </div>
                <div className="space-y-1.5 max-w-sm mx-auto">
                  <h4 className="font-bold text-slate-200 text-sm">
                    {language === 'bn' ? 'অ্যাকাউন্টে লগইন করুন' : 'Please Log In First'}
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {language === 'bn' 
                      ? 'ওয়ালেট ব্যালেন্স ব্যবহার করতে আপনাকে প্রথমে আপনার অ্যাকাউন্টে লগইন করতে হবে।' 
                      : 'You must be logged in to make a purchase using your live wallet balance.'}
                  </p>
                </div>
                {onLoginClick && (
                  <button
                    type="button"
                    onClick={onLoginClick}
                    className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-extrabold rounded-xl text-xs transition-all active:scale-95"
                  >
                    {language === 'bn' ? 'লগইন / রেজিস্টার করুন' : 'Log In / Register Now'}
                  </button>
                )}
              </div>
            ) : (
              /* Logged in wallet instructions & balance check */
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 sm:p-5 space-y-4 animate-fade-in" id="wallet-payment-info">
                <div className="flex items-center space-x-3 text-emerald-400">
                  <Wallet className="w-6 h-6" />
                  <h4 className="text-sm font-bold">
                    {language === 'bn' ? 'ওয়ালেট ব্যালেন্স দিয়ে পেমেন্ট' : 'Paying via Wallet Balance'}
                  </h4>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
                  {language === 'bn' 
                    ? `আপনি আপনার ওয়ালেট ব্যালেন্স থেকে সরাসরি ডায়মন্ড কিনতে যাচ্ছেন। অর্ডার কনফার্ম করার পর আপনার ওয়ালেট ব্যালেন্স থেকে ${selectedPackage.price} ৳ কেটে নেওয়া হবে।` 
                    : `You are purchasing directly using your wallet balance. After order submission, ${selectedPackage.price} BDT will be automatically deducted from your wallet.`
                  }
                </p>
                <div className="grid grid-cols-2 gap-3 bg-slate-950/60 p-4 rounded-xl border border-white/5 text-xs font-sans">
                  <div className="space-y-1 border-r border-slate-800">
                    <span className="text-slate-400 block">{language === 'bn' ? 'আপনার বর্তমান ব্যালেন্স:' : 'Your Current Balance:'}</span>
                    <span className="text-base font-bold text-slate-100 font-mono">৳{userProfile.balance || 0}</span>
                  </div>
                  <div className="space-y-1 pl-3">
                    <span className="text-slate-400 block">{language === 'bn' ? 'অর্ডারের পর ব্যালেন্স থাকবে:' : 'Remaining Balance:'}</span>
                    <span className={`text-base font-bold font-mono ${((userProfile.balance || 0) - selectedPackage.price) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      ৳{Math.max(0, (userProfile.balance || 0) - selectedPackage.price)}
                    </span>
                  </div>
                </div>
              </div>
            )
          ) : (
            /* DIRECT MOBILE MONEY OPTION CHOSEN */
            <div className="space-y-5 animate-fade-in" id="direct-payment-info">
              {/* Sub-tabs for direct gateways (bKash/Nagad/Rocket) */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-300 block">
                  {language === 'bn' ? 'মোবাইল ব্যাংকিং গেটওয়ে নির্বাচন করুন:' : 'Select Mobile Banking Gateway:'}
                </span>
                <div className="grid grid-cols-3 gap-2.5" id="direct-payment-tabs">
                  {(['bKash', 'Nagad', 'Rocket'] as const).map((method) => {
                    const isActive = paymentMethod === method;
                    let colorClass = '';
                    
                    if (method === 'bKash') {
                      colorClass = isActive ? 'bg-[#e2125f]/15 text-[#e2125f] border-[#e2125f]' : 'hover:border-[#e2125f]/30';
                    } else if (method === 'Nagad') {
                      colorClass = isActive ? 'bg-[#f47321]/15 text-[#f47321] border-[#f47321]' : 'hover:border-[#f47321]/30';
                    } else {
                      colorClass = isActive ? 'bg-[#8c3494]/15 text-[#8c3494] border-[#8c3494]' : 'hover:border-[#8c3494]/30';
                    }

                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`p-2.5 rounded-xl border font-bold text-xs sm:text-sm transition-all duration-200 flex flex-col items-center justify-center space-y-1 ${
                          isActive 
                            ? 'border-2 scale-[1.02] shadow-md shadow-black/40' 
                            : 'bg-[#0D1117] border-white/10 text-slate-400'
                        } ${colorClass}`}
                        id={`btn-payment-${method}`}
                      >
                        <span className="text-sm font-sans tracking-tight">{method}</span>
                        <span className="text-[8px] font-mono opacity-80 uppercase tracking-widest font-normal">
                          Send Money
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Send money step-by-step instructions */}
              <div className="bg-[#0D1117] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-4" id="send-money-instructions">
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans flex items-center space-x-1.5">
                  <span className="inline-block w-2 h-2 bg-orange-400 rounded-full animate-ping shrink-0" />
                  <span>{t('sendMoneyInstructions')}</span>
                </p>

                {/* Number display card */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#1C2128] border border-white/5 p-3.5 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg font-bold text-xs uppercase ${
                      paymentMethod === 'bKash' ? 'bg-[#e2125f]/15 text-[#e2125f]' :
                      paymentMethod === 'Nagad' ? 'bg-[#f47321]/15 text-[#f47321]' :
                      'bg-[#8c3494]/15 text-[#8c3494]'
                    }`}>
                      {paymentMethod}
                    </div>
                    <div>
                      <span className="text-base font-mono font-bold text-slate-100 select-all tracking-wider block">
                        {getGatewayNumber()}
                      </span>
                      <span className="block text-[10px] text-slate-400 font-medium">
                        ({t('personal')})
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => copyToClipboard(getGatewayNumber())}
                    className="px-3.5 py-2 bg-[#0D1117] hover:bg-slate-800 text-slate-300 hover:text-orange-400 border border-white/10 rounded-lg text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all"
                  >
                    {copiedNumber ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">{t('copied')}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{language === 'bn' ? 'নম্বর কপি করুন' : 'Copy Number'}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Cost summary bar */}
                <div className="pt-2 border-t border-slate-850 flex justify-between items-center text-xs text-slate-400 font-semibold">
                  <span>{language === 'bn' ? 'মোট পেমেন্ট পরিমাণ:' : 'Total Payable Amount:'}</span>
                  <span className="text-base font-bold text-amber-400 font-sans">{selectedPackage.price} BDT (৳)</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: PAYMENT VERIFICATION FORM */}
          <div className="space-y-4 pt-2" id="verification-form-fields">
            {paymentMethod !== 'Wallet' ? (
              <>
                <label className="text-base font-bold text-slate-200 flex items-center space-x-2">
                  <PhoneCall className="w-5 h-5 text-orange-400" />
                  <span>{t('paymentDetails')}</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Sender number */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-slate-300">{t('senderNumber')} *</span>
                    <div className="relative">
                      <span className="absolute left-3.5 top-3.5 text-slate-500 font-mono text-xs">+88</span>
                      <input
                        type="text"
                        required
                        pattern="[0-9]*"
                        inputMode="numeric"
                        maxLength={11}
                        value={senderNumber}
                        onChange={(e) => setSenderNumber(e.target.value.replace(/\D/g, ''))}
                        placeholder={t('senderPlaceholder')}
                        className="w-full bg-[#0D1117] border border-white/10 focus:border-orange-500 rounded-xl pl-12 pr-4 py-3 text-sm font-mono font-semibold text-slate-100 placeholder-slate-600 focus:ring-1 focus:ring-orange-500/40 outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Transaction ID */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-slate-300">{t('transactionId')} *</span>
                    <div className="relative">
                      <Hash className="absolute left-3.5 top-3.5 text-slate-500 w-4 h-4" />
                      <input
                        type="text"
                        required
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        placeholder={t('trxIdPlaceholder')}
                        className="w-full bg-[#0D1117] border border-white/10 focus:border-orange-500 rounded-xl pl-10 pr-4 py-3 text-sm font-mono font-semibold text-slate-100 placeholder-slate-600 focus:ring-1 focus:ring-orange-500/40 outline-none transition-all uppercase"
                      />
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <label className="text-base font-bold text-slate-200 flex items-center space-x-2">
                <User className="w-5 h-5 text-orange-400" />
                <span>{language === 'bn' ? 'অর্ডার ট্র্যাকিং কন্টাক্ট' : 'Tracking Contact'}</span>
              </label>
            )}

            {/* Optional Customer Contact for tracking */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-slate-400">
                  {language === 'bn' ? 'আপনার সচল নম্বর (ট্র্যাকিংয়ের জন্য - অপশনাল)' : 'Your Contact Number (for tracking - optional)'}
                </span>
                <input
                  type="text"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder={t('senderPlaceholder')}
                  className="w-full bg-[#0D1117] border border-white/10 focus:border-orange-500 rounded-xl px-4 py-3 text-sm font-mono text-slate-100 placeholder-slate-600 focus:ring-1 focus:ring-orange-500/40 outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-slate-400">
                  {language === 'bn' ? 'আপনার ইমেইল আইডি (অপশনাল)' : 'Your Email ID (optional)'}
                </span>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="e.g. gamer@gmail.com"
                  className="w-full bg-[#0D1117] border border-white/10 focus:border-orange-500 rounded-xl px-4 py-3 text-sm font-mono text-slate-100 placeholder-slate-600 focus:ring-1 focus:ring-orange-500/40 outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Submit & Error display */}
          <div className="pt-2 space-y-4">
            {errorMessage && (
              <div className="p-3 bg-red-500/10 border border-red-500/25 rounded-xl text-xs sm:text-sm text-red-400 font-medium">
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:from-slate-850 disabled:to-slate-800 text-slate-950 disabled:text-slate-500 font-extrabold rounded-2xl text-base transition-all shadow-lg shadow-orange-500/25 flex items-center justify-center space-x-2 active:scale-[0.99] disabled:scale-100 disabled:cursor-not-allowed"
              id="btn-submit-order"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{language === 'bn' ? 'অর্ডার প্রসেস হচ্ছে...' : 'Processing Order...'}</span>
                </>
              ) : (
                <>
                  <span>{t('submitOrder')} ({language === 'bn' ? (selectedPackage.displayName || `${selectedPackage.diamonds} ${t('diamonds')}`) : (selectedPackage.displayNameEn || selectedPackage.displayName || `${selectedPackage.diamonds} Diamonds`)} - {selectedPackage.price} ৳)</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </form>
  </div>
  );
};
