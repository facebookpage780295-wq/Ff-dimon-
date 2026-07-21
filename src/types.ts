export interface DiamondPackage {
  id: string;
  diamonds: number;
  price: number; // in BDT
  originalPrice?: number; // for showing discount
  tag?: string; // e.g. "Popular", "Best Value", "Hot"
  bonus?: number; // e.g. 10% bonus diamonds
  category?: 'diamonds' | 'membership' | 'levelup' | 'evo';
  displayName?: string;
  displayNameEn?: string;
}

export type OrderStatus = 'Pending' | 'Verified' | 'Delivered' | 'Cancelled';

export interface Order {
  id: string;
  playerId: string;
  packageId: string;
  diamonds: number;
  price: number;
  paymentMethod: 'bKash' | 'Nagad' | 'Rocket' | 'Wallet';
  senderNumber: string;
  transactionId: string;
  status: OrderStatus;
  createdAt: any; // Firestore Timestamp or number
  updatedAt?: any;
  customerPhone?: string;
  customerEmail?: string;
  userId?: string;
  adminNotes?: string;
}

export interface AddMoneyRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  amount: number;
  paymentMethod: 'bKash' | 'Nagad' | 'Rocket';
  senderNumber: string;
  transactionId: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: any;
  adminNotes?: string;
}

export interface AppSetting {
  id: string;
  bkashNumber: string;
  nagadNumber: string;
  rocketNumber: string;
  whatsappNumber: string;
  noticeBanner?: string;
}
