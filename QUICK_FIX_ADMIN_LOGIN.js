// 🚨 QUICK FIX: ADMIN LOGIN ISSUE
// Copy dan paste script ini di browser console (F12) untuk fix admin yang masuk ke DashboardStudent

window.quickFixAdminLogin = async function() {
    console.log('🔧 ===== QUICK FIX: ADMIN LOGIN ISSUE =====');
    
    try {
        // Import Firebase modules dari window jika tersedia
        const auth = window.firebase?.auth?.() || window.auth;
        const db = window.firebase?.firestore?.() || window.db;
        
        if (!auth || !db) {
            console.error('❌ Firebase not initialized. Make sure you are on the website with Firebase loaded.');
            return;
        }
        
        const user = auth.currentUser;
        if (!user) {
            console.error('❌ No user logged in. Please log in first.');
            return;
        }
        
        console.log('👤 Current User:', user.email, '(UID:', user.uid + ')');
        
        // Step 1: Check current admin status
        console.log('\n🔍 Step 1: Checking current admin status...');
        
        const adminDocRef = db.collection('admins').doc(user.uid);
        const adminDoc = await adminDocRef.get();
        const isInAdminsCollection = adminDoc.exists();
        
        const userDocRef = db.collection('users').doc(user.uid);
        const userDoc = await userDocRef.get();
        const userRole = userDoc.exists() ? userDoc.data().role : null;
        
        console.log('📋 Admin collection status:', isInAdminsCollection);
        console.log('📋 User role in users collection:', userRole);
        
        // Step 2: Determine if user should be admin
        console.log('\n🎯 Step 2: Admin status determination...');
        
        const shouldBeAdmin = isInAdminsCollection || userRole === 'admin';
        console.log('🔍 Should be admin:', shouldBeAdmin);
        
        if (!shouldBeAdmin) {
            console.log('❌ User is not configured as admin. Manual setup required:');
            console.log('📝 OPTION 1: Add to admins collection');
            console.log(`   - Go to Firebase Console > Firestore`);
            console.log(`   - Create document in 'admins' collection with ID: ${user.uid}`);
            console.log(`   - Add data: { email: "${user.email}", role: "admin", createdAt: new Date() }`);
            console.log('📝 OPTION 2: Update users collection');
            console.log(`   - Update users/${user.uid} document`);
            console.log(`   - Set field: role = "admin"`);
            return;
        }
        
        // Step 3: Fix missing admin document or role
        console.log('\n🔧 Step 3: Applying fixes...');
        
        let fixesApplied = [];
        
        // Fix 1: Ensure admin document exists
        if (!isInAdminsCollection) {
            console.log('🔧 Creating admin document...');
            await adminDocRef.set({
                email: user.email,
                role: 'admin',
                createdAt: new Date(),
                updatedAt: new Date(),
                name: user.displayName || user.email.split('@')[0]
            });
            fixesApplied.push('Created admin document');
            console.log('✅ Admin document created');
        }
        
        // Fix 2: Ensure user role is admin
        if (userDoc.exists() && userRole !== 'admin') {
            console.log('🔧 Updating user role to admin...');
            await userDocRef.update({
                role: 'admin',
                updatedAt: new Date()
            });
            fixesApplied.push('Updated user role to admin');
            console.log('✅ User role updated to admin');
        } else if (!userDoc.exists()) {
            console.log('🔧 Creating user document with admin role...');
            await userDocRef.set({
                email: user.email,
                role: 'admin',
                name: user.displayName || user.email.split('@')[0],
                createdAt: new Date(),
                updatedAt: new Date(),
                status: 'active'
            });
            fixesApplied.push('Created user document with admin role');
            console.log('✅ User document created with admin role');
        }
        
        // Step 4: Force refresh AuthContext
        console.log('\n🔄 Step 4: Refreshing authentication...');
        
        // Clear any cached user data
        if (window.localStorage) {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.includes('firebase') || key.includes('auth') || key.includes('user')) {
                    localStorage.removeItem(key);
                }
            });
        }
        
        // Trigger a re-authentication to refresh role
        await user.reload();
        
        console.log('\n✅ FIXES APPLIED:');
        fixesApplied.forEach(fix => console.log('   ✅', fix));
        
        console.log('\n🎉 SUCCESS! Admin login issue fixed.');
        console.log('🔄 NEXT STEPS:');
        console.log('   1. Refresh the page (F5)');
        console.log('   2. If still on student dashboard, log out and log in again');
        console.log('   3. You should now be redirected to /dashboard-admin');
        
        // Auto-redirect if on student dashboard
        if (window.location.pathname === '/dashboard-student') {
            console.log('🔄 Auto-redirecting to admin dashboard...');
            setTimeout(() => {
                window.location.href = '/dashboard-admin';
            }, 2000);
        }
        
    } catch (error) {
        console.error('❌ Error during admin fix:', error);
        
        if (error.code === 'permission-denied') {
            console.log('🔧 Permission error detected. This might be due to Firebase Security Rules.');
            console.log('📝 MANUAL FIX REQUIRED:');
            console.log('   1. Go to Firebase Console > Firestore > Rules');
            console.log('   2. Apply the rules from COMPLETE_FIREBASE_RULES.txt');
            console.log('   3. Run this script again after updating rules');
        }
    }
};

// Auto-run if user is on student dashboard but should be admin
if (window.location.pathname === '/dashboard-student') {
    console.log('🚨 Detected: User on student dashboard - checking if admin fix needed...');
    setTimeout(() => {
        window.quickFixAdminLogin();
    }, 1000);
}

console.log('🔧 Quick fix script loaded. Run quickFixAdminLogin() to fix admin login issues.');
