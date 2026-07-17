import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  query, 
  where, 
  orderBy,
  Timestamp,
  serverTimestamp,
  deleteDoc
} from 'firebase/firestore';
import { db } from './firebase';
import { DiamondPackage, Order, AppSetting, OrderStatus } from '../types';

// Default packages list for fallback / seed
export const defaultPackages: DiamondPackage[] = [
  // Regular Diamonds
  { id: 'pkg_25', diamonds: 25, price: 25, originalPrice: 30, category: 'diamonds' },
  { id: 'pkg_50', diamonds: 50, price: 45, originalPrice: 55, category: 'diamonds' },
  { id: 'pkg_115', diamonds: 115, price: 95, originalPrice: 110, tag: 'Popular', bonus: 5, category: 'diamonds' },
  { id: 'pkg_240', diamonds: 240, price: 190, originalPrice: 220, tag: 'Hot', bonus: 10, category: 'diamonds' },
  { id: 'pkg_355', diamonds: 355, price: 280, originalPrice: 310, category: 'diamonds' },
  { id: 'pkg_610', diamonds: 610, price: 460, originalPrice: 500, tag: 'Best Value', bonus: 20, category: 'diamonds' },
  { id: 'pkg_1080', diamonds: 1080, price: 820, originalPrice: 900, bonus: 50, category: 'diamonds' },
  { id: 'pkg_2200', diamonds: 2200, price: 1650, originalPrice: 1800, tag: 'Mega Pack', bonus: 120, category: 'diamonds' },

  // Weekly/Monthly Membership
  { id: 'pkg_weekly_member', diamonds: 450, price: 160, originalPrice: 190, tag: 'Popular', displayName: 'Weekly Membership (সাপ্তাহিক)', displayNameEn: 'Weekly Membership', category: 'membership', bonus: 100 },
  { id: 'pkg_monthly_member', diamonds: 2600, price: 750, originalPrice: 850, tag: 'Super Value', displayName: 'Monthly Membership (মাসিক)', displayNameEn: 'Monthly Membership', category: 'membership', bonus: 500 },
  { id: 'pkg_combo_member', diamonds: 3050, price: 900, originalPrice: 1040, tag: 'Mega Combo', displayName: 'Weekly + Monthly Combo', displayNameEn: 'Weekly + Monthly Combo', category: 'membership', bonus: 600 },

  // Level Up Pass
  { id: 'pkg_levelup_pass', diamonds: 800, price: 190, originalPrice: 220, tag: 'One-Time', displayName: 'Level Up Pass', displayNameEn: 'Level Up Pass', category: 'levelup' },

  // Evo Access
  { id: 'pkg_evo_lite', diamonds: 300, price: 120, originalPrice: 150, displayName: 'Evo Access (Lite)', displayNameEn: 'Evo Access (Lite)', category: 'evo' },
  { id: 'pkg_evo_premium', diamonds: 1200, price: 380, originalPrice: 450, tag: 'Hot', displayName: 'Evo Access (Premium)', displayNameEn: 'Evo Access (Premium)', category: 'evo' }
];

// Default App Setting
export const defaultSettings: AppSetting = {
  id: 'global_config',
  bkashNumber: '01634102999',
  nagadNumber: '01634102999',
  rocketNumber: '01634102999',
  whatsappNumber: '8801634102999',
  noticeBanner: 'ডায়মন্ড টপ-আপ সার্ভিস সচল আছে। অর্ডার করার ৫ থেকে ১০ মিনিটের মধ্যে আইডি ডায়মন্ড পেয়ে যাবেন।'
};

// 1. Seed Database (Safe to run multiple times, only writes if missing)
export async function seedDatabaseIfEmpty() {
  try {
    // Seed settings
    const settingsDocRef = doc(db, 'settings', 'global_config');
    const settingsSnap = await getDoc(settingsDocRef);
    if (!settingsSnap.exists()) {
      await setDoc(settingsDocRef, defaultSettings);
      console.log('Default settings seeded.');
    } else {
      // If settings already exist, check if they are using the old placeholder numbers
      // and update them with the user's new phone numbers automatically
      const existingData = settingsSnap.data();
      if (
        existingData.bkashNumber === '01712345678' || 
        existingData.nagadNumber === '01812345678' || 
        existingData.whatsappNumber === '8801712345678'
      ) {
        await updateDoc(settingsDocRef, {
          bkashNumber: '01634102999',
          nagadNumber: '01634102999',
          rocketNumber: '01634102999',
          whatsappNumber: '8801634102999'
        });
        console.log('Settings updated from placeholders to the new mobile number.');
      }
    }

    // Seed packages
    const packagesColRef = collection(db, 'packages');
    const packagesSnap = await getDocs(packagesColRef);
    if (packagesSnap.empty) {
      for (const pkg of defaultPackages) {
        await setDoc(doc(db, 'packages', pkg.id), pkg);
      }
      console.log('Default packages seeded.');
    } else {
      // If collection exists, add any missing default packages
      const existingIds = new Set(packagesSnap.docs.map(doc => doc.id));
      for (const pkg of defaultPackages) {
        if (!existingIds.has(pkg.id)) {
          await setDoc(doc(db, 'packages', pkg.id), pkg);
          console.log(`Package ${pkg.id} was missing and seeded successfully.`);
        }
      }
    }
  } catch (err) {
    console.error('Error seeding database:', err);
  }
}

// 2. Settings Operations
export async function getAppSettings(): Promise<AppSetting> {
  try {
    const settingsSnap = await getDoc(doc(db, 'settings', 'global_config'));
    if (settingsSnap.exists()) {
      return settingsSnap.data() as AppSetting;
    }
  } catch (err) {
    console.error('Error fetching settings:', err);
  }
  return defaultSettings;
}

export async function saveAppSettings(settings: Partial<AppSetting>): Promise<void> {
  const settingsDocRef = doc(db, 'settings', 'global_config');
  await setDoc(settingsDocRef, settings, { merge: true });
}

// 3. Packages Operations
export async function getPackages(): Promise<DiamondPackage[]> {
  try {
    const packagesColRef = collection(db, 'packages');
    const q = query(packagesColRef, orderBy('price', 'asc'));
    const snap = await getDocs(q);
    
    if (snap.empty) {
      return defaultPackages;
    }
    
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as DiamondPackage));
  } catch (err) {
    console.error('Error fetching packages:', err);
    return defaultPackages;
  }
}

export async function savePackage(pkg: DiamondPackage): Promise<void> {
  const pkgDocRef = doc(db, 'packages', pkg.id);
  await setDoc(pkgDocRef, pkg, { merge: true });
}

export async function deletePackage(pkgId: string): Promise<void> {
  const pkgDocRef = doc(db, 'packages', pkgId);
  await deleteDoc(pkgDocRef);
}

// 4. Orders Operations
export async function createOrder(orderData: Omit<Order, 'id' | 'status' | 'createdAt'>): Promise<string> {
  const ordersColRef = collection(db, 'orders');
  const docRef = await addDoc(ordersColRef, {
    ...orderData,
    status: 'Pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  return docRef.id;
}

export async function getOrderById(orderId: string): Promise<Order | null> {
  try {
    const docRef = doc(db, 'orders', orderId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data();
      return { 
        id: snap.id, 
        ...data,
        createdAt: data.createdAt ? data.createdAt.toDate() : new Date()
      } as Order;
    }
  } catch (err) {
    console.error('Error getting order by id:', err);
  }
  return null;
}

export async function getOrdersByPlayerId(playerId: string): Promise<Order[]> {
  try {
    const ordersColRef = collection(db, 'orders');
    const q = query(
      ordersColRef, 
      where('playerId', '==', playerId.trim()),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(doc => {
      const data = doc.data();
      return { 
        id: doc.id, 
        ...data,
        createdAt: data.createdAt ? data.createdAt.toDate() : new Date()
      } as Order;
    });
  } catch (err) {
    console.error('Error getting orders by playerId:', err);
    return [];
  }
}

export async function getOrdersByEmailOrPhone(contact: string): Promise<Order[]> {
  try {
    const ordersColRef = collection(db, 'orders');
    // We check either customerPhone or customerEmail
    const trimmed = contact.trim();
    let q = query(
      ordersColRef, 
      where('customerPhone', '==', trimmed),
      orderBy('createdAt', 'desc')
    );
    let snap = await getDocs(q);
    
    if (snap.empty) {
      q = query(
        ordersColRef, 
        where('customerEmail', '==', trimmed),
        orderBy('createdAt', 'desc')
      );
      snap = await getDocs(q);
    }
    
    return snap.docs.map(doc => {
      const data = doc.data();
      return { 
        id: doc.id, 
        ...data,
        createdAt: data.createdAt ? data.createdAt.toDate() : new Date()
      } as Order;
    });
  } catch (err) {
    console.error('Error getting orders by email/phone:', err);
    return [];
  }
}

export async function getAllOrders(): Promise<Order[]> {
  try {
    const ordersColRef = collection(db, 'orders');
    const q = query(ordersColRef, orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map(doc => {
      const data = doc.data();
      return { 
        id: doc.id, 
        ...data,
        createdAt: data.createdAt ? data.createdAt.toDate() : new Date()
      } as Order;
    });
  } catch (err) {
    console.error('Error getting all orders:', err);
    return [];
  }
}

export async function updateOrderStatus(orderId: string, status: OrderStatus, adminNotes?: string): Promise<void> {
  const docRef = doc(db, 'orders', orderId);
  const updates: any = {
    status,
    updatedAt: serverTimestamp()
  };
  if (adminNotes !== undefined) {
    updates.adminNotes = adminNotes;
  }
  await updateDoc(docRef, updates);
}
