import { initializeApp } from "firebase/app";
import { getFirestore, enableNetwork, clearIndexedDbPersistence, getDoc } from "firebase/firestore";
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

// Emergency reset for Target ID conflicts
const emergencyReset = async () => {
    try {
        console.log('🚨 EMERGENCY: Clearing Firebase state due to Target ID conflicts...');
        
        // Clear all Firebase local storage
        localStorage.removeItem('firebase:host:localhost');
        localStorage.removeItem('firebase:host:college-info-943a6.firebaseapp.com');
        
        // Clear session storage
        sessionStorage.clear();
        
        // Clear IndexedDB if possible
        if ('indexedDB' in window) {
            try {
                const db = getFirestore();
                await clearIndexedDbPersistence(db);
            } catch (error) {
                console.log('IndexedDB clear failed (expected):', error.message);
            }
        }
        
        console.log('✅ Emergency reset completed');
        return true;
    } catch (error) {
        console.log('Emergency reset partial success:', error.message);
        return false;
    }
};

// Check for Target ID conflicts and auto-reset
const checkTargetIdConflicts = () => {
    const originalConsoleError = console.error;
    console.error = (...args) => {
        const message = args.join(' ');
        if (message.includes('Target ID already exists') || 
            message.includes('INTERNAL ASSERTION FAILED') ||
            message.includes('Unexpected state')) {
            console.log('🚨 Target ID conflict detected! Triggering emergency reset...');
            emergencyReset().then(() => {
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            });
        }
        originalConsoleError.apply(console, args);
    };
};

// Initialize conflict detection
checkTargetIdConflicts();

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);

// Enhanced connection helper with Target ID conflict prevention
export const ensureConnection = async () => {
    try {
        await enableNetwork(db);
        return true;
    } catch (error) {
        console.warn("Firebase connection issue:", error.message);
        if (error.message.includes('Target ID')) {
            await emergencyReset();
            return false;
        }
        return false;
    }
};

// Retry helper with Target ID conflict handling
export const retryFirebaseOperation = async (operation, retries = 3) => {
    for (let i = 0; i < retries; i++) {
        try {
            return await operation();
        } catch (error) {
            if (error.message?.includes('Target ID') || 
                error.message?.includes('INTERNAL ASSERTION FAILED')) {
                console.log('🚨 Target ID conflict in operation, triggering reset...');
                await emergencyReset();
                throw new Error('Firebase reset required - please refresh page');
            }
            
            if (i === retries - 1) throw error;
            await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
        }
    }
};

// Safe document getter with automatic conflict resolution
export const safeGetDoc = async (docRef) => {
    try {
        return await retryFirebaseOperation(async () => {
            const docSnap = await getDoc(docRef);
            return docSnap;
        });
    } catch (error) {
        console.error('Safe get doc failed:', error);
        throw error;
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
        firestore: () => db,
        emergencyReset,
        ensureConnection,
        retryFirebaseOperation
    };
    window.auth = auth;
    window.db = db;
    
    console.log('🔧 Firebase exposed to window for debugging');
    console.log('💡 Run window.firebase.emergencyReset() if you encounter Target ID conflicts');
}

export default app;
