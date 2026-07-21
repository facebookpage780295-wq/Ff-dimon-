import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyB_B4lyENiousy_nAhTK2ViRI9GO0q2Xmk",
  authDomain: "nabil-dimon.firebaseapp.com",
  projectId: "nabil-dimon",
  storageBucket: "nabil-dimon.firebasestorage.app",
  messagingSenderId: "1065398567335",
  appId: "1:1065398567335:web:9e812b1efd546986377682"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);

export const auth = getAuth(app);
