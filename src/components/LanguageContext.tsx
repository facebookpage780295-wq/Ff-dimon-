import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'bn' | 'en';

interface Translations {
  [key: string]: {
    bn: string;
    en: string;
  };
}

export const translations: Translations = {
  // Navigation & Header
  brandName: { bn: "ফ্রি ফায়ার ডায়মন্ড টপ-আপ", en: "Free Fire Diamond Top-Up" },
  home: { bn: "হোম", en: "Home" },
  trackOrder: { bn: "অর্ডার ট্র্যাক", en: "Track Order" },
  guide: { bn: "গাইড ও হেল্প", en: "Guide & Help" },
  admin: { bn: "এডমিন প্যানেল", en: "Admin Panel" },
  profile: { bn: "প্রোফাইল ও অর্ডার", en: "Profile & Orders" },
  login: { bn: "লগইন", en: "Login" },
  logout: { bn: "লগআউট", en: "Logout" },
  welcome: { bn: "স্বাগতম", en: "Welcome" },
  
  // Notice / Promo
  bannerNotice: { bn: "টপ-আপ চালু আছে। ৫-১০ মিনিটের মধ্যে ডায়মন্ড ডেলিভারি পাবেন!", en: "Top-up is active. Get your diamonds delivered in 5-10 minutes!" },

  // Homepage / Packages
  selectPackage: { bn: "ডায়মন্ড প্যাকেজ সিলেক্ট করুন", en: "Select Diamond Package" },
  instantDelivery: { bn: "সরাসরি প্লেয়ার আইডিতে দ্রুত ডেলিভারি", en: "Instant delivery directly to your Player ID" },
  bdt: { bn: "টাকা", en: "BDT" },
  diamonds: { bn: "ডায়মন্ড", en: "Diamonds" },
  buyNow: { bn: "অর্ডার করুন", en: "Order Now" },
  originalPrice: { bn: "পূর্বের মূল্য", en: "Regular Price" },
  discount: { bn: "ছাড়", en: "Off" },
  bonus: { bn: "বোনাস", en: "Bonus" },
  allCategories: { bn: "সবগুলো", en: "All" },
  diamondsCategory: { bn: "ডায়মন্ড", en: "Diamonds" },
  membershipCategory: { bn: "মেম্বারশিপ", en: "Membership" },
  levelupCategory: { bn: "লেভেল আপ পাস", en: "Level Up Pass" },
  evoCategory: { bn: "ইভো এক্সেস", en: "Evo Access" },

  // Order Form
  enterUid: { bn: "২. আপনার ফ্রি ফায়ার প্লেয়ার আইডি (UID)", en: "2. Enter your Free Fire Player ID (UID)" },
  uidPlaceholder: { bn: "যেমন: 123456789", en: "e.g. 123456789" },
  howToFindUid: { bn: "কীভাবে প্লেয়ার আইডি (UID) বের করবেন?", en: "How to find your Player ID?" },
  uidInstruction: { bn: "আপনার ফ্রি ফায়ার গেমটি ওপেন করুন -> প্রোফাইল সেকশনে যান -> নামের নিচে আপনার সংখ্যাসূচক Player ID দেখতে পাবেন। সেটি কপি করে এখানে বসান।", en: "Open Free Fire -> Go to Profile Section -> Under your nickname, you will see a numeric Player ID. Copy and paste it here." },
  selectPackageStep: { bn: "১. প্যাকেজ নির্বাচন করুন", en: "1. Choose a Package" },
  selectPayment: { bn: "৩. পেমেন্ট মেথড সিলেক্ট করুন", en: "3. Choose Payment Method" },
  sendMoneyInstructions: { bn: "নিচের যেকোনো নম্বরে সেন্ড মানি (Send Money) করুন:", en: "Send Money to any of the numbers below:" },
  personal: { bn: "পার্সোনাল", en: "Personal" },
  paymentDetails: { bn: "৪. পেমেন্ট ভেরিফিকেশন", en: "4. Payment Verification" },
  senderNumber: { bn: "যে নম্বর থেকে টাকা পাঠিয়েছেন", en: "Sender Mobile Number" },
  senderPlaceholder: { bn: "যেমন: 017xxxxxxxx", en: "e.g. 017xxxxxxxx" },
  transactionId: { bn: "ট্রানজেকশন আইডি (TrxID)", en: "Transaction ID (TrxID)" },
  trxIdPlaceholder: { bn: "যেমন: 8N7X9K2L", en: "e.g. 8N7X9K2L" },
  submitOrder: { bn: "অর্ডার কনফার্ম করুন", en: "Confirm Order" },
  orderSuccessTitle: { bn: "অর্ডার সফল হয়েছে!", en: "Order Placed Successfully!" },
  orderSuccessMsg: { bn: "আপনার অর্ডারটি সফলভাবে নেওয়া হয়েছে কিছুক্ষণ অপেক্ষা করুন যাচাই করে আপনার একাউন্টে ডায়মন্ড দেওয়া হবে। নিচে আপনার অর্ডার আইডি দেওয়া হলো, এটি সংরক্ষণ করুন:", en: "Your order has been successfully received. Please wait a while, after verification diamonds will be added to your account. Your Order ID is listed below, please save it:" },
  copyId: { bn: "আইডি কপি করুন", en: "Copy ID" },
  copied: { bn: "কপি হয়েছে!", en: "Copied!" },
  trackThisOrder: { bn: "অর্ডার স্ট্যাটাস দেখুন", en: "Track Status" },
  
  // Tracking
  trackTitle: { bn: "আপনার অর্ডার ট্র্যাক করুন", en: "Track Your Order" },
  trackSubtitle: { bn: "অর্ডার আইডি অথবা প্লেয়ার আইডি (UID) দিয়ে আপনার অর্ডারের বর্তমান অবস্থা জানুন।", en: "Enter Order ID or Player ID (UID) to check your order progress." },
  searchPlaceholder: { bn: "অর্ডার আইডি অথবা প্লেয়ার আইডি লিখুন...", en: "Enter Order ID or Player ID..." },
  trackBtn: { bn: "খুঁজুন", en: "Search" },
  noOrderFound: { bn: "কোনো অর্ডার পাওয়া যায়নি! সঠিক তথ্য দিয়ে আবার চেষ্টা করুন।", en: "No orders found! Please double check and try again." },
  orderStatus: { bn: "অর্ডার স্ট্যাটাস", en: "Order Status" },
  orderDate: { bn: "অর্ডারের তারিখ", en: "Order Date" },
  package: { bn: "প্যাকেজ", en: "Package" },
  amount: { bn: "টাকা", en: "Amount" },
  statusPending: { bn: "অপেক্ষমান (Pending)", en: "Pending" },
  statusVerified: { bn: "যাচাইকৃত (Verified)", en: "Verified" },
  statusDelivered: { bn: "ডেলিভারড (Delivered)", en: "Delivered" },
  statusCancelled: { bn: "বাতিলকৃত (Cancelled)", en: "Cancelled" },
  
  // Guide & Help
  guideTitle: { bn: "টপ-আপ করার নিয়মাবলী", en: "Step-by-Step Top-Up Guide" },
  step1Title: { bn: "১. প্যাকেজ ও পেমেন্ট বেছে নিন", en: "1. Choose Package & Payment" },
  step1Desc: { bn: "আপনার পছন্দের ডায়মন্ড প্যাকেজটি সিলেক্ট করে বিকাশ, নগদ বা রকেট পেমেন্ট মেথড সিলেক্ট করুন।", en: "Select your desired diamond bundle and choose bKash, Nagad, or Rocket." },
  step2Title: { bn: "২. প্লেয়ার আইডি (UID) দিন", en: "2. Provide Player ID" },
  step2Desc: { bn: "ইনপুট বক্সে আপনার সঠিক ফ্রি ফায়ার প্লেয়ার ইউআইডি দিন। ভুল আইডি দিলে ডায়মন্ড অন্য আইডিতে চলে যেতে পারে, তাই সতর্ক থাকুন।", en: "Enter your correct Free Fire Player UID. Double check it to prevent sending diamonds to someone else." },
  step3Title: { bn: "৩. টাকা পাঠিয়ে ভেরিফাই করুন", en: "3. Send Money & Verify" },
  step3Desc: { bn: "প্রদর্শিত নাম্বারে সেন্ড মানি করুন। তারপর যে নম্বর থেকে টাকা পাঠিয়েছেন সেটি এবং পেমেন্ট মেসেজে আসা ট্রানজেকশন আইডি (TrxID) দিয়ে সাবমিট করুন।", en: "Send money to the shown number. Enter your sender mobile number and the Transaction ID from your payment SMS." },
  supportTitle: { bn: "যেকোনো সমস্যায় আমাদের সাথে যোগাযোগ করুন", en: "Need help? Contact our Support" },
  supportDesc: { bn: "আমাদের ২৪/৭ কাস্টমার সাপোর্ট টিম আপনার সহায়তায় নিয়োজিত। যেকোনো পেমেন্ট বা ডেলিভারি জটিলতায় সরাসরি হোয়াটসঅ্যাপে মেসেজ করুন।", en: "Our customer support team is available 24/7. Send a message on WhatsApp for any issues." },
  whatsappSupport: { bn: "হোয়াটসঅ্যাপ সাপোর্ট", en: "WhatsApp Support" },
  refundTitle: { bn: "রিফান্ড ও ক্যান্সেলেশন পলিসি", en: "Refund & Cancellation Policy" },
  refundDesc: { bn: "১. যদি কোনো কারণে আমরা ডায়মন্ড ডেলিভারি দিতে ব্যর্থ হই, তবে সম্পূর্ণ টাকা রিফান্ড করা হবে।\n২. ভুল ইউআইডি (UID) দেওয়ার কারণে ডায়মন্ড অন্য আইডিতে চলে গেলে তার দায়ভার আমাদের নয়।\n৩. ডেলিভারি হতে সর্বোচ্চ ৩০ মিনিট পর্যন্ত সময় লাগতে পারে। ধৈর্য ধরে অপেক্ষা করুন।", en: "1. If we are unable to deliver diamonds for any reason, a full refund will be processed.\n2. We are not responsible if you provide an incorrect UID and diamonds are delivered to another account.\n3. Delivery may take up to 30 minutes in rare cases. Please be patient." },

  // Admin Panel
  adminTitle: { bn: "এডমিন অর্ডার ম্যানেজমেন্ট", en: "Admin Order Management" },
  allOrders: { bn: "সব অর্ডার", en: "All Orders" },
  searchOrders: { bn: "অর্ডার খুঁজুন...", en: "Search orders..." },
  settings: { bn: "সেটিংস", en: "Settings" },
  bkash: { bn: "বিকাশ নম্বর", en: "bKash Number" },
  nagad: { bn: "নগদ নম্বর", en: "Nagad Number" },
  rocket: { bn: "রকেট নম্বর", en: "Rocket Number" },
  whatsapp: { bn: "হোয়াটসঅ্যাপ নম্বর", en: "WhatsApp Number" },
  saveSettings: { bn: "সেটিংস সংরক্ষণ করুন", en: "Save Settings" },
  adminPasscode: { bn: "এডমিন পাসকোড", en: "Admin Passcode" },
  enterPasscode: { bn: "এডমিন এক্সেস পেতে পাসকোড দিন", en: "Enter passcode to access admin panel" },
  invalidPasscode: { bn: "ভুল পাসকোড!", en: "Invalid passcode!" },
  submit: { bn: "সাবমিট", en: "Submit" },
  actions: { bn: "অ্যাকশন", en: "Actions" },
  approve: { bn: "ডেলিভার করুন", en: "Deliver" },
  verify: { bn: "যাচাই করুন", en: "Verify" },
  cancel: { bn: "বাতিল করুন", en: "Cancel" },
  notes: { bn: "মন্তব্য", en: "Notes" },
  addNotes: { bn: "মন্তব্য যোগ করুন...", en: "Add notes..." },
  noOrders: { bn: "কোনো অর্ডার নেই", en: "No orders yet" },
};

interface LanguageContextProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('app_language');
    return (saved === 'bn' || saved === 'en') ? saved : 'bn';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('app_language', lang);
  };

  const t = (key: string): string => {
    if (translations[key]) {
      return translations[key][language];
    }
    return key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
