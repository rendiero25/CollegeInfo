/**
 * Test Bookmark Access dengan Firebase Rules yang diperbaiki
 * Jalankan di browser console setelah login untuk test bookmark access
 */

console.log('🧪 Testing Bookmark Access dengan Fixed Firebase Rules');

// Import Firebase functions (untuk browser console)
const testBookmarkAccess = async () => {
    try {
        // Check if user is authenticated
        const user = window.firebase?.auth()?.currentUser;
        if (!user) {
            console.error('❌ User not authenticated. Please login first.');
            return;
        }

        console.log('✅ User authenticated:', user.uid);
        console.log('📧 Email:', user.email);

        const db = window.firebase.firestore();
        
        // Test 1: Access bookmark collection structure
        console.log('\n🔖 Test 1: Testing bookmark subcollection access...');
        
        const bmUnivRef = db.collection('users').doc(user.uid).collection('bookmark').doc('bmUniv');
        const bmSchoRef = db.collection('users').doc(user.uid).collection('bookmark').doc('bmScho');
        
        try {
            const bmUnivDoc = await bmUnivRef.get();
            console.log('✅ bmUniv document accessible:', bmUnivDoc.exists);
            if (bmUnivDoc.exists) {
                const data = bmUnivDoc.data();
                console.log('   Universities bookmarks:', data.universities?.length || 0);
            }
        } catch (error) {
            console.error('❌ bmUniv access error:', error.code, error.message);
        }
        
        try {
            const bmSchoDoc = await bmSchoRef.get();
            console.log('✅ bmScho document accessible:', bmSchoDoc.exists);
            if (bmSchoDoc.exists) {
                const data = bmSchoDoc.data();
                console.log('   Scholarships bookmarks:', data.scholarships?.length || 0);
            }
        } catch (error) {
            console.error('❌ bmScho access error:', error.code, error.message);
        }
        
        // Test 2: Test other subcollections
        console.log('\n📋 Test 2: Testing other subcollections...');
        
        try {
            const appStatusRef = db.collection('users').doc(user.uid).collection('applicationStatus');
            const appSnapshot = await appStatusRef.limit(1).get();
            console.log('✅ applicationStatus accessible:', appSnapshot.size, 'documents');
        } catch (error) {
            console.error('❌ applicationStatus access error:', error.code);
        }
        
        try {
            const activityRef = db.collection('users').doc(user.uid).collection('activityLogs');
            const activitySnapshot = await activityRef.limit(1).get();
            console.log('✅ activityLogs accessible:', activitySnapshot.size, 'documents');
        } catch (error) {
            console.error('❌ activityLogs access error:', error.code);
        }
        
        console.log('\n🎉 Bookmark access test completed!');
        console.log('✅ If you see checkmarks above, your Firebase Rules are working correctly');
        console.log('❌ If you see errors, the Firebase Rules may not be updated yet');
        
    } catch (error) {
        console.error('❌ Test failed:', error);
    }
};

// Test individual bookmark service functions
const testBookmarkService = async () => {
    try {
        console.log('\n🔧 Testing BookmarkService functions...');
        
        // Test useBookmark hook if available
        if (window.React && window.useBookmark) {
            console.log('✅ useBookmark hook available, testing...');
            // This would need to be tested in the actual React component
        } else {
            console.log('⚠️ useBookmark hook not available in console, test in React component');
        }
        
        console.log('\n📋 TO TEST IN REACT COMPONENT:');
        console.log('1. Go to DashboardStudent page');
        console.log('2. Check browser console for bookmark loading messages');
        console.log('3. Try bookmarking a university or scholarship');
        console.log('4. Check if bookmarks appear in the Bookmarks tab');
        
    } catch (error) {
        console.error('❌ BookmarkService test failed:', error);
    }
};

// Make functions available globally
window.testBookmarkAccess = testBookmarkAccess;
window.testBookmarkService = testBookmarkService;

console.log('\n🚀 Available test functions:');
console.log('- testBookmarkAccess() - Test Firebase Rules for bookmark access');
console.log('- testBookmarkService() - Test BookmarkService functions');
console.log('\n💡 Make sure you are logged in before running tests!');

// Auto-run basic test if user is already authenticated
if (typeof window !== 'undefined' && window.firebase?.auth()?.currentUser) {
    console.log('\n🔄 Auto-running bookmark access test...');
    setTimeout(testBookmarkAccess, 1000);
}
