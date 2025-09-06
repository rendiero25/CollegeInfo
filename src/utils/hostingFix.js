// Hosting environment fixes for Firebase connectivity issues
import { auth, db, ensureConnection, retryFirebaseOperation } from '../firebase/config';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

// Enhanced auth state listener for hosting
export const setupHostingAuthListener = (setUser, setLoading) => {
    return onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
            try {
                // Ensure connection first
                await ensureConnection();
                
                // Retry getting user data with backoff
                const userData = await retryFirebaseOperation(async () => {
                    const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
                    if (userDoc.exists()) {
                        return { uid: firebaseUser.uid, ...userDoc.data() };
                    }
                    return { uid: firebaseUser.uid, email: firebaseUser.email };
                });
                
                setUser(userData);
                console.log('✅ User authenticated and data loaded:', userData.email);
            } catch (error) {
                console.error('❌ Auth data loading failed:', error);
                // Fallback to basic user info
                setUser({
                    uid: firebaseUser.uid,
                    email: firebaseUser.email,
                    displayName: firebaseUser.displayName
                });
            }
        } else {
            setUser(null);
        }
        setLoading(false);
    });
};

// Enhanced document fetcher for hosting
export const getDocumentWithRetry = async (docRef) => {
    await ensureConnection();
    return retryFirebaseOperation(async () => {
        const docSnap = await getDoc(docRef);
        if (!docSnap.exists()) {
            throw new Error('Document not found');
        }
        return docSnap.data();
    });
};

// Connection checker for debugging
export const checkFirebaseConnection = async () => {
    try {
        await ensureConnection();
        console.log('✅ Firebase connection OK');
        return true;
    } catch (error) {
        console.error('❌ Firebase connection failed:', error);
        return false;
    }
};
