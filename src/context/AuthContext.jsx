import { createContext, useContext, useEffect, useState, useRef } from 'react';
import { auth, db } from '../firebase/config';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';

// Create the context first
const AuthContext = createContext();

export const useAuth = () => {
    return useContext(AuthContext);
};

const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [userRole, setUserRole] = useState(null);
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // Use refs to track listeners and prevent duplicates
    const userDataUnsubscribeRef = useRef(null);
    const currentUidRef = useRef(null);

    // Auth state listener (only once)
    useEffect(() => {
        console.log('🔥 AuthContext - Setting up auth state listener');
        
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                console.log('🔍 AuthContext - User authenticated:', user.uid);
                setCurrentUser(user);
                setLoading(false);
            } else {
                console.log('🔍 AuthContext - User signed out');
                setCurrentUser(null);
                setUserRole(null);
                setUserData(null);
                setLoading(false);
                
                // Clear current UID ref
                currentUidRef.current = null;
                
                // Cleanup user data listener if exists
                if (userDataUnsubscribeRef.current) {
                    userDataUnsubscribeRef.current();
                    userDataUnsubscribeRef.current = null;
                }
            }
        });

        return () => {
            console.log('🧹 AuthContext - Cleaning up auth state listener');
            unsubscribe();
        };
    }, []);

    // User data listener (triggered only when UID changes)
    useEffect(() => {
        if (!currentUser?.uid) {
            return;
        }

        // Prevent duplicate listeners for same UID
        if (currentUidRef.current === currentUser.uid) {
            return;
        }

        console.log('🔍 AuthContext - Setting up user data listener for UID:', currentUser.uid);
        
        // Cleanup previous listener if exists
        if (userDataUnsubscribeRef.current) {
            console.log('🧹 AuthContext - Cleaning up previous user data listener');
            userDataUnsubscribeRef.current();
        }

        // Update current UID ref
        currentUidRef.current = currentUser.uid;

        // Initial role check (async)
        const checkInitialRole = async () => {
            try {
                // First check if user is admin
                const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
                if (adminDoc.exists()) {
                    console.log('✅ AuthContext - Admin user detected');
                    setUserRole('admin');
                    return;
                }

                // Check users collection for role
                const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    console.log('🔍 AuthContext - User data loaded:', userData);
                    setUserData(userData);
                    setUserRole(userData.role || 'student');
                } else {
                    console.log('⚠️ AuthContext - User document not found, defaulting to student');
                    setUserRole('student');
                }
            } catch (error) {
                console.error('❌ AuthContext - Error in initial role check:', error);
                setUserRole('student');
            }
        };

        checkInitialRole();

        // Set up real-time listener for user document
        const userDocRef = doc(db, 'users', currentUser.uid);
        userDataUnsubscribeRef.current = onSnapshot(
            userDocRef,
            (userDoc) => {
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    console.log('� AuthContext - User data updated in real-time:', userData);
                    setUserData(userData);
                    setUserRole(userData.role || 'student');
                } else {
                    console.log('⚠️ AuthContext - User document not found in real-time update');
                    setUserData(null);
                    setUserRole('student');
                }
            },
            (error) => {
                console.error('❌ AuthContext - Error in user data listener:', error);
                
                // Handle specific errors gracefully
                if (error.message.includes('Target ID already exists')) {
                    console.warn('🔄 AuthContext - Listener conflict detected, retrying...');
                    return;
                }
                
                // For other errors, fallback to student role
                setUserRole('student');
            }
        );

        // Cleanup function
        return () => {
            console.log('🧹 AuthContext - Cleaning up user data listener for UID:', currentUser.uid);
            if (userDataUnsubscribeRef.current) {
                userDataUnsubscribeRef.current();
                userDataUnsubscribeRef.current = null;
            }
        };
    }, [currentUser?.uid]); // Only depend on UID changes

    const logout = async () => {
        try {
            await signOut(auth);
            setCurrentUser(null);
            setUserRole(null);
            setUserData(null);
        } catch (error) {
            console.error('Error signing out:', error);
            throw error;
        }
    };

    const value = {
        currentUser,
        userRole,
        userData,
        loading,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;