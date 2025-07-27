// Debug script untuk masalah parent role
// Untuk dijalankan di browser console

console.log('🔧 Parent Role Debug Script v4 Loaded');

// Test database connection dan role checking
async function debugParentRoleIssue() {
    try {
        console.log('🚀 Starting comprehensive parent role debug...');
        
        // 1. Check if user is logged in
        const auth = (await import('/src/firebase/config.js')).auth;
        const currentUser = auth.currentUser;
        
        if (!currentUser) {
            console.log('❌ No user currently logged in');
            return;
        }
        
        console.log('✅ Current user:', {
            uid: currentUser.uid,
            email: currentUser.email,
            emailVerified: currentUser.emailVerified
        });
        
        // 2. Check user document in Firestore
        const { db } = await import('/src/firebase/config.js');
        const { doc, getDoc } = await import('firebase/firestore');
        
        console.log('🔍 Checking user document in Firestore...');
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (!userDoc.exists()) {
            console.log('❌ User document does not exist in Firestore');
            console.log('📝 Creating user document with parent role...');
            
            // Create user document
            const { setDoc } = await import('firebase/firestore');
            await setDoc(userDocRef, {
                email: currentUser.email,
                name: currentUser.displayName || 'Parent User',
                role: 'parent',
                status: 'active',
                createdAt: new Date(),
                updatedAt: new Date(),
                emailVerified: currentUser.emailVerified
            });
            
            console.log('✅ User document created with parent role');
        } else {
            const userData = userDoc.data();
            console.log('✅ User document found:', userData);
            console.log('🏷️ Current role:', userData.role);
            
            if (userData.role !== 'parent') {
                console.log('🔄 Updating role to parent...');
                const { updateDoc } = await import('firebase/firestore');
                await updateDoc(userDocRef, {
                    role: 'parent',
                    updatedAt: new Date()
                });
                console.log('✅ Role updated to parent');
            }
        }
        
        // 3. Test AuthContext behavior
        console.log('🔍 Testing AuthContext behavior...');
        const authContextScript = document.createElement('script');
        authContextScript.textContent = `
            setTimeout(() => {
                const { useAuth } = window.authContextExports || {};
                if (useAuth) {
                    console.log('🔍 AuthContext userRole:', useAuth().userRole);
                } else {
                    console.log('⚠️ AuthContext not accessible from window');
                }
            }, 1000);
        `;
        document.head.appendChild(authContextScript);
        
        // 4. Force page refresh to reload auth state
        console.log('🔄 Forcing auth state reload...');
        setTimeout(() => {
            window.location.reload();
        }, 2000);
        
    } catch (error) {
        console.error('❌ Error in debug:', error);
        
        if (error.code === 'permission-denied') {
            console.log('🚨 Permission denied - checking Firebase Security Rules...');
            console.log('📋 Current Firebase Rules might be blocking access');
            console.log('🔧 Make sure rules allow authenticated users to read/write their own documents');
        }
    }
}

// Quick fix to update current user to parent
async function quickFixToParent() {
    try {
        const auth = (await import('/src/firebase/config.js')).auth;
        const { db } = await import('/src/firebase/config.js');
        const { doc, updateDoc, setDoc } = await import('firebase/firestore');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.log('❌ No user logged in');
            return;
        }
        
        console.log('🔧 Quick fix: Setting user to parent role...');
        
        const userRef = doc(db, 'users', currentUser.uid);
        await setDoc(userRef, {
            email: currentUser.email,
            name: currentUser.displayName || 'Parent User',
            role: 'parent',
            status: 'active',
            createdAt: new Date(),
            updatedAt: new Date(),
            emailVerified: currentUser.emailVerified,
            // Parent specific fields
            childrenInfo: {
                childAge: '17',
                childEducationLevel: 'high-school',
                relationshipToChild: 'parent'
            }
        }, { merge: true });
        
        console.log('✅ User updated to parent role');
        console.log('🔄 Refreshing page in 2 seconds...');
        
        setTimeout(() => {
            window.location.reload();
        }, 2000);
        
    } catch (error) {
        console.error('❌ Error in quick fix:', error);
    }
}

// Check current auth state
async function checkAuthState() {
    try {
        const auth = (await import('/src/firebase/config.js')).auth;
        const currentUser = auth.currentUser;
        
        console.log('👤 Auth State:', {
            isLoggedIn: !!currentUser,
            uid: currentUser?.uid,
            email: currentUser?.email,
            emailVerified: currentUser?.emailVerified
        });
        
        if (currentUser) {
            const { db } = await import('/src/firebase/config.js');
            const { doc, getDoc } = await import('firebase/firestore');
            
            const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
            if (userDoc.exists()) {
                console.log('🗂️ User data:', userDoc.data());
            } else {
                console.log('❌ No user document in Firestore');
            }
        }
        
    } catch (error) {
        console.error('❌ Error checking auth state:', error);
    }
}

// Export functions to window
window.debugParentRoleIssue = debugParentRoleIssue;
window.quickFixToParent = quickFixToParent;
window.checkAuthState = checkAuthState;

console.log('📋 Available functions:');
console.log('1. debugParentRoleIssue() - Comprehensive debug');
console.log('2. quickFixToParent() - Quick fix to parent role');
console.log('3. checkAuthState() - Check current auth state');
console.log('');
console.log('💡 Run quickFixToParent() to quickly fix the parent role issue!');
