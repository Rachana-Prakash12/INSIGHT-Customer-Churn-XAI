import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyB_bkUBF28hrqMp_YWi1xSQDHgVaqtN5Bk",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "churn-d46cb.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "churn-d46cb",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "churn-d46cb.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "840712285613",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:840712285613:web:03b8c6c4e4eada81ffc524",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-Y3Q2TQFTDQ"
};

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Use persistent cache with multi-tab manager to eliminate Firestore connection wait times
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
});
