// Firebase configuration and initialization
import { initializeApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBiEotfMvwQbax5mlGcfiOKwZDsqgdkgxs",
  authDomain: "gcvssssssssssss.firebaseapp.com",
  databaseURL: "https://gcvssssssssssss-default-rtdb.firebaseio.com",
  projectId: "gcvssssssssssss",
  storageBucket: "gcvssssssssssss.firebasestorage.app",
  messagingSenderId: "239742525096",
  appId: "1:239742525096:web:ee261645cf5f22b1bfac9d",
  measurementId: "G-YDTYKLTX58"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Test Firebase connection
console.log('🔄 Initializing Firebase...');
console.log('Firebase Config:', {
  projectId: firebaseConfig.projectId,
  authDomain: firebaseConfig.authDomain
});

// Initialize Analytics (only in production)
let analytics;
if (typeof window !== 'undefined') {
  analytics = getAnalytics(app);
  console.log('✅ Firebase Analytics initialized');
}

console.log('✅ Firebase initialized successfully');

export { analytics };
export default app;