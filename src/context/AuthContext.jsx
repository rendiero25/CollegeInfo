import { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../firebase/config';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

// Create the context first
const AuthContext = createContext();

export const useAuth = () => {
    return useContext(AuthContext);
};

const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [userRole, setUserRole] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                setCurrentUser(user);

                // Get user role from Firestore
                try {
                    // First check if user is admin
                    const adminDoc = await getDoc(doc(db, 'admins', user.uid));
                    if (adminDoc.exists()) {
                        setUserRole('admin');
                    } else {
                        // Check users collection for role
                        const userDoc = await getDoc(doc(db, 'users', user.uid));
                        if (userDoc.exists()) {
                            const userData = userDoc.data();
                            console.log('🔍 AuthContext - User data from Firestore:', userData);
                            console.log('🔍 AuthContext - User role from data:', userData.role);
                            console.log('🔍 AuthContext - User email:', userData.email);
                            
                            // Use the actual role from user document (student, parent, etc.)
                            const userRole = userData.role || 'student';
                            console.log('🔍 AuthContext - Final role assigned:', userRole);
                            
                            // Special logging for parent role detection
                            if (userRole === 'parent') {
                                console.log('🔍 AuthContext - ✅ PARENT ROLE DETECTED!');
                                console.log('🔍 AuthContext - This user should redirect to /dashboard-parent');
                                console.log('🔍 AuthContext - Current URL:', window.location.pathname);
                                
                                // Enhanced parent role debugging
                                if (window.location.pathname.includes('dashboard-student')) {
                                    console.log('🚨 AuthContext - PARENT USER ON STUDENT DASHBOARD - THIS IS THE BUG!');
                                    console.log('🔍 AuthContext - Possible causes:');
                                    console.log('   1. AuthContext loaded after initial redirect');
                                    console.log('   2. Race condition between SignIn and AuthContext');
                                    console.log('   3. SignIn.jsx checkUserRole returning wrong value');
                                    console.log('💡 AuthContext - Run debugCompleteAuthFlow() in console for detailed analysis');
                                }
                            }
                            
                            setUserRole(userRole);
                        } else {
                            console.log('🔍 AuthContext - User not found in Firestore, defaulting to student');
                            console.log('🔍 AuthContext - User UID:', user.uid);
                            console.log('🔍 AuthContext - User email:', user.email);
                            console.log('🚨 AuthContext - MISSING USER DOCUMENT - This could be the root cause!');
                            setUserRole('student'); // Default role for new users
                        }
                    }
                } catch (error) {
                    console.error('Error fetching user role:', error);
                    
                    // Handle specific Firebase errors
                    if (error.code === 'permission-denied') {
                        console.warn('Permission denied when fetching user role. This usually means Firebase Security Rules need to be updated.');
                        console.warn('Please check Firebase Console > Firestore > Rules');
                    } else if (error.code === 'unavailable') {
                        console.warn('Firebase service unavailable. Using default role.');
                    } else if (error.code === 'failed-precondition') {
                        console.warn('Firebase client is offline. Using default role.');
                    }
                    
                    setUserRole('student'); // Default role on error
                }
            } else {
                setCurrentUser(null);
                setUserRole(null);
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const logout = async () => {
        try {
            await signOut(auth);
            setCurrentUser(null);
            setUserRole(null);
        } catch (error) {
            console.error('Error signing out:', error);
            throw error;
        }
    };

    const value = {
        currentUser,
        userRole,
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