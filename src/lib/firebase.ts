import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyAlbO29_47OGQJfpc4FJy7T8EsSit0ObWU",
  authDomain: "positive-legend-xt3g1.firebaseapp.com",
  projectId: "positive-legend-xt3g1",
  storageBucket: "positive-legend-xt3g1.firebasestorage.app",
  messagingSenderId: "509043548192",
  appId: "1:509043548192:web:0385150df4a14d91cf9c45"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with specific database ID
export const db = getFirestore(app, "ai-studio-ffdiamondtopupbd-0b54f9e3-da9e-4300-a7d4-e5de944c94a8");

export const auth = getAuth(app);
