import React, { useState } from 'react';
import { useLanguage } from './LanguageContext';
import { auth } from '../lib/firebase';
import { saveUserProfile, getUserProfile } from '../lib/db';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  signInAnonymously,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  ConfirmationResult
} from 'firebase/auth';
import { X, Mail, Lock, Loader2, User, Phone, Sparkles } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { t, language } = useLanguage();
  const [isSignUp, setIsSignUp] = useState(false);
  const [authMethod, setAuthMethod] = useState<'email' | 'phone'>('email');
  
  // Email Auth State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  
  // Phone Auth State
  const [phoneInput, setPhoneInput] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  // Handle standard Email Submit
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      if (isSignUp) {
        const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        
        if (name.trim()) {
          await updateProfile(credential.user, {
            displayName: name.trim()
          });
        }

        await saveUserProfile(credential.user.uid, name.trim(), email.trim(), phone.trim());
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
      onClose();
    } catch (err: any) {
      console.error(err);
      let msg = err.message;
      if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        msg = language === 'bn' ? 'ভুল ইমেইল অথবা পাসওয়ার্ড!' : 'Incorrect email or password!';
      } else if (err.code === 'auth/email-already-in-use') {
        msg = language === 'bn' ? 'এই ইমেইল আইডি দিয়ে ইতিমধ্যে অ্যাকাউন্ট খোলা হয়েছে।' : 'Email is already registered!';
      } else if (err.code === 'auth/weak-password') {
        msg = language === 'bn' ? 'পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে।' : 'Password must be at least 6 characters.';
      } else if (err.code === 'auth/invalid-email') {
        msg = language === 'bn' ? 'দয়া করে সঠিক ইমেইল আইডি দিন।' : 'Please enter a valid email.';
      } else if (err.code === 'auth/operation-not-allowed') {
        msg = language === 'bn' 
          ? 'ফায়ারবেস কনসোলে Email/Password লগইন সক্রিয় করা নেই।' 
          : 'Email/Password sign-in is not enabled in your Firebase Console.';
      } else {
        msg = language === 'bn' ? 'অ্যাকাউন্টে লগইন করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।' : 'Authentication failed. Please try again.';
      }
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Google Sign-In
  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const profile = await getUserProfile(user.uid);
      if (!profile) {
        await saveUserProfile(
          user.uid,
          user.displayName || 'Gamer',
          user.email || '',
          user.phoneNumber || ''
        );
      }
      onClose();
    } catch (err: any) {
      console.error(err);
      let msg = err.message;
      if (err.code === 'auth/popup-closed-by-user') {
        msg = language === 'bn' ? 'গুগল সাইন-ইন উইন্ডো বন্ধ করা হয়েছে।' : 'Google sign-in window closed.';
      } else if (err.code === 'auth/popup-blocked') {
        msg = language === 'bn' ? 'ব্রাউজার পপআপ ব্লক করেছে! অনুগ্রহ করে পারমিশন দিন।' : 'Browser blocked the popup! Please allow popups.';
      } else {
        msg = language === 'bn' ? 'গুগল দিয়ে লগইন করতে সমস্যা হয়েছে।' : 'Google authentication failed.';
      }
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Anonymous Sign-In
  const handleAnonymousSignIn = async () => {
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const result = await signInAnonymously(auth);
      const user = result.user;
      
      const profile = await getUserProfile(user.uid);
      if (!profile) {
        await saveUserProfile(
          user.uid,
          language === 'bn' ? 'অতিথি গেমার' : 'Guest Gamer',
          'no-email@gamer.com',
          ''
        );
      }
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(language === 'bn' ? 'অতিথি হিসেবে প্রবেশ করতে সমস্যা হয়েছে।' : 'Failed to sign in as guest.');
    } finally {
      setIsLoading(false);
    }
  };

  // Send OTP SMS
  const sendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      let formattedPhone = phoneInput.trim();
      if (!formattedPhone) {
        setErrorMsg(language === 'bn' ? 'মোবাইল নম্বর লিখুন!' : 'Please enter a phone number!');
        setIsLoading(false);
        return;
      }

      // Formatting to Bangladesh E.164
      if (formattedPhone.startsWith('0')) {
        formattedPhone = '+88' + formattedPhone;
      } else if (!formattedPhone.startsWith('+')) {
        formattedPhone = '+88' + formattedPhone;
      }

      // Setup reCAPTCHA
      const container = document.getElementById('recaptcha-container');
      if (!container) {
        throw new Error('reCAPTCHA container element not found');
      }

      const appVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible'
      });

      const confirmation = await signInWithPhoneNumber(auth, formattedPhone, appVerifier);
      setConfirmationResult(confirmation);
      setOtpSent(true);
    } catch (err: any) {
      console.error(err);
      let msg = err.message;
      if (err.code === 'auth/invalid-phone-number') {
        msg = language === 'bn' ? 'অকার্যকর ফোন নম্বর!' : 'Invalid phone number!';
      } else if (err.code === 'auth/too-many-requests') {
        msg = language === 'bn' ? 'অতিরিক্ত ওটিপি চেষ্টার কারণে সাময়িকভাবে বন্ধ করা হয়েছে।' : 'Too many requests. Please try again later.';
      } else {
        msg = language === 'bn' ? 'কোড পাঠাতে ব্যর্থ হয়েছে। নম্বরটি আবার চেক করুন।' : 'Failed to send verification code.';
      }
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Verify OTP SMS Code
  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      if (!confirmationResult) {
        throw new Error('No active verification session.');
      }
      if (!otpCode || otpCode.length < 6) {
        setErrorMsg(language === 'bn' ? 'দয়া করে সঠিক ৬ সংখ্যার ওটিপি দিন।' : 'Please enter the 6-digit OTP.');
        setIsLoading(false);
        return;
      }

      const result = await confirmationResult.confirm(otpCode.trim());
      const user = result.user;

      const profile = await getUserProfile(user.uid);
      if (!profile) {
        await saveUserProfile(
          user.uid,
          language === 'bn' ? 'মোবাইল গেমার' : 'Mobile Gamer',
          '',
          user.phoneNumber || phoneInput
        );
      }
      onClose();
    } catch (err: any) {
      console.error(err);
      let msg = err.message;
      if (err.code === 'auth/invalid-verification-code') {
        msg = language === 'bn' ? 'ভুল ওটিপি (OTP) কোড!' : 'Incorrect OTP code!';
      } else {
        msg = language === 'bn' ? 'ওটিপি যাচাই করতে সমস্যা হয়েছে।' : 'OTP verification failed.';
      }
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in" id="auth-modal-overlay">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl shadow-orange-500/5" id="auth-modal-content">
        
        {/* Invisible Recaptcha Container for Phone Auth */}
        <div id="recaptcha-container" className="hidden"></div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-orange-400 hover:bg-slate-800 rounded-xl transition-all"
          id="btn-close-auth"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Title */}
        <div className="text-center space-y-2 mb-4">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-100 font-sans tracking-wide">
            {isSignUp 
              ? (language === 'bn' ? 'নতুন অ্যাকাউন্ট খুলুন' : 'Create Account')
              : (language === 'bn' ? 'লগইন করুন' : 'Sign In To Account')
            }
          </h2>
          <p className="text-xs text-slate-400">
            {isSignUp
              ? (language === 'bn' ? 'অর্ডার ট্র্যাক ও হিস্ট্রি দেখতে আজই সাইন-আপ করুন' : 'Sign up to track and view your purchase history')
              : (language === 'bn' ? 'আপনার পূর্বে খোলা অ্যাকাউন্ট দিয়ে সাইন-ইন করুন' : 'Sign in using your account credentials')
            }
          </p>
        </div>

        {/* Auth Method Tabs (Only show if not signing up) */}
        {!isSignUp && (
          <div className="flex border-b border-slate-800 mb-5" id="auth-method-tabs">
            <button
              onClick={() => { setAuthMethod('email'); setErrorMsg(null); }}
              className={`flex-1 pb-2.5 text-xs sm:text-sm font-bold border-b-2 transition-all ${
                authMethod === 'email' 
                  ? 'border-orange-500 text-orange-400' 
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {language === 'bn' ? 'ইমেইল লগইন' : 'Email Login'}
            </button>
            <button
              onClick={() => { setAuthMethod('phone'); setErrorMsg(null); }}
              className={`flex-1 pb-2.5 text-xs sm:text-sm font-bold border-b-2 transition-all ${
                authMethod === 'phone' 
                  ? 'border-orange-500 text-orange-400' 
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {language === 'bn' ? 'মোবাইল লগইন' : 'Phone Login'}
            </button>
          </div>
        )}

        {/* Auth forms */}
        {isSignUp || authMethod === 'email' ? (
          /* EMAIL & PASSWORD LOGIN / SIGN UP */
          <form onSubmit={handleEmailSubmit} className="space-y-4">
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
        ) : (
          /* PHONE AUTHENTICATION (SMS OTP) */
          <div className="space-y-4">
            {!otpSent ? (
              /* Step 1: Input phone number */
              <form onSubmit={sendOtp} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300 flex items-center space-x-1.5">
                    <Phone className="w-3.5 h-3.5 text-orange-400" />
                    <span>{language === 'bn' ? 'মোবাইল নম্বর' : 'Mobile Number'}</span>
                  </label>
                  <div className="flex bg-slate-950 border border-slate-800 focus-within:border-orange-500 rounded-xl overflow-hidden transition-all">
                    <div className="bg-slate-900 px-3 py-3 text-sm text-slate-400 border-r border-slate-800 flex items-center font-bold">
                      +88
                    </div>
                    <input
                      type="tel"
                      required
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, ''))}
                      placeholder="e.g. 01712345678"
                      className="w-full bg-transparent px-4 py-3 text-sm text-slate-100 placeholder-slate-600 outline-none"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    {language === 'bn' 
                      ? 'আপনার ১১ ডিজিটের বাংলাদেশী মোবাইল নম্বর দিন।' 
                      : 'Provide your 11-digit Bangladeshi mobile number.'}
                  </p>
                </div>

                {errorMsg && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 font-medium">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:from-slate-800 disabled:to-slate-800 text-slate-950 disabled:text-slate-500 font-bold rounded-xl text-sm transition-all shadow-lg flex items-center justify-center space-x-1.5 active:scale-98"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <span>{language === 'bn' ? 'ভেরিফিকেশন কোড পাঠান' : 'Send OTP Code'}</span>
                  )}
                </button>
              </form>
            ) : (
              /* Step 2: Input OTP code */
              <form onSubmit={verifyOtp} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300 flex items-center space-x-1.5">
                    <Lock className="w-3.5 h-3.5 text-orange-400" />
                    <span>{language === 'bn' ? '৬-ডিজিটের ভেরিফিকেশন কোড' : '6-Digit Verification Code'}</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="e.g. 123456"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:ring-1 focus:ring-orange-500/40 outline-none transition-all tracking-widest text-center font-bold text-lg"
                  />
                  <div className="flex justify-between items-center text-[11px] mt-1.5">
                    <span className="text-amber-500 font-medium">
                      {language === 'bn' ? 'ওটিপি কোড পাঠানো হয়েছে' : 'OTP Code Sent!'}
                    </span>
                    <button
                      type="button"
                      onClick={() => { setOtpSent(false); setOtpCode(''); setErrorMsg(null); }}
                      className="text-orange-400 hover:underline font-bold"
                    >
                      {language === 'bn' ? 'নম্বর পরিবর্তন করুন' : 'Change Number'}
                    </button>
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 font-medium">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:from-slate-800 disabled:to-slate-800 text-slate-950 disabled:text-slate-500 font-bold rounded-xl text-sm transition-all shadow-lg flex items-center justify-center space-x-1.5 active:scale-98"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <span>{language === 'bn' ? 'কোড যাচাই ও লগইন' : 'Verify & Login'}</span>
                  )}
                </button>
              </form>
            )}
          </div>
        )}

        {/* Separator / OR */}
        <div className="relative my-5 flex py-1 items-center" id="social-divider">
          <div className="flex-grow border-t border-slate-800/80"></div>
          <span className="flex-shrink mx-4 text-[11px] font-bold text-slate-500 uppercase tracking-widest bg-slate-900 px-1">
            {language === 'bn' ? 'অথবা' : 'OR'}
          </span>
          <div className="flex-grow border-t border-slate-800/80"></div>
        </div>

        {/* Third Party Auth Options (Google & Anonymous) */}
        <div className="space-y-2.5" id="social-auth-buttons">
          {/* Google Sign-In */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="w-full py-2.5 bg-slate-950 border border-slate-800 hover:bg-slate-800/60 hover:border-slate-700 text-slate-200 hover:text-white text-sm font-semibold rounded-xl flex items-center justify-center space-x-2.5 transition-all active:scale-98"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
            </svg>
            <span>{language === 'bn' ? 'গুগল দিয়ে লগইন করুন' : 'Sign in with Google'}</span>
          </button>

          {/* Anonymous / Guest Sign-In */}
          <button
            type="button"
            onClick={handleAnonymousSignIn}
            disabled={isLoading}
            className="w-full py-2.5 bg-slate-950 border border-slate-800 hover:bg-slate-800/60 hover:border-slate-700 text-slate-200 hover:text-white text-sm font-semibold rounded-xl flex items-center justify-center space-x-2.5 transition-all active:scale-98"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>{language === 'bn' ? 'অতিথি হিসেবে প্রবেশ করুন' : 'Continue as Guest'}</span>
          </button>
        </div>

        {/* Footer: Toggle signup/login */}
        <div className="mt-5 text-center text-xs border-t border-slate-800/60 pt-4 text-slate-400">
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
