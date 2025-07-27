// Enhanced debug script for parent role authentication issues
// Run this in browser console to debug authentication state

console.log('🔧 Enhanced Parent Role Debug Script v5 Loaded');

// Function to wait for authentication to be ready
async function waitForAuth() {
    return new Promise((resolve) => {
        const checkAuth = () => {
            const auth = window.firebase?.auth?.() || window.auth;
            if (auth && auth.currentUser !== undefined) {
                resolve(auth);
            } else {
                setTimeout(checkAuth, 100);
            }
        };
        checkAuth();
    });
}

// Comprehensive authentication state debug
async function debugAuthenticationState() {
    console.log('🔍 === COMPREHENSIVE AUTHENTICATION DEBUG ===');
    
    try {
        // 1. Check Firebase initialization
        console.log('1️⃣ Checking Firebase initialization...');
        const firebaseApp = window.firebase || (await import('/src/firebase/config.js'));
        console.log('✅ Firebase:', firebaseApp ? 'Loaded' : 'Not loaded');
        
        // 2. Check authentication state
        console.log('\n2️⃣ Checking authentication state...');
        const auth = (await import('/src/firebase/config.js')).auth;
        const currentUser = auth.currentUser;
        
        console.log('Auth object:', auth);
        console.log('Current user:', currentUser);
        
        if (!currentUser) {
            console.log('❌ No user currently authenticated');
            console.log('💡 Please login first');
            return;
        }
        
        console.log('✅ User authenticated:');
        console.log('  - UID:', currentUser.uid);
        console.log('  - Email:', currentUser.email);
        console.log('  - Email verified:', currentUser.emailVerified);
        console.log('  - Display name:', currentUser.displayName);
        
        // 3. Check Firestore user document
        console.log('\n3️⃣ Checking Firestore user document...');
        const { db } = await import('/src/firebase/config.js');
        const { doc, getDoc } = await import('firebase/firestore');
        
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (!userDoc.exists()) {
            console.log('❌ User document not found in Firestore');
            console.log('🔧 Creating user document...');
            
            const { setDoc } = await import('firebase/firestore');
            await setDoc(userDocRef, {
                uid: currentUser.uid,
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
            console.log('✅ User document found:');
            console.log('  - Role:', userData.role);
            console.log('  - Name:', userData.name);
            console.log('  - Status:', userData.status);
            console.log('  - Full data:', userData);
            
            if (userData.role !== 'parent') {
                console.log('🔄 Role is not parent, updating...');
                const { updateDoc } = await import('firebase/firestore');
                await updateDoc(userDocRef, {
                    role: 'parent',
                    updatedAt: new Date()
                });
                console.log('✅ Role updated to parent');
            }
        }
        
        // 4. Check current URL and routing
        console.log('\n4️⃣ Checking routing state...');
        console.log('Current URL:', window.location.href);
        console.log('Pathname:', window.location.pathname);
        
        if (window.location.pathname.includes('dashboard-student')) {
            console.log('⚠️ Currently on STUDENT dashboard');
            console.log('🔄 This user should be on PARENT dashboard');
            console.log('💡 Run: window.location.href = "/dashboard-parent"');
        } else if (window.location.pathname.includes('dashboard-parent')) {
            console.log('✅ Currently on PARENT dashboard - correct!');
        }
        
        // 5. Check AuthContext state (if available)
        console.log('\n5️⃣ Checking AuthContext state...');
        if (window.React && window.authContext) {
            console.log('AuthContext available:', window.authContext);
        } else {
            console.log('AuthContext not directly accessible from console');
        }
        
        console.log('\n✅ Authentication debug completed!');
        
    } catch (error) {
        console.error('❌ Error during authentication debug:', error);
        
        if (error.code === 'permission-denied') {
            console.log('🚨 Permission denied - check Firebase Security Rules');
        }
    }
}

// Quick redirect to parent dashboard
function redirectToParentDashboard() {
    console.log('🔄 Redirecting to parent dashboard...');
    window.location.href = '/dashboard-parent';
}

// Check if current page load has authentication ready
function checkPageLoadAuth() {
    console.log('📄 Checking page load authentication state...');
    
    const intervalId = setInterval(() => {
        const auth = window.firebase?.auth?.() || window.auth;
        if (auth && auth.currentUser !== undefined) {
            clearInterval(intervalId);
            
            if (auth.currentUser) {
                console.log('✅ Authentication ready on page load');
                console.log('👤 User:', auth.currentUser.email);
                
                // Auto-check if user should be on parent dashboard
                if (window.location.pathname.includes('dashboard-student')) {
                    console.log('⚠️ Parent user on student dashboard - this is the bug!');
                    console.log('💡 Run: redirectToParentDashboard()');
                }
            } else {
                console.log('❌ No user authenticated on page load');
            }
        }
    }, 100);
    
    // Stop checking after 10 seconds
    setTimeout(() => {
        clearInterval(intervalId);
        console.log('⏰ Page load auth check timeout');
    }, 10000);
}

// Export functions to window
window.debugAuthenticationState = debugAuthenticationState;
window.redirectToParentDashboard = redirectToParentDashboard;
window.checkPageLoadAuth = checkPageLoadAuth;

// Auto-run page load check
checkPageLoadAuth();

console.log('📋 Available debug functions:');
console.log('1. debugAuthenticationState() - Comprehensive auth debug');
console.log('2. redirectToParentDashboard() - Force redirect to parent dashboard');
console.log('3. checkPageLoadAuth() - Check auth state on page load');
console.log('');
console.log('🎯 Quick fix: If parent user is on student dashboard, run:');
console.log('   redirectToParentDashboard()');
