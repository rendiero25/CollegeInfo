import { initializeApp } from "firebase/app";
import { getFirestore, enableNetwork } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";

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

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);

// Fix for "client is offline" in hosting environment
export const ensureConnection = async () => {
    try {
        await enableNetwork(db);
        return true;
    } catch (error) {
        console.warn("Firebase connection issue:", error.message);
        return false;
    }
};

// Retry helper for hosting
export const retryFirebaseOperation = async (operation, retries = 3) => {
    for (let i = 0; i < retries; i++) {
        try {
            return await operation();
        } catch (error) {
            if (i === retries - 1) throw error;
            await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
        }
    }
};

// Expose Firebase to window for debugging scripts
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