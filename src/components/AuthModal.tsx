import React, { useState } from 'react';
import { useLanguage } from './LanguageContext';
import { auth } from '../lib/firebase';
import { saveUserProfile } from '../lib/db';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { X, Mail, Lock, Loader2, User, Phone } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { t, language } = useLanguage();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      if (isSignUp) {
        // Register user
        const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        
        // Update profile
        if (name.trim()) {
          await updateProfile(credential.user, {
            displayName: name.trim()
          });
        }

        // Save profile in Firestore with phone number
        await saveUserProfile(credential.user.uid, name.trim(), email.trim(), phone.trim());
      } else {
        // Login user
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
      onClose();
    } catch (err: any) {
      console.error(err);
      let msg = err.message;
      if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        msg = language === 'bn' ? 'ভুল ইমেইল অথবা পাসওয়ার্ড!' : 'Incorrect email or password!';
      } else if (err.code === 'auth/email-already-in-use') {
        msg = language === 'bn' ? 'এই ইমেইল আইডি দিয়ে ইতিমধ্যে অ্যাকাউন্ট খোলা হয়েছে।' : 'Email is already registered!';
      } else if (err.code === 'auth/weak-password') {
        msg = language === 'bn' ? 'পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে।' : 'Password must be at least 6 characters.';
      } else if (err.code === 'auth/invalid-email') {
        msg = language === 'bn' ? 'দয়া করে সঠিক ইমেইল আইডি দিন।' : 'Please enter a valid email.';
      } else if (err.code === 'auth/operation-not-allowed') {
        msg = language === 'bn' 
          ? 'ফায়ারবেস কনসোলে Email/Password লগইন সক্রিয় করা নেই। দয়া করে Firebase Console -> Authentication -> Sign-in method এ গিয়ে Email/Password সক্রিয় করুন।' 
          : 'Email/Password sign-in is not enabled in your Firebase Console. Please go to Firebase Console -> Authentication -> Sign-in method and enable Email/Password.';
      } else {
        msg = language === 'bn' ? 'অ্যাকাউন্টে লগইন করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।' : 'Authentication failed. Please try again.';
      }
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in" id="auth-modal-overlay">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl shadow-orange-500/5" id="auth-modal-content">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-orange-400 hover:bg-slate-800 rounded-xl transition-all"
          id="btn-close-auth"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Title */}
        <div className="text-center space-y-2 mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-100 font-sans tracking-wide">
            {isSignUp 
              ? (language === 'bn' ? 'নতুন অ্যাকাউন্ট খুলুন' : 'Create Account')
              : (language === 'bn' ? 'লগইন করুন' : 'Sign In To Account')
            }
          </h2>
          <p className="text-xs text-slate-400">
            {isSignUp
              ? (language === 'bn' ? 'অর্ডার ট্র্যাক ও হিস্ট্রি দেখতে আজই সাইন-আপ করুন' : 'Sign up to track and view your purchase history')
              : (language === 'bn' ? 'আপনার পূর্বে খোলা অ্যাকাউন্ট দিয়ে সাইন-ইন করুন' : 'Sign in using your email and password')
            }
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name (Sign Up only) */}
          {isSignUp && (
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300 flex items-center space-x-1.5">
                <User className="w-3.5 h-3.5 text-orange-400" />
                <span>{language === 'bn' ? 'পূর্ণ নাম' : 'Full Name'}</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Shakib Al Hasan"
                className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:ring-1 focus:ring-orange-500/40 outline-none transition-all"
              />
            </div>
          )}

          {/* Phone Number (Sign Up only) */}
          {isSignUp && (
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300 flex items-center space-x-1.5">
                <Phone className="w-3.5 h-3.5 text-orange-400" />
                <span>{language === 'bn' ? 'ফোন নম্বর' : 'Phone Number'}</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 01712345678"
                className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:ring-1 focus:ring-orange-500/40 outline-none transition-all"
              />
            </div>
          )}

          {/* Email */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300 flex items-center space-x-1.5">
              <Mail className="w-3.5 h-3.5 text-orange-400" />
              <span>{language === 'bn' ? 'ইমেইল এড্রেস' : 'Email Address'}</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. gamer@gmail.com"
              className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:ring-1 focus:ring-orange-500/40 outline-none transition-all"
            />
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300 flex items-center space-x-1.5">
              <Lock className="w-3.5 h-3.5 text-orange-400" />
              <span>{language === 'bn' ? 'পাসওয়ার্ড' : 'Password'}</span>
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:ring-1 focus:ring-orange-500/40 outline-none transition-all"
            />
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 font-medium">
              {errorMsg}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:from-slate-800 disabled:to-slate-800 text-slate-950 disabled:text-slate-500 font-bold rounded-xl text-sm transition-all shadow-lg flex items-center justify-center space-x-1.5 active:scale-98"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <span>{isSignUp ? (language === 'bn' ? 'নিবন্ধন করুন' : 'Sign Up') : t('login')}</span>
            )}
          </button>
        </form>

        {/* Footer: Toggle signup/login */}
        <div className="mt-6 text-center text-xs border-t border-slate-800/60 pt-4 text-slate-400">
          {isSignUp ? (
            <>
              <span>{language === 'bn' ? 'ইতিমধ্যে অ্যাকাউন্ট আছে?' : 'Already have an account?'} </span>
              <button
                type="button"
                onClick={() => { setErrorMsg(null); setIsSignUp(false); }}
                className="text-orange-400 hover:underline font-bold"
              >
                {language === 'bn' ? 'লগইন করুন' : 'Sign In'}
              </button>
            </>
          ) : (
            <>
              <span>{language === 'bn' ? 'কোনো অ্যাকাউন্ট নেই?' : "Don't have an account?"} </span>
              <button
                type="button"
                onClick={() => { setErrorMsg(null); setIsSignUp(true); }}
                className="text-orange-400 hover:underline font-bold"
              >
                {language === 'bn' ? 'রেজিস্টার করুন' : 'Register Now'}
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
};
