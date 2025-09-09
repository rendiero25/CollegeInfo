// 🔍 LOGIN REDIRECT DEBUG SCRIPT
// Copy-paste ke browser console untuk debug redirect issues

console.log('🚀 STARTING LOGIN REDIRECT DIAGNOSIS...');

// 1. Check current authentication state
if (window.auth && window.auth.currentUser) {
    const user = window.auth.currentUser;
    console.log('👤 Current User:', {
        uid: user.uid,
        email: user.email,
        emailVerified: user.emailVerified
    });
} else {
    console.log('❌ No authenticated user found');
}

// 2. Check AuthContext state
if (window.React) {
    console.log('🔍 Checking AuthContext state...');
    // This will help identify if AuthContext is working
}

// 3. Check Firestore role data
const checkUserRole = async () => {
    if (!window.auth.currentUser) {
        console.log('❌ No user to check role for');
        return;
    }
    
    const uid = window.auth.currentUser.uid;
    console.log('🔍 Checking role for UID:', uid);
    
    try {
        // Check admin collection
        const adminDocRef = window.db.collection ? 
            window.db.collection('admins').doc(uid) : 
            window.firebase.firestore().doc(`admins/${uid}`);
            
        const adminDoc = await adminDocRef.get();
        if (adminDoc.exists) {
            console.log('✅ User is ADMIN:', adminDoc.data());
            return 'admin';
        }
        
        // Check users collection
        const userDocRef = window.db.collection ? 
            window.db.collection('users').doc(uid) : 
            window.firebase.firestore().doc(`users/${uid}`);
            
        const userDoc = await userDocRef.get();
        if (userDoc.exists) {
            const userData = userDoc.data();
            console.log('✅ User data:', userData);
            console.log('✅ User role:', userData.role);
            return userData.role;
        } else {
            console.log('❌ User document not found in Firestore');
            return null;
        }
    } catch (error) {
        console.error('❌ Error checking role:', error);
        return null;
    }
};

// 4. Manual redirect function
const manualRedirect = (role) => {
    const routes = {
        'admin': '/dashboard-admin',
        'student': '/dashboard-student', 
        'parent': '/dashboard-parent'
    };
    
    const path = routes[role] || '/dashboard-student';
    console.log(`🚀 Manual redirect to: ${path}`);
    window.location.href = path;
};

// 5. Complete diagnosis
const runDiagnosis = async () => {
    console.log('\n🔍 RUNNING COMPLETE DIAGNOSIS...');
    
    const role = await checkUserRole();
    console.log('\n📋 DIAGNOSIS RESULTS:');
    console.log('Current URL:', window.location.pathname);
    console.log('Detected Role:', role);
    
    if (role) {
        const expectedPath = role === 'admin' ? '/dashboard-admin' : 
                           role === 'parent' ? '/dashboard-parent' : '/dashboard-student';
        console.log('Expected Path:', expectedPath);
        
        if (window.location.pathname !== expectedPath) {
            console.log('🚨 MISMATCH DETECTED!');
            console.log('💡 Run manualRedirect("' + role + '") to fix');
        } else {
            console.log('✅ User is on correct dashboard');
        }
    }
};

// Export functions to window
window.debugLogin = {
    checkUserRole,
    manualRedirect,
    runDiagnosis
};

console.log('\n📋 Available commands:');
console.log('- debugLogin.checkUserRole() - Check user role in Firestore');
console.log('- debugLogin.manualRedirect("admin"|"student"|"parent") - Manual redirect');
console.log('- debugLogin.runDiagnosis() - Complete diagnosis');

// Auto-run diagnosis
runDiagnosis();
