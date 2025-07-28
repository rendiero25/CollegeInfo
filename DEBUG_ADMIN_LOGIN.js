// 🔧 DEBUG SCRIPT: ADMIN LOGIN ISSUE DIAGNOSIS
// Copy dan paste script ini di browser console (F12) setelah login

window.debugAdminIssue = async function() {
    console.log('🔍 ===== DEBUGGING ADMIN LOGIN ISSUE =====');
    
    // Get current auth user
    const auth = window.firebase?.auth?.() || window.auth;
    const user = auth?.currentUser;
    
    if (!user) {
        console.log('❌ No authenticated user found');
        return;
    }
    
    console.log('👤 Current User Info:');
    console.log('   UID:', user.uid);
    console.log('   Email:', user.email);
    console.log('   Email Verified:', user.emailVerified);
    
    // Check if user exists in admins collection
    try {
        const db = window.firebase?.firestore?.() || window.db;
        console.log('\n🔍 Checking admins collection...');
        
        const adminDocRef = db.collection('admins').doc(user.uid);
        const adminDoc = await adminDocRef.get();
        
        console.log('📋 Admin Document Check:');
        console.log('   Admin doc exists:', adminDoc.exists);
        if (adminDoc.exists) {
            console.log('   Admin data:', adminDoc.data());
        }
        
        // Check users collection 
        console.log('\n🔍 Checking users collection...');
        const userDocRef = db.collection('users').doc(user.uid);
        const userDoc = await userDocRef.get();
        
        console.log('📋 User Document Check:');
        console.log('   User doc exists:', userDoc.exists);
        if (userDoc.exists) {
            const userData = userDoc.data();
            console.log('   User data:', userData);
            console.log('   User role:', userData.role);
        }
        
        // Check current page
        console.log('\n🌐 Current Page Info:');
        console.log('   Current URL:', window.location.href);
        console.log('   Pathname:', window.location.pathname);
        
        // Recommendations
        console.log('\n💡 RECOMMENDATIONS:');
        
        if (!adminDoc.exists && (!userDoc.exists || userDoc.data()?.role !== 'admin')) {
            console.log('❌ ISSUE FOUND: User is not in admins collection AND role is not admin');
            console.log('🔧 SOLUTIONS:');
            console.log('   1. Add user to admins collection:');
            console.log(`      - Go to Firebase Console > Firestore`);
            console.log(`      - Create document in 'admins' collection with ID: ${user.uid}`);
            console.log(`      - Add fields: { email: "${user.email}", role: "admin", createdAt: timestamp }`);
            console.log('   2. OR set role in users collection:');
            console.log(`      - Update users/${user.uid} document with: { role: "admin" }`);
        } else if (adminDoc.exists || userDoc.data()?.role === 'admin') {
            console.log('✅ User has admin privileges');
            console.log('🔧 If still redirecting to student dashboard, check:');
            console.log('   1. Clear browser cache and cookies');
            console.log('   2. Log out and log in again');
            console.log('   3. Check Firebase Security Rules');
            console.log('   4. Check AuthContext.jsx role detection logic');
        }
        
    } catch (error) {
        console.error('❌ Error during diagnosis:', error);
        if (error.code === 'permission-denied') {
            console.log('🔧 Permission denied error suggests Firebase Security Rules issue');
            console.log('   Update Firebase rules to allow reading admins collection');
        }
    }
};

// Auto-run diagnosis
window.debugAdminIssue();

console.log('🔧 Debug script loaded. Run debugAdminIssue() anytime to diagnose admin login issues.');
