import React, { useState } from 'react';
import { useLanguage } from './LanguageContext';
import { DiamondPackage } from '../types';
import { Gem, Gift, Sparkles, Crown, Award, Zap } from 'lucide-react';

interface PackageListProps {
  packages: DiamondPackage[];
  selectedPackage: DiamondPackage | null;
  onSelectPackage: (pkg: DiamondPackage) => void;
}

export const PackageList: React.FC<PackageListProps> = ({
  packages,
  selectedPackage,
  onSelectPackage,
}) => {
  const { t, language } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'diamonds' | 'membership' | 'levelup' | 'evo'>('all');

  // Filter packages based on category
  const filteredPackages = packages.filter((pkg) => {
    const cat = pkg.category || 'diamonds';
    if (selectedCategory === 'all') return true;
    return cat === selectedCategory;
  });

  const categories = [
    { id: 'all', label: t('allCategories') },
    { id: 'diamonds', label: t('diamondsCategory') },
    { id: 'membership', label: t('membershipCategory') },
    { id: 'levelup', label: t('levelupCategory') },
    { id: 'evo', label: t('evoCategory') },
  ] as const;

  return (
    <div className="space-y-6" id="package-list-wrapper">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-orange-400 animate-pulse" />
          <h2 className="text-xl font-bold text-slate-100 font-sans tracking-wide">
            {t('selectPackage')}
          </h2>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-1.5 bg-[#161B22] p-1 rounded-2xl border border-white/5" id="category-tabs">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all duration-200 ${
                selectedCategory === cat.id
                  ? 'bg-orange-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4" id="packages-grid">
        {filteredPackages.map((pkg) => {
          const isSelected = selectedPackage?.id === pkg.id;
          const hasDiscount = pkg.originalPrice && pkg.originalPrice > pkg.price;
          const discountPct = hasDiscount 
            ? Math.round(((pkg.originalPrice! - pkg.price) / pkg.originalPrice!) * 100)
            : 0;

          // Render icon based on category
          const renderIcon = () => {
            const cat = pkg.category || 'diamonds';
            switch (cat) {
              case 'membership':
                return <Crown className={`w-10 h-10 transition-transform ${isSelected ? 'text-orange-400 scale-110' : 'text-amber-400'}`} />;
              case 'levelup':
                return <Award className={`w-10 h-10 transition-transform ${isSelected ? 'text-orange-400 scale-110' : 'text-purple-400'}`} />;
              case 'evo':
                return <Zap className={`w-10 h-10 transition-transform ${isSelected ? 'text-orange-400 scale-110' : 'text-rose-400'}`} />;
              default:
                return <Gem className={`w-10 h-10 transition-transform ${isSelected ? 'text-orange-400 scale-110' : 'text-cyan-400'}`} />;
            }
          };

          return (
            <div
              key={pkg.id}
              onClick={() => onSelectPackage(pkg)}
              className={`relative cursor-pointer rounded-2xl overflow-hidden transition-all duration-300 transform hover:-translate-y-1 flex flex-col justify-between ${
                isSelected
                  ? 'bg-gradient-to-br from-orange-500/20 to-orange-600/10 border-2 border-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.2)]'
                  : 'bg-[#1C2128] border border-white/5 hover:border-orange-500/45 hover:bg-orange-500/[0.02]'
              }`}
              id={`package-card-${pkg.id}`}
            >
              {/* Badges container */}
              <div className="absolute top-2 left-2 right-2 flex justify-between items-start z-10">
                {/* Discount Badge */}
                {hasDiscount ? (
                  <span className="bg-red-500/95 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-md shadow-md animate-pulse">
                    {discountPct}% {t('discount')}
                  </span>
                ) : <span />}

                {/* Custom Label Tag */}
                {pkg.tag && (
                  <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md shadow-md tracking-wider ${
                    pkg.tag.toLowerCase().includes('hot') 
                      ? 'bg-orange-500 text-slate-950' 
                      : pkg.tag.toLowerCase().includes('popular')
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-indigo-500 text-white'
                  }`}>
                    {pkg.tag}
                  </span>
                )}
              </div>

              {/* Diamond representation */}
              <div className="pt-8 pb-4 flex flex-col items-center justify-center space-y-3 px-3">
                <div className="relative">
                  <div className={`p-4 rounded-full transition-colors ${
                    isSelected ? 'bg-orange-500/10' : 'bg-slate-800/40'
                  }`}>
                    {renderIcon()}
                  </div>
                  {/* Subtle light aura for selected pack */}
                  {isSelected && (
                    <div className="absolute inset-0 bg-orange-400/20 blur-xl rounded-full -z-10" />
                  )}
                </div>

                <div className="text-center w-full px-1">
                  <span className="text-sm sm:text-base font-extrabold text-slate-50 font-sans tracking-tight block leading-snug min-h-[2.5rem] flex items-center justify-center">
                    {language === 'bn' 
                      ? (pkg.displayName || `${pkg.diamonds} ${t('diamonds')}`) 
                      : (pkg.displayNameEn || pkg.displayName || `${pkg.diamonds} ${t('diamonds')}`)}
                  </span>
                  
                  {pkg.displayName && (
                    <span className="inline-flex items-center space-x-1 text-[11px] text-cyan-400 font-bold bg-cyan-500/10 px-2 py-0.5 rounded-full mt-1.5">
                      <Gem className="w-3 h-3 text-cyan-400" />
                      <span>{pkg.diamonds} {t('diamonds')}</span>
                    </span>
                  )}
                  
                  {!pkg.displayName && (
                    <span className="block text-xs text-orange-400 font-semibold uppercase tracking-wider mt-0.5">
                      {t('diamonds')}
                    </span>
                  )}
                </div>
              </div>

              {/* Price Tag & Footer */}
              <div className={`p-3 text-center border-t transition-all ${
                isSelected 
                  ? 'bg-orange-500/10 border-orange-500/30' 
                  : 'bg-[#161B22] border-white/5'
              }`}>
                {/* Regular price comparison */}
                {hasDiscount && (
                  <div className="text-[11px] text-slate-400 line-through mb-0.5">
                    {pkg.originalPrice} ৳
                  </div>
                )}
                
                <div className="text-lg font-extrabold text-amber-400 font-sans">
                  {pkg.price} ৳
                </div>

                {/* Bonus label */}
                {pkg.bonus && pkg.bonus > 0 ? (
                  <div className="mt-1 flex items-center justify-center text-[10px] font-bold text-emerald-400 space-x-0.5 bg-emerald-500/5 py-0.5 rounded border border-emerald-500/10">
                    <Gift className="w-3 h-3" />
                    <span>+{pkg.bonus} {t('bonus')}</span>
                  </div>
                ) : (
                  <div className="h-4" /> /* empty placeholder */
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
