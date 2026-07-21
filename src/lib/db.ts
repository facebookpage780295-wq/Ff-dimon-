import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  getDocFromCache,
  getDocsFromCache,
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
import { db, auth } from './firebase';
import { DiamondPackage, Order, AppSetting, OrderStatus, AddMoneyRequest } from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const isPermissionError = error instanceof Error && (
    error.message.includes('permission') || 
    error.message.includes('insufficient') ||
    (error as any).code === 'permission-denied'
  );

  if (isPermissionError) {
    const errInfo: FirestoreErrorInfo = {
      error: error instanceof Error ? error.message : String(error),
      authInfo: {
        userId: auth.currentUser?.uid,
        email: auth.currentUser?.email,
        emailVerified: auth.currentUser?.emailVerified,
        isAnonymous: auth.currentUser?.isAnonymous,
        tenantId: auth.currentUser?.tenantId,
        providerInfo: auth.currentUser?.providerData?.map(provider => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || []
      },
      operationType,
      path
    };
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
  }
  throw error;
}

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
  const docRef = doc(db, 'settings', 'global_config');
  
  // 1. Try cache first (Instant response if offline/cached)
  try {
    const cacheSnap = await getDocFromCache(docRef);
    if (cacheSnap.exists()) {
      // Return cached settings, but trigger an async background update to keep cache fresh
      getDoc(docRef).then((serverSnap) => {
        if (serverSnap.exists()) {
          console.log('Background settings refreshed from server.');
        }
      }).catch(err => {
        console.warn('Background settings fetch failed (offline):', err.message);
      });
      return cacheSnap.data() as AppSetting;
    }
  } catch (cacheErr) {
    // Cache miss or disabled, proceed to server
  }

  // 2. Fallback to server with a 3-second timeout so we never hang the UI
  try {
    const settingsSnap = await Promise.race([
      getDoc(docRef),
      new Promise<any>((_, reject) => setTimeout(() => reject(new Error('timeout')), 3000))
    ]);
    if (settingsSnap.exists()) {
      return settingsSnap.data() as AppSetting;
    }
  } catch (err) {
    console.error('Error fetching settings (falling back to defaults):', err);
  }
  return defaultSettings;
}

export async function saveAppSettings(settings: Partial<AppSetting>): Promise<void> {
  const settingsDocRef = doc(db, 'settings', 'global_config');
  try {
    await setDoc(settingsDocRef, settings, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'settings/global_config');
  }
}

// 3. Packages Operations
export async function getPackages(): Promise<DiamondPackage[]> {
  const packagesColRef = collection(db, 'packages');
  const q = query(packagesColRef, orderBy('price', 'asc'));

  // 1. Try cache first
  try {
    const cacheSnap = await getDocsFromCache(q);
    if (!cacheSnap.empty) {
      // Trigger background update
      getDocs(q).then((serverSnap) => {
        console.log('Background packages refreshed from server.');
      }).catch(err => {
        console.warn('Background packages fetch failed (offline):', err.message);
      });
      return cacheSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as DiamondPackage));
    }
  } catch (cacheErr) {
    // Cache miss or disabled
  }

  // 2. Fallback to server with a 3-second timeout
  try {
    const snap = await Promise.race([
      getDocs(q),
      new Promise<any>((_, reject) => setTimeout(() => reject(new Error('timeout')), 3000))
    ]);
    
    if (snap.empty) {
      return defaultPackages;
    }
    
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as DiamondPackage));
  } catch (err) {
    // Intercept permission-denied
    try {
      handleFirestoreError(err, OperationType.LIST, 'packages');
    } catch (formattedErr) {
      console.error('Error intercepting package list permissions:', formattedErr);
    }
    console.error('Error fetching packages (falling back to defaults):', err);
    return defaultPackages;
  }
}

export async function savePackage(pkg: DiamondPackage): Promise<void> {
  const pkgDocRef = doc(db, 'packages', pkg.id);
  try {
    await setDoc(pkgDocRef, pkg, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `packages/${pkg.id}`);
  }
}

export async function deletePackage(pkgId: string): Promise<void> {
  const pkgDocRef = doc(db, 'packages', pkgId);
  try {
    await deleteDoc(pkgDocRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `packages/${pkgId}`);
  }
}

// 4. Orders Operations
export async function createOrder(orderData: Omit<Order, 'id' | 'status' | 'createdAt'>): Promise<string> {
  const ordersColRef = collection(db, 'orders');
  try {
    const docRef = await addDoc(ordersColRef, {
      ...orderData,
      status: 'Pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'orders');
    throw err;
  }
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
    try {
      handleFirestoreError(err, OperationType.GET, `orders/${orderId}`);
    } catch (formattedErr) {
      throw formattedErr;
    }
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
    try {
      handleFirestoreError(err, OperationType.LIST, 'orders');
    } catch (formattedErr) {
      throw formattedErr;
    }
    console.error('Error getting orders by playerId:', err);
    return [];
  }
}

export async function getOrdersByEmailOrPhone(contact: string): Promise<Order[]> {
  try {
    const ordersColRef = collection(db, 'orders');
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
    try {
      handleFirestoreError(err, OperationType.LIST, 'orders');
    } catch (formattedErr) {
      throw formattedErr;
    }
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
    try {
      handleFirestoreError(err, OperationType.LIST, 'orders');
    } catch (formattedErr) {
      throw formattedErr;
    }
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
  try {
    await updateDoc(docRef, updates);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  balance?: number;
  createdAt?: any;
}

export async function saveUserProfile(uid: string, name: string, email: string, phone: string): Promise<void> {
  const userDocRef = doc(db, 'users', uid);
  try {
    const snap = await getDoc(userDocRef);
    let initialBalance = 0;
    if (snap.exists() && snap.data().balance !== undefined) {
      initialBalance = snap.data().balance;
    }
    await setDoc(userDocRef, {
      uid,
      name,
      email,
      phone,
      balance: initialBalance,
      createdAt: serverTimestamp()
    }, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
  }
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const docRef = doc(db, 'users', uid);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
  } catch (err) {
    console.error('Error getting user profile:', err);
  }
  return null;
}

export async function getOrdersByUser(uid: string, email?: string, phone?: string): Promise<Order[]> {
  try {
    const ordersColRef = collection(db, 'orders');
    let orders: Order[] = [];

    // Query by userId
    const qUser = query(ordersColRef, where('userId', '==', uid));
    const snapUser = await getDocs(qUser);
    snapUser.docs.forEach(doc => {
      const data = doc.data();
      orders.push({
        id: doc.id,
        ...data,
        createdAt: data.createdAt ? data.createdAt.toDate() : new Date()
      } as Order);
    });

    // Query by email
    if (email) {
      const qEmail = query(ordersColRef, where('customerEmail', '==', email.trim()));
      const snapEmail = await getDocs(qEmail);
      snapEmail.docs.forEach(doc => {
        if (!orders.some(o => o.id === doc.id)) {
          const data = doc.data();
          orders.push({
            id: doc.id,
            ...data,
            createdAt: data.createdAt ? data.createdAt.toDate() : new Date()
          } as Order);
        }
      });
    }

    // Query by phone
    if (phone) {
      const qPhone = query(ordersColRef, where('customerPhone', '==', phone.trim()));
      const snapPhone = await getDocs(qPhone);
      snapPhone.docs.forEach(doc => {
        if (!orders.some(o => o.id === doc.id)) {
          const data = doc.data();
          orders.push({
            id: doc.id,
            ...data,
            createdAt: data.createdAt ? data.createdAt.toDate() : new Date()
          } as Order);
        }
      });
    }

    // Sort by createdAt descending in memory
    orders.sort((a, b) => {
      const dateA = a.createdAt instanceof Date ? a.createdAt.getTime() : new Date(a.createdAt).getTime();
      const dateB = b.createdAt instanceof Date ? b.createdAt.getTime() : new Date(b.createdAt).getTime();
      return dateB - dateA;
    });

    return orders;
  } catch (err) {
    console.error('Error getting user orders:', err);
    return [];
  }
}

export async function submitAddMoneyRequest(
  userId: string,
  userName: string,
  userEmail: string,
  amount: number,
  paymentMethod: 'bKash' | 'Nagad' | 'Rocket',
  senderNumber: string,
  transactionId: string
): Promise<string> {
  const docRef = await addDoc(collection(db, 'add_money_requests'), {
    userId,
    userName,
    userEmail,
    amount,
    paymentMethod,
    senderNumber,
    transactionId,
    status: 'Pending',
    createdAt: serverTimestamp()
  });
  return docRef.id;
}

export async function getAddMoneyRequestsByUser(userId: string): Promise<AddMoneyRequest[]> {
  try {
    const q = query(collection(db, 'add_money_requests'), where('userId', '==', userId));
    const snap = await getDocs(q);
    const requests: AddMoneyRequest[] = [];
    snap.docs.forEach(doc => {
      const data = doc.data();
      requests.push({
        id: doc.id,
        ...data,
        createdAt: data.createdAt ? data.createdAt.toDate() : new Date()
      } as AddMoneyRequest);
    });
    requests.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return requests;
  } catch (err) {
    console.error('Error fetching user add money requests:', err);
    return [];
  }
}

export async function getAllAddMoneyRequests(): Promise<AddMoneyRequest[]> {
  try {
    const snap = await getDocs(collection(db, 'add_money_requests'));
    const requests: AddMoneyRequest[] = [];
    snap.docs.forEach(doc => {
      const data = doc.data();
      requests.push({
        id: doc.id,
        ...data,
        createdAt: data.createdAt ? data.createdAt.toDate() : new Date()
      } as AddMoneyRequest);
    });
    requests.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return requests;
  } catch (err) {
    console.error('Error fetching all add money requests:', err);
    return [];
  }
}

export async function approveAddMoneyRequest(requestId: string, adminNotes?: string): Promise<void> {
  try {
    const requestDocRef = doc(db, 'add_money_requests', requestId);
    const requestSnap = await getDoc(requestDocRef);
    if (!requestSnap.exists()) {
      throw new Error('Add money request not found');
    }
    const requestData = requestSnap.data();
    if (requestData.status !== 'Pending') {
      throw new Error('Request is already processed');
    }
    
    const { userId, amount } = requestData;
    const userDocRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userDocRef);
    
    let currentBalance = 0;
    if (userSnap.exists()) {
      currentBalance = userSnap.data().balance || 0;
    }
    
    const newBalance = currentBalance + amount;
    await updateDoc(userDocRef, { balance: newBalance });
    await updateDoc(requestDocRef, {
      status: 'Approved',
      adminNotes: adminNotes || '',
      updatedAt: serverTimestamp()
    });
  } catch (err) {
    console.error('Error approving add money request:', err);
    throw err;
  }
}

export async function rejectAddMoneyRequest(requestId: string, adminNotes?: string): Promise<void> {
  try {
    const requestDocRef = doc(db, 'add_money_requests', requestId);
    await updateDoc(requestDocRef, {
      status: 'Rejected',
      adminNotes: adminNotes || '',
      updatedAt: serverTimestamp()
    });
  } catch (err) {
    console.error('Error rejecting add money request:', err);
    throw err;
  }
}

export async function deductUserBalance(uid: string, amount: number): Promise<void> {
  try {
    const userDocRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userDocRef);
    if (!userSnap.exists()) {
      throw new Error('User not found');
    }
    const currentBalance = userSnap.data().balance || 0;
    if (currentBalance < amount) {
      throw new Error('Insufficient balance');
    }
    await updateDoc(userDocRef, {
      balance: currentBalance - amount
    });
  } catch (err) {
    console.error('Error deducting user balance:', err);
    throw err;
  }
}
