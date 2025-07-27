// Simple debug script to check user role
// Run this in browser console when logged in

window.debugUserRole = async function() {
    console.log('🔍 Debugging user role...');
    
    if (!window.auth || !window.auth.currentUser) {
        console.log('❌ No authenticated user found');
        return;
    }
    
    const currentUser = window.auth.currentUser;
    console.log('👤 Current user UID:', currentUser.uid);
    console.log('📧 Current user email:', currentUser.email);
    console.log('✅ Email verified:', currentUser.emailVerified);
    
    try {
        // Check Firestore for user role
        const userDoc = await window.db.collection('users').doc(currentUser.uid).get();
        
        if (userDoc.exists) {
            const userData = userDoc.data();
            console.log('📄 User data from Firestore:', userData);
            console.log('🏷️ User role:', userData.role);
        } else {
            console.log('❌ User document not found in Firestore');
        }
        
        // Check admins collection
        const adminDoc = await window.db.collection('admins').doc(currentUser.uid).get();
        if (adminDoc.exists) {
            console.log('👑 User is admin:', adminDoc.data());
        } else {
            console.log('👤 User is not admin');
        }
        
    } catch (error) {
        console.error('❌ Error checking user role:', error);
    }
};

console.log('🔧 Debug function loaded. Run window.debugUserRole() in console to check user role.');
