// Simple Firebase connectivity fix for hosting
// Add this to src/firebase/config.js to improve hosting connectivity

import { initializeApp } from "firebase/app";
import { getFirestore, connectFirestoreEmulator, enableNetwork, disableNetwork } from "firebase/firestore";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";
import { getFunctions, connectFunctionsEmulator } from "firebase/functions";

const firebaseConfig = {
  apiKey: "AIzaSyCy5wQEQ6x_OgiSyLfSWOHp6j0TexATwQc",
  authDomain: "college-info-943a6.firebaseapp.com",
  projectId: "college-info-943a6",
  storageBucket: "college-info-943a6.firebasestorage.app",
  messagingSenderId: "629472257006",
  appId: "1:629472257006:web:a11bd364976f23520e24ff",
  measurementId: "G-ZNZNMYZGB3",
};

const app = initializeApp(firebaseConfig);

// Initialize services with better error handling
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);
export const functions = getFunctions(app);

// Add connectivity helpers for hosting
export const ensureFirestoreConnection = async () => {
    try {
        await enableNetwork(db);
        console.log("✅ Firestore network enabled");
        return true;
    } catch (error) {
        console.warn("⚠️ Firestore network issue:", error.message);
        return false;
    }
};

// Retry function for hosting environment
export const retryOperation = async (operation, maxRetries = 3, delay = 1000) => {
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await operation();
        } catch (error) {
            console.warn(`Attempt ${i + 1} failed:`, error.message);
            
            if (i === maxRetries - 1) {
                throw error; // Last attempt failed
            }
            
            // Wait before retry
            await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
        }
    }
};

// Expose Firebase to window for debugging (unchanged)
if (typeof window !== 'undefined') {
    window.firebase = {
        app,
        auth,
        db,
        storage,
        analytics,
        firestore: () => db
    };
    window.auth = auth;
    window.db = db;
    
    console.log('🔧 Firebase exposed to window for debugging');
}

export default app;
