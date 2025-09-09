// 🚀 AUTO-REDIRECT SCRIPT FOR AUTHENTICATED USERS
// Place this in public/auto-redirect.js and load in index.html

console.log('🔍 Checking for authenticated user redirect...');

// Function to check if user should be redirected
const checkAuthRedirect = () => {
    // Only run on sign-in page
    if (window.location.pathname !== '/signin') {
        return;
    }

    // Wait for Firebase to initialize
    setTimeout(() => {
        if (window.auth && window.auth.currentUser && window.db) {
            const user = window.auth.currentUser;
            console.log('🔍 Found authenticated user on sign-in page:', user.email);
            
            // Check user role and redirect
            checkUserRoleAndRedirect(user.uid);
        }
    }, 1000);
};

// Function to check role and redirect
const checkUserRoleAndRedirect = async (uid) => {
    try {
        console.log('🔍 Checking role for auto-redirect:', uid);
        
        // Check admin collection
        const adminDoc = await window.db.collection('admins').doc(uid).get();
        if (adminDoc.exists) {
            console.log('🚀 Auto-redirecting admin to dashboard');
            window.location.href = '/dashboard-admin';
            return;
        }
        
        // Check users collection
        const userDoc = await window.db.collection('users').doc(uid).get();
        if (userDoc.exists) {
            const userData = userDoc.data();
            const role = userData.role || 'student';
            
            console.log('🚀 Auto-redirecting', role, 'to dashboard');
            
            const redirectPath = role === 'parent' ? '/dashboard-parent' : '/dashboard-student';
            window.location.href = redirectPath;
        } else {
            console.log('🚀 Auto-redirecting to student dashboard (default)');
            window.location.href = '/dashboard-student';
        }
    } catch (error) {
        console.error('Auto-redirect error:', error);
        // Don't redirect if there's an error
    }
};

// Run check when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkAuthRedirect);
} else {
    checkAuthRedirect();
}

// Also check after a delay for Firebase initialization
setTimeout(checkAuthRedirect, 2000);
