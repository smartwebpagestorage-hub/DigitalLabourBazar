import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getStorage, connectStorageEmulator } from 'firebase/storage';

// Production Firebase config for Kamgar Project
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCjmWA_cPDUDoMlyfqZd2CVkcbpKqWi3Pc",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "kamgar-b179a.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "kamgar-b179a",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "kamgar-b179a.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1085278626895",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1085278626895:web:1fe0b187704c714c2f363a"
};

// Initialize Firebase App instance safely
export const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Note: Firebase Phone Auth uses its own dedicated RecaptchaVerifier for real SMS delivery.
// App Check is kept disabled on client to prevent appCheck/fetch-status-error from blocking SMS dispatch.

// Enable emulators if running locally with emulator flag
if (import.meta.env.VITE_USE_FIREBASE_EMULATOR === 'true') {
  try {
    connectAuthEmulator(auth, 'http://localhost:9099');
    connectFirestoreEmulator(db, 'localhost', 8080);
    connectStorageEmulator(storage, 'localhost', 9199);
    console.log('Connected to Firebase Local Emulators');
  } catch (e) {
    console.warn('Emulators already connected or failed to connect:', e);
  }
}
