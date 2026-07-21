import React from 'react';
import { useLanguage } from './LanguageContext';
import { Gamepad2, Search, Wallet, User, Shield } from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: FirebaseUser | null;
  isAdmin: boolean;
  onLoginClick: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  isAdmin,
  onLoginClick,
}) => {
  const { language, t } = useLanguage();

  const navItems = [
    {
      id: 'home',
      label: language === 'bn' ? 'হোম' : 'Home',
      icon: Gamepad2,
    },
    {
      id: 'track',
      label: language === 'bn' ? 'অর্ডার ট্র্যাক' : 'Track Order',
      icon: Search,
    },
    {
      id: 'add_money',
      label: language === 'bn' ? 'টাকা লোড' : 'Add Money',
      icon: Wallet,
      highlight: true,
    },
    {
      id: 'profile',
      label: language === 'bn' ? 'প্রোফাইল' : 'Profile',
      icon: User,
    },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#161B22]/95 border-t border-white/10 backdrop-blur-md px-2 py-2 shadow-[0_-8px_30px_rgb(0,0,0,0.5)] md:py-3" id="bottom-navigation-bar">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          if (item.id === 'profile' && !currentUser) {
            // Clicking profile if not logged in triggers login or active profile view
          }

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center relative py-1 px-3 rounded-2xl transition-all duration-200 active:scale-90 ${
                item.highlight 
                  ? isActive 
                    ? 'text-orange-400 font-bold scale-105' 
                    : 'text-emerald-400 font-bold hover:text-emerald-300'
                  : isActive
                    ? 'text-orange-400 font-bold scale-105'
                    : 'text-slate-400 hover:text-orange-400'
              }`}
              id={`bottom-nav-item-${item.id}`}
            >
              <div className={`relative p-1.5 rounded-xl transition-all duration-200 ${
                item.highlight 
                  ? isActive 
                    ? 'bg-orange-500/10 border border-orange-500/20 shadow-lg shadow-orange-500/10' 
                    : 'bg-emerald-500/10 border border-emerald-500/20 shadow-lg shadow-emerald-500/10'
                  : isActive
                    ? 'bg-orange-500/10 border border-orange-500/20'
                    : 'border border-transparent'
              }`}>
                <Icon className={`w-5.5 h-5.5 ${item.highlight && !isActive ? 'animate-pulse' : ''}`} />
              </div>
              <span className="text-[10px] tracking-tight font-medium mt-1 font-sans">
                {item.label}
              </span>
              
              {/* Micro dot indicator for active tab */}
              {isActive && (
                <span className="absolute bottom-0 w-1 h-1 bg-orange-400 rounded-full animate-fade-in" />
              )}
            </button>
          );
        })}

        {/* Admin panel quick entry if user is admin */}
        {isAdmin && (
          <button
            onClick={() => setActiveTab('admin')}
            className={`flex flex-col items-center justify-center relative py-1 px-3 rounded-2xl transition-all duration-200 active:scale-90 ${
              activeTab === 'admin'
                ? 'text-amber-300 font-bold scale-105'
                : 'text-amber-500 hover:text-amber-400'
            }`}
            id="bottom-nav-item-admin"
          >
            <div className={`p-1.5 rounded-xl border transition-all duration-200 ${
              activeTab === 'admin'
                ? 'bg-amber-500/20 border-amber-500/30 shadow-lg shadow-amber-500/10'
                : 'bg-amber-500/5 border-amber-500/10'
            }`}>
              <Shield className="w-5.5 h-5.5" />
            </div>
            <span className="text-[10px] tracking-tight font-medium mt-1 font-sans">
              {language === 'bn' ? 'এডমিন' : 'Admin'}
            </span>
            {activeTab === 'admin' && (
              <span className="absolute bottom-0 w-1 h-1 bg-amber-400 rounded-full animate-fade-in" />
            )}
          </button>
        )}
      </div>
    </div>
  );
};
