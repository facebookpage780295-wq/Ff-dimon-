import { useState, useEffect } from 'react';
import { LanguageProvider, useLanguage } from './components/LanguageContext';
import { Header } from './components/Header';
import { OrderForm } from './components/OrderForm';
import { OrderTracking } from './components/OrderTracking';
import { TrustSection } from './components/TrustSection';
import { AdminPanel } from './components/AdminPanel';
import { AuthModal } from './components/AuthModal';
import { UserProfileAndOrders } from './components/UserProfileAndOrders';
import { AddMoney } from './components/AddMoney';
import { BottomNav } from './components/BottomNav';
import { auth } from './lib/firebase';
import { onAuthStateChanged, User as FirebaseUser, signOut } from 'firebase/auth';
import { 
  seedDatabaseIfEmpty, 
  getAppSettings, 
  getPackages, 
  createOrder,
  getUserProfile,
  UserProfile,
  deductUserBalance
} from './lib/db';
import { AppSetting, DiamondPackage } from './types';
import { 
  Flame, 
  MessageSquare, 
  CheckCircle2, 
  Users, 
  ShieldCheck, 
  AlertCircle, 
  Volume2, 
  Sparkles,
  Award,
  BookOpen,
  Wallet,
  User
} from 'lucide-react';

function AppContent() {
  const { t, language } = useLanguage();

  // Active Main Tab
  const [activeTab, setActiveTab] = useState('home');

  // Auth States
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [currentUserProfile, setCurrentUserProfile] = useState<UserProfile | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // App settings & packages loaded dynamically from Firestore
  const [settings, setSettings] = useState<AppSetting | null>(null);
  const [packages, setPackages] = useState<DiamondPackage[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<DiamondPackage | null>(null);
  const [loading, setLoading] = useState(true);

  // Loading config
  useEffect(() => {
    async function initApp() {
      try {
        // Fetch values
        await refreshConfig();
      } catch (err) {
        console.error('Error initializing app:', err);
      } finally {
        setLoading(false);
      }
    }
    initApp();
  }, []);

  // Listen to Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        if (user.email === 'facebookpage780295@gmail.com') {
          setIsAdmin(true);
          try {
            // Admin logged in - seed database if it's currently empty
            await seedDatabaseIfEmpty();
            // Reload settings and packages in case they were just seeded
            await refreshConfig();
          } catch (err) {
            console.error('Error seeding on admin login:', err);
          }
        } else {
          setIsAdmin(false);
        }

        try {
          const profile = await getUserProfile(user.uid);
          setCurrentUserProfile(profile);
        } catch (err) {
          console.error('Error loading user profile:', err);
        }
      } else {
        setIsAdmin(false);
        setCurrentUserProfile(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const refreshConfig = async () => {
    try {
      const [appSettings, activePackages] = await Promise.all([
        getAppSettings(),
        getPackages()
      ]);
      setSettings(appSettings);
      setPackages(activePackages);
    } catch (err) {
      console.error(err);
    }
  };

  const refreshUserProfile = async () => {
    if (currentUser) {
      try {
        const profile = await getUserProfile(currentUser.uid);
        setCurrentUserProfile(profile);
      } catch (err) {
        console.error('Error refreshing user profile:', err);
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOrderSubmit = async (orderData: any) => {
    try {
      if (orderData.paymentMethod === 'Wallet') {
        if (!currentUser) {
          throw new Error('You must be logged in to pay with wallet.');
        }
        await deductUserBalance(currentUser.uid, orderData.price);
        await refreshUserProfile();
      }

      const fullOrderData = {
        ...orderData,
        userId: currentUser?.uid || undefined
      };
      const orderId = await createOrder(fullOrderData);
      return orderId;
    } catch (err) {
      console.error('Failed to save order in Firestore:', err);
      throw err; // throw error so the form shows the precise validation/error message (e.g., Insufficient balance)
    }
  };

  if (loading || !settings) {
    return (
      <div className="min-h-screen bg-[#0A0D14] flex flex-col items-center justify-center space-y-3" id="loading-screen">
        <div className="p-3 bg-orange-500/10 text-orange-500 border border-orange-500/20 rounded-2xl animate-pulse">
          <Flame className="w-10 h-10 animate-bounce" />
        </div>
        <span className="text-sm font-semibold text-slate-300 font-sans animate-pulse">
          Loading Garena Servers...
        </span>
      </div>
    );
  }

  const defaultWhatsappUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    language === 'bn' 
      ? 'হ্যালো! আমি ডায়মন্ড টপ-আপ ওয়েবসাইট সম্পর্কে জানতে চাই।' 
      : 'Hello! I would like to know more about the Diamond Top-Up website.'
  )}`;

  return (
    <div className="min-h-screen bg-[#0A0D14] text-slate-100 flex flex-col selection:bg-orange-500 selection:text-slate-950 font-sans pb-24" id="app-root-layout">
      
      {/* Notice Banner Ticker */}
      {settings.noticeBanner && (
        <div className="bg-gradient-to-r from-orange-500/10 to-amber-500/10 border-b border-orange-500/20 text-orange-400 py-2.5 px-4 shadow-md font-semibold text-xs sm:text-sm" id="ticker-banner">
          <div className="max-w-7xl mx-auto flex items-center space-x-2">
            <Volume2 className="w-4 h-4 shrink-0 animate-pulse" />
            <div className="overflow-hidden relative w-full h-5">
              <div className="absolute whitespace-nowrap animate-[marquee_25s_linear_infinite] hover:pause">
                {settings.noticeBanner}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Live Balance Top Bar */}
      {currentUser && (
        <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent border-b border-emerald-500/20 text-emerald-400 py-2 px-4 shadow-sm text-xs sm:text-sm font-semibold" id="top-live-balance-bar">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="font-sans font-bold tracking-wide">
                {language === 'bn' 
                  ? `আপনার লাইভ ওয়ালেট ব্যালেন্স: ৳${currentUserProfile?.balance ?? 0}` 
                  : `Your Live Wallet Balance: ৳${currentUserProfile?.balance ?? 0}`}
              </span>
            </div>
            <button 
              onClick={() => setActiveTab('add_money')}
              className="text-[10px] sm:text-xs bg-emerald-500 hover:bg-emerald-600 hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] text-slate-950 font-black px-3 py-1 rounded-lg transition-all active:scale-95 flex items-center space-x-1"
            >
              <span>{language === 'bn' ? 'টাকা যোগ করুন' : 'Load Money'}</span>
              <span className="font-bold">+</span>
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onLoginClick={() => setIsAuthModalOpen(true)}
        onLogoutClick={handleLogout}
        isAdmin={isAdmin || currentUser?.email === 'facebookpage780295@gmail.com'}
        balance={currentUserProfile?.balance ?? 0}
      />

      {/* Main Container */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10" id="main-content-section">
        {activeTab === 'home' && (
          <div className="space-y-10 animate-fade-in" id="tab-home">
            
            {/* Core Order & Package Bento split layout */}
            <div className="grid grid-cols-1 lg:grid-cols-1 gap-10" id="main-order-section">
              {/* Order Form and Bundle selection */}
              <div className="p-0 border-0" id="order-form-container-box">
                <OrderForm
                  packages={packages}
                  settings={settings}
                  selectedPackage={selectedPackage}
                  setSelectedPackage={setSelectedPackage}
                  onSubmitOrder={handleOrderSubmit}
                  currentUserEmail={currentUser?.email || undefined}
                  currentUserPhone={currentUserProfile?.phone || undefined}
                  userProfile={currentUserProfile}
                  onRefreshProfile={refreshUserProfile}
                  onLoginClick={() => setIsAuthModalOpen(true)}
                />
              </div>
            </div>

            {/* Quick guide section embedded on homepage bottom */}
            <div className="bg-[#161B22]/50 border border-white/10 rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4" id="home-guide-panel">
              <div className="flex items-center space-x-3.5">
                <div className="p-2.5 bg-orange-500/10 text-orange-400 rounded-xl">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-200">{language === 'bn' ? 'কীভাবে অর্ডার করতে হয় জানতে চান?' : 'Want to know how to place an order?'}</h3>
                  <p className="text-xs text-slate-400">{language === 'bn' ? 'আমাদের সহজ গাইড ও নিয়মাবলী পড়ুন' : 'Read our simple guide and order instructions'}</p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('guide')}
                className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-orange-400 hover:text-orange-300 font-bold rounded-xl text-xs border border-slate-800 transition-all shrink-0 w-full sm:w-auto text-center"
              >
                {t('guide')} →
              </button>
            </div>

            {/* Promotional Banner Hero */}
            <div className="relative bg-[#161B22]/85 backdrop-blur-md border border-white/10 rounded-3xl p-6 sm:p-10 overflow-hidden shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6" id="hero-banner">
              {/* Abstract decorative orange/amber glowing gradients */}
              <div className="absolute -top-12 -left-12 w-48 h-48 bg-orange-500/10 blur-3xl rounded-full -z-10" />
              <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-amber-500/10 blur-3xl rounded-full -z-10" />

              <div className="space-y-4 max-w-2xl text-center md:text-left">
                <div className="inline-flex items-center space-x-1.5 bg-orange-500/10 text-orange-400 border border-orange-500/20 px-3 py-1 rounded-full text-xs font-bold font-sans uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                  <span>{language === 'bn' ? '১০০% নিরাপদ ও ইনস্ট্যান্ট' : '100% Safe & Fast'}</span>
                </div>
                
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-50 font-display tracking-tight leading-tight">
                  {language === 'bn' ? (
                    <>
                      সরাসরি ইউআইডি দিয়ে <span className="bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-400 bg-clip-text text-transparent">ডায়মন্ড টপ-আপ</span> করুন
                    </>
                  ) : (
                    <>
                      Top-Up <span className="bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-400 bg-clip-text text-transparent">Free Fire Diamonds</span> Instantly
                    </>
                  )}
                </h1>

                <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
                  {language === 'bn' 
                    ? 'বাংলাদেশের সবচেয়ে বিশ্বস্ত রিসেলার প্ল্যাটফর্ম। কোনো আইডি পাসওয়ার্ডের প্রয়োজন নেই, শুধু প্লেয়ার আইডি দিয়ে ৫ মিনিটে ডায়মন্ড ডেলিভারি নিন।' 
                    : 'The most trusted diamond reseller service in Bangladesh. No password required. Just provide your Free Fire Player UID and get diamonds inside 5 minutes.'
                  }
                </p>

                {/* Features inline list */}
                <div className="flex flex-wrap justify-center md:justify-start gap-y-2 gap-x-4 pt-2 text-xs text-slate-400 font-semibold">
                  <div className="flex items-center space-x-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{language === 'bn' ? 'বিকাশ, নগদ, রকেট' : 'bKash, Nagad, Rocket'}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{language === 'bn' ? '১০ সেকেন্ডে পেমেন্ট সাবমিশন' : 'Quick Payment Submission'}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{language === 'bn' ? '২৪/৭ কাস্টমার সাপোর্ট' : '24/7 Support'}</span>
                  </div>
                </div>
              </div>

              {/* Game Badge Style Widget on Right */}
              <div className="bg-[#0D1117] border border-white/5 p-5 rounded-2xl flex flex-col items-center justify-center text-center space-y-3 shrink-0 w-full sm:w-64 shadow-xl" id="hero-badge-widget">
                <div className="relative">
                  <div className="p-4 bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded-full">
                    <Award className="w-10 h-10 animate-pulse" />
                  </div>
                </div>
                <div>
                  <span className="text-sm font-extrabold text-slate-200 block uppercase font-mono tracking-wider">Trusted Reseller</span>
                  <span className="text-xs text-slate-400">{language === 'bn' ? '১ লক্ষ+ সফল অর্ডার ডেলিভারি' : 'Over 100K+ successful orders'}</span>
                </div>
                {/* Micro statistic */}
                <div className="w-full bg-[#161B22] border border-white/5 p-2 rounded-xl flex justify-around text-xs font-semibold">
                  <div>
                    <span className="block text-emerald-400 text-sm font-bold font-sans">99.8%</span>
                    <span className="text-[9px] text-slate-500 uppercase">{language === 'bn' ? 'সফল রেট' : 'Success Rate'}</span>
                  </div>
                  <div className="border-r border-slate-800" />
                  <div>
                    <span className="block text-orange-400 text-sm font-bold font-sans">5 Min</span>
                    <span className="text-[9px] text-slate-500 uppercase">{language === 'bn' ? 'গড় ডেলিভারি' : 'Avg Delivery'}</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

        {activeTab === 'track' && (
          <div className="animate-fade-in" id="tab-track">
            <OrderTracking />
          </div>
        )}

        {activeTab === 'guide' && (
          <div className="animate-fade-in" id="tab-guide">
            <TrustSection settings={settings} />
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="animate-fade-in" id="tab-profile">
            {currentUser ? (
              <UserProfileAndOrders 
                currentUser={currentUser}
                userProfile={currentUserProfile}
                settings={settings}
              />
            ) : (
              <div className="max-w-md mx-auto bg-[#161B22] border border-white/10 rounded-3xl p-8 text-center space-y-5 shadow-2xl my-10" id="profile-login-prompt">
                <div className="w-16 h-16 bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded-full flex items-center justify-center mx-auto animate-bounce">
                  <User className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-slate-100">{language === 'bn' ? 'আমার প্রোফাইল' : 'My Profile'}</h3>
                  <p className="text-sm text-slate-400">
                    {language === 'bn' 
                      ? 'আপনার প্রোফাইল, ওয়ালেট ব্যালেন্স এবং পূর্বের অর্ডারের তালিকা দেখতে লগইন করুন।' 
                      : 'Please log in to view your profile, wallet balance, and previous orders.'}
                  </p>
                </div>
                <button
                  onClick={() => setIsAuthModalOpen(true)}
                  className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-extrabold rounded-2xl text-sm transition-all shadow-lg shadow-orange-500/20 active:scale-95"
                >
                  {language === 'bn' ? 'লগইন / সাইনআপ করুন' : 'Login / Signup'}
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'add_money' && (
          <div className="animate-fade-in" id="tab-add_money">
            {currentUser ? (
              <AddMoney 
                currentUser={currentUser}
                userProfile={currentUserProfile}
                settings={settings}
                onRefreshProfile={refreshUserProfile}
              />
            ) : (
              <div className="max-w-md mx-auto bg-[#161B22] border border-white/10 rounded-3xl p-8 text-center space-y-5 shadow-2xl my-10" id="add-money-login-prompt">
                <div className="w-16 h-16 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto animate-bounce">
                  <Wallet className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-slate-100">{language === 'bn' ? 'ওয়ালেটে টাকা এড করুন' : 'Load Wallet'}</h3>
                  <p className="text-sm text-slate-400">
                    {language === 'bn' 
                      ? 'বিকাশ, নগদ বা রকেট দিয়ে সহজে ওয়ালেট টাকা লোড করতে দয়া করে লগইন করুন।' 
                      : 'Please log in to load money into your wallet via bKash, Nagad, or Rocket.'}
                  </p>
                </div>
                <button
                  onClick={() => setIsAuthModalOpen(true)}
                  className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-extrabold rounded-2xl text-sm transition-all shadow-lg shadow-orange-500/20 active:scale-95"
                >
                  {language === 'bn' ? 'লগইন / সাইনআপ করুন' : 'Login / Signup'}
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'admin' && (
          <div className="animate-fade-in" id="tab-admin">
            <AdminPanel 
              currentUserEmail={currentUser?.email || undefined} 
              onSettingsUpdated={refreshConfig} 
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#0A0D14] border-t border-white/5 py-8 text-center text-slate-500 text-xs mt-16" id="app-footer-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          
          {/* Support items */}
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-slate-400 font-semibold" id="footer-links">
            <a href={defaultWhatsappUrl} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 flex items-center space-x-1">
              <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
              <span>WhatsApp Support</span>
            </a>
            <span className="hidden sm:inline text-slate-800">|</span>
            <button onClick={() => setActiveTab('guide')} className="hover:text-orange-400">
              {t('refundTitle')}
            </button>
            <span className="hidden sm:inline text-slate-800">|</span>
            <button onClick={() => setActiveTab('guide')} className="hover:text-orange-400">
              {t('guide')}
            </button>
          </div>

          <p className="max-w-md mx-auto text-slate-600 font-normal leading-relaxed">
            {language === 'bn' 
              ? 'এটি একটি বিশ্বস্ত ফ্রি ফায়ার ডায়মন্ড রিসেলার সার্ভিস। আমরা কাস্টমারের দেওয়া প্লেয়ার আইডিতে সফলতার সাথে ডায়মন্ড ডেলিভারি করি।' 
              : 'This is a trusted third-party Free Fire reseller shop. We deliver gaming credits directly into player accounts safely and securely.'
            }
          </p>

          <div className="pt-2 border-t border-slate-900/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px]" id="footer-legal">
            <span className="font-mono">
              © {new Date().getFullYear()} FF Diamond Top-up BD. All Rights Reserved.
            </span>
            <span className="text-slate-600 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-orange-500/40" />
              <span>Secured by Firebase Cloud Platform</span>
            </span>
          </div>

        </div>
      </footer>

      {/* Fixed Mobile-first Bottom Navigation Bar */}
      <BottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        isAdmin={isAdmin || currentUser?.email === 'facebookpage780295@gmail.com'}
        onLoginClick={() => setIsAuthModalOpen(true)}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
