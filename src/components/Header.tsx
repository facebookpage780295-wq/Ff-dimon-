import React from 'react';
import { useLanguage } from './LanguageContext';
import { Gamepad2, Search, HelpCircle, Shield, LogIn, LogOut, Globe, User } from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: FirebaseUser | null;
  onLoginClick: () => void;
  onLogoutClick: () => void;
  isAdmin: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onLoginClick,
  onLogoutClick,
  isAdmin,
}) => {
  const { language, setLanguage, t } = useLanguage();

  return (
    <header className="sticky top-0 z-50 bg-[#161B22]/85 border-b border-white/10 backdrop-blur-md shadow-xl" id="app-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div 
            className="flex items-center space-x-2 cursor-pointer group" 
            onClick={() => setActiveTab('home')}
            id="logo-container"
          >
            <div className="p-2 bg-gradient-to-br from-orange-500 to-amber-500 rounded-lg shadow-lg shadow-orange-500/30 group-hover:scale-105 transition-transform duration-300">
              <Gamepad2 className="w-6 h-6 text-slate-950 font-bold" />
            </div>
            <div>
              <span className="text-xl font-bold bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-400 bg-clip-text text-transparent tracking-wide font-sans">
                {t('brandName')}
              </span>
              <div className="text-[10px] text-orange-400 font-mono tracking-widest uppercase -mt-1 hidden sm:block">
                Direct UID Top-Up BD
              </div>
            </div>
          </div>

          {/* Navigation Links - Desktop */}
          <nav className="hidden md:flex space-x-1" id="desktop-nav">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-1.5 ${
                activeTab === 'home'
                  ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20 shadow-[0_0_15px_rgba(249,115,22,0.1)]'
                  : 'text-slate-400 hover:text-orange-400 hover:bg-slate-900'
              }`}
              id="nav-home"
            >
              <Gamepad2 className="w-4 h-4" />
              <span>{t('home')}</span>
            </button>

            <button
              onClick={() => setActiveTab('track')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-1.5 ${
                activeTab === 'track'
                  ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20 shadow-[0_0_15px_rgba(249,115,22,0.1)]'
                  : 'text-slate-400 hover:text-orange-400 hover:bg-slate-900'
              }`}
              id="nav-track"
            >
              <Search className="w-4 h-4" />
              <span>{t('trackOrder')}</span>
            </button>

            <button
              onClick={() => setActiveTab('guide')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-1.5 ${
                activeTab === 'guide'
                  ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20 shadow-[0_0_15px_rgba(249,115,22,0.1)]'
                  : 'text-slate-400 hover:text-orange-400 hover:bg-slate-900'
              }`}
              id="nav-guide"
            >
              <HelpCircle className="w-4 h-4" />
              <span>{t('guide')}</span>
            </button>

            {isAdmin && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-1.5 border ${
                  activeTab === 'admin'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.1)]'
                    : 'bg-amber-500/5 text-amber-400 border-amber-500/20 hover:bg-amber-500/10'
                }`}
                id="nav-admin"
              >
                <Shield className="w-4 h-4" />
                <span>{t('admin')}</span>
              </button>
            )}
          </nav>

          {/* Quick Actions (Language, Auth) */}
          <div className="flex items-center space-x-3" id="quick-actions">
            {/* Language Toggle */}
            <div className="flex bg-slate-900 rounded-lg p-0.5 border border-slate-800" id="lang-toggle-container">
              <button
                onClick={() => setLanguage('bn')}
                className={`px-2 py-1 rounded text-xs font-semibold flex items-center space-x-1 transition-all ${
                  language === 'bn'
                    ? 'bg-orange-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-orange-400'
                }`}
                id="lang-bn"
              >
                <span>বাং</span>
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 rounded text-xs font-semibold flex items-center space-x-1 transition-all ${
                  language === 'en'
                    ? 'bg-orange-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-orange-400'
                }`}
                id="lang-en"
              >
                <span>EN</span>
              </button>
            </div>

            {/* User Auth */}
            {currentUser ? (
              <div className="flex items-center space-x-2" id="user-profile">
                <span className="hidden lg:inline text-xs text-slate-300 bg-slate-900 border border-slate-800 px-2 py-1.5 rounded-lg flex items-center space-x-1">
                  <User className="w-3.5 h-3.5 text-orange-400" />
                  <span className="truncate max-w-[120px]">
                    {currentUser.email || currentUser.phoneNumber || t('welcome')}
                  </span>
                </span>
                <button
                  onClick={onLogoutClick}
                  className="p-2 md:px-3 md:py-2 bg-slate-900 text-slate-400 hover:text-orange-400 hover:bg-slate-800 rounded-lg border border-slate-800 text-sm transition-all duration-200 flex items-center space-x-1"
                  title={t('logout')}
                  id="btn-logout"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden md:inline">{t('logout')}</span>
                </button>
              </div>
            ) : (
              <button
                onClick={onLoginClick}
                className="px-3 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-bold rounded-lg text-sm transition-all duration-200 flex items-center space-x-1.5 shadow-lg shadow-orange-500/20 active:scale-95"
                id="btn-login"
              >
                <LogIn className="w-4 h-4" />
                <span>{t('login')}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Navigation - Mobile Drawer/Bar */}
      <div className="md:hidden flex justify-around bg-slate-950 border-t border-slate-900 py-2.5 px-2" id="mobile-nav">
        <button
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center space-y-0.5 text-[10px] font-medium transition-all ${
            activeTab === 'home' ? 'text-orange-400' : 'text-slate-400 hover:text-orange-400'
          }`}
          id="mobile-nav-home"
        >
          <Gamepad2 className="w-5 h-5" />
          <span>{t('home')}</span>
        </button>

        <button
          onClick={() => setActiveTab('track')}
          className={`flex flex-col items-center space-y-0.5 text-[10px] font-medium transition-all ${
            activeTab === 'track' ? 'text-orange-400' : 'text-slate-400 hover:text-orange-400'
          }`}
          id="mobile-nav-track"
        >
          <Search className="w-5 h-5" />
          <span>{t('trackOrder')}</span>
        </button>

        <button
          onClick={() => setActiveTab('guide')}
          className={`flex flex-col items-center space-y-0.5 text-[10px] font-medium transition-all ${
            activeTab === 'guide' ? 'text-orange-400' : 'text-slate-400 hover:text-orange-400'
          }`}
          id="mobile-nav-guide"
        >
          <HelpCircle className="w-5 h-5" />
          <span>{t('guide')}</span>
        </button>

        {isAdmin && (
          <button
            onClick={() => setActiveTab('admin')}
            className={`flex flex-col items-center space-y-0.5 text-[10px] font-medium transition-all ${
              activeTab === 'admin' ? 'text-amber-400 font-bold' : 'text-slate-400 hover:text-orange-400'
            }`}
            id="mobile-nav-admin"
          >
            <Shield className="w-5 h-5" />
            <span>{t('admin')}</span>
          </button>
        )}
      </div>
    </header>
  );
};
