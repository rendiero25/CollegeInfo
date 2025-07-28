// Firebase Security Rules Update & Test Script
// Run this in browser console after updating Firebase rules

console.log('🔥 Firebase Security Rules Test & Update Script');

// Function to test parentchildconnection access
async function testParentChildConnectionAccess() {
    console.log('🧪 Testing parentchildconnection collection access...');
    
    try {
        const { collection, query, where, getDocs } = await import('firebase/firestore');
        const { db, auth } = await import('./src/firebase/config.js');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.error('❌ No authenticated user found');
            return false;
        }
        
        console.log('👤 Testing with user:', currentUser.uid);
        
        // Test reading parentchildconnection as parent
        const parentQuery = query(
            collection(db, 'parentchildconnection'),
            where('parentId', '==', currentUser.uid)
        );
        
        const parentSnapshot = await getDocs(parentQuery);
        console.log('✅ Parent query successful:', parentSnapshot.size, 'documents');
        
        // Test reading parentchildconnection as student
        const studentQuery = query(
            collection(db, 'parentchildconnection'),
            where('studentId', '==', currentUser.uid)
        );
        
        const studentSnapshot = await getDocs(studentQuery);
        console.log('✅ Student query successful:', studentSnapshot.size, 'documents');
        
        return true;
    } catch (error) {
        console.error('❌ Firebase rules test failed:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        
        if (error.code === 'permission-denied') {
            console.log('🚨 PERMISSION DENIED - Firebase Security Rules need to be updated!');
            console.log('📋 Steps to fix:');
            console.log('1. Go to Firebase Console → Firestore Database → Rules');
            console.log('2. Copy rules from firebase-security-rules-complete.txt');
            console.log('3. Publish the new rules');
            console.log('4. Wait 1-2 minutes for propagation');
        }
        
        return false;
    }
}

// Function to test user document access
async function testUserAccess() {
    console.log('🧪 Testing users collection access...');
    
    try {
        const { doc, getDoc, collection, query, where, getDocs } = await import('firebase/firestore');
        const { db, auth } = await import('./src/firebase/config.js');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.error('❌ No authenticated user found');
            return false;
        }
        
        // Test reading own user document
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        console.log('✅ Own user document access:', userDoc.exists() ? 'SUCCESS' : 'NOT FOUND');
        
        if (userDoc.exists()) {
            console.log('👤 User data:', userDoc.data());
        }
        
        // Test reading student users (for parent role)
        const studentsQuery = query(
            collection(db, 'users'),
            where('role', '==', 'student')
        );
        
        const studentsSnapshot = await getDocs(studentsQuery);
        console.log('✅ Students query successful:', studentsSnapshot.size, 'students found');
        
        return true;
    } catch (error) {
        console.error('❌ User access test failed:', error);
        return false;
    }
}

// Main test function
async function runFirebaseRulesTest() {
    console.log('🚀 Starting Firebase Security Rules Test...');
    console.log('====================================');
    
    const userAccessOK = await testUserAccess();
    console.log('');
    
    const connectionAccessOK = await testParentChildConnectionAccess();
    console.log('');
    
    if (userAccessOK && connectionAccessOK) {
        console.log('✅ ALL TESTS PASSED! Firebase rules are working correctly.');
        console.log('🎉 DashboardParent should now work without permission errors.');
    } else {
        console.log('❌ SOME TESTS FAILED! Please update Firebase Security Rules.');
        console.log('📁 Use the rules from: firebase-security-rules-complete.txt');
        console.log('🔗 Firebase Console: https://console.firebase.google.com/');
    }
    
    console.log('====================================');
}

// Quick fix function for immediate testing
async function quickFixPermissions() {
    console.log('🛠️ Attempting quick permission fix...');
    
    try {
        const { auth } = await import('./src/firebase/config.js');
        const currentUser = auth.currentUser;
        
        if (!currentUser) {
            console.error('❌ No authenticated user found');
            return;
        }
        
        console.log('👤 Current user:', currentUser.uid);
        console.log('📧 Email:', currentUser.email);
        console.log('✅ User is authenticated');
        
        // Force token refresh
        await currentUser.getIdToken(true);
        console.log('🔄 Token refreshed');
        
        console.log('✅ Quick fix completed. Try the dropdown again.');
        
    } catch (error) {
        console.error('❌ Quick fix failed:', error);
    }
}

// Export functions for global use
window.testParentChildConnectionAccess = testParentChildConnectionAccess;
window.testUserAccess = testUserAccess;
window.runFirebaseRulesTest = runFirebaseRulesTest;
window.quickFixPermissions = quickFixPermissions;

// Auto-run test
console.log('🎯 To test Firebase rules, run: runFirebaseRulesTest()');
console.log('🛠️ For quick fix, run: quickFixPermissions()');

// Instructions
console.log('');
console.log('📋 FIREBASE RULES UPDATE INSTRUCTIONS:');
console.log('1. Go to https://console.firebase.google.com/');
console.log('2. Select your project');
console.log('3. Go to Firestore Database → Rules');
console.log('4. Copy content from firebase-security-rules-complete.txt');
console.log('5. Replace all existing rules and publish');
console.log('6. Wait 1-2 minutes for rules to propagate');
console.log('7. Run runFirebaseRulesTest() to verify');
