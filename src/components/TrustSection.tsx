import React from 'react';
import { useLanguage } from './LanguageContext';
import { AppSetting } from '../types';
import { 
  ShieldCheck, 
  HelpCircle, 
  Phone, 
  MessageSquare, 
  Clock, 
  FileText, 
  AlertTriangle,
  Flame,
  CheckCircle2
} from 'lucide-react';

interface TrustSectionProps {
  settings: AppSetting;
}

export const TrustSection: React.FC<TrustSectionProps> = ({ settings }) => {
  const { t, language } = useLanguage();

  const steps = [
    {
      title: t('step1Title'),
      desc: t('step1Desc'),
      icon: <HelpCircle className="w-6 h-6 text-orange-400" />
    },
    {
      title: t('step2Title'),
      desc: t('step2Desc'),
      icon: <Clock className="w-6 h-6 text-amber-400" />
    },
    {
      title: t('step3Title'),
      desc: t('step3Desc'),
      icon: <ShieldCheck className="w-6 h-6 text-emerald-400" />
    }
  ];

  const whatsappLink = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    language === 'bn' 
      ? "হ্যালো! আমি ডায়মন্ড টপ-আপ ওয়েবসাইট সম্পর্কে জানতে চাই।" 
      : "Hello! I would like to know more about the Diamond Top-Up website."
  )}`;

  return (
    <div className="space-y-12 max-w-4xl mx-auto" id="trust-section-container">
      {/* 1. Step by step instructions */}
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-2 bg-orange-500/10 text-orange-400 rounded-full border border-orange-500/20 mb-2">
            <Flame className="w-5 h-5 animate-bounce" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 font-sans tracking-wide">
            {t('guideTitle')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            {language === 'bn' ? 'মাত্র ৩টি সহজ ধাপে সরাসরি ইউআইডি টপ-আপ সম্পন্ন করুন' : 'Complete your direct UID top-up in just 3 simple steps'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="guide-steps-grid">
          {steps.map((step, idx) => (
            <div 
              key={idx}
              className="bg-[#161B22] border border-white/10 rounded-2xl p-5 space-y-4 hover:border-orange-500/10 transition-all duration-300"
              id={`guide-step-${idx}`}
            >
              <div className="p-3 bg-[#0D1117] border border-white/5 rounded-xl w-fit">
                {step.icon}
              </div>
              <div className="space-y-2">
                <h3 className="text-base font-bold text-slate-200">
                  {step.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Customer support block */}
      <div className="bg-gradient-to-br from-[#161B22] to-[#0D1117] border border-white/10 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl" id="support-banner">
        <div className="space-y-3 text-center md:text-left max-w-xl">
          <div className="inline-flex items-center space-x-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-xs font-bold font-sans">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
            <span>{language === 'bn' ? 'সাপোর্ট সক্রিয় আছে' : 'Support Active'}</span>
          </div>
          <h3 className="text-xl md:text-2xl font-bold text-slate-100 font-sans">
            {t('supportTitle')}
          </h3>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
            {t('supportDesc')}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto" id="support-buttons">
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center space-x-2 w-full sm:w-auto active:scale-95"
            id="btn-whatsapp-support"
          >
            <MessageSquare className="w-4 h-4" />
            <span>{t('whatsappSupport')}</span>
          </a>
        </div>
      </div>

      {/* 3. Refund / Cancellation policy */}
      <div className="bg-[#161B22]/50 border border-white/10 rounded-2xl p-6 md:p-8 space-y-4" id="refund-policy-section">
        <div className="flex items-center space-x-2 text-red-400">
          <AlertTriangle className="w-5 h-5" />
          <h3 className="text-base font-bold text-slate-200">
            {t('refundTitle')}
          </h3>
        </div>

        <div className="text-xs sm:text-sm text-slate-400 space-y-2 leading-relaxed">
          {t('refundDesc').split('\n').map((line, idx) => (
            <div key={idx} className="flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-slate-600 mt-0.5 shrink-0" />
              <span>{line}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
