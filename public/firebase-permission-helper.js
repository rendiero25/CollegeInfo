// ====================================
// 🛠️ FIREBASE PERMISSION FIX HELPER
// ====================================
// Paste script ini di browser console untuk diagnose dan fix permission issues

console.log('🔥 Firebase Permission Fix Helper Loaded');
console.log('📋 Available Commands:');
console.log('  - diagnosePermissionIssue()');
console.log('  - testCurrentPermissions()');
console.log('  - showFixInstructions()');

// Function to diagnose the exact permission issue
async function diagnosePermissionIssue() {
    console.log('🔍 Diagnosing Firebase permission issue...');
    console.log('================================');
    
    try {
        // Check if Firebase is loaded
        const firebaseConfig = await import('./src/firebase/config.js');
        const { auth, db } = firebaseConfig;
        console.log('✅ Firebase modules loaded successfully');
        
        // Check authentication
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.log('❌ ISSUE FOUND: User not authenticated');
            console.log('💡 SOLUTION: Please login first');
            return;
        }
        
        console.log('✅ User authenticated:', currentUser.uid);
        console.log('📧 Email:', currentUser.email);
        
        // Test parentchildconnection access
        const { collection, query, where, getDocs } = await import('firebase/firestore');
        
        console.log('🧪 Testing parentchildconnection access...');
        
        const connectionsRef = collection(db, 'parentchildconnection');
        const testQuery = query(
            connectionsRef,
            where('parentId', '==', currentUser.uid)
        );
        
        const snapshot = await getDocs(testQuery);
        console.log('✅ SUCCESS: parentchildconnection accessible');
        console.log('📊 Found', snapshot.size, 'connection documents');
        
        // Test users collection access
        console.log('🧪 Testing users collection access...');
        const usersQuery = query(
            collection(db, 'users'),
            where('role', '==', 'student')
        );
        
        const usersSnapshot = await getDocs(usersQuery);
        console.log('✅ SUCCESS: users collection accessible');
        console.log('👥 Found', usersSnapshot.size, 'student users');
        
        console.log('');
        console.log('🎉 ALL PERMISSIONS WORKING CORRECTLY!');
        console.log('✅ No Firebase rules update needed');
        
    } catch (error) {
        console.log('❌ PERMISSION ERROR DETECTED:');
        console.log('Code:', error.code);
        console.log('Message:', error.message);
        
        if (error.code === 'permission-denied') {
            console.log('');
            console.log('🚨 FIREBASE SECURITY RULES NEED UPDATE');
            console.log('📋 Run: showFixInstructions()');
        } else {
            console.log('');
            console.log('⚠️ Unexpected error. Check network connection.');
        }
    }
}

// Function to test current permissions specifically for the dropdown issue
async function testCurrentPermissions() {
    console.log('🧪 Testing permissions for DashboardParent dropdown...');
    
    try {
        const { collection, query, where, getDocs } = await import('firebase/firestore');
        const { db, auth } = await import('./src/firebase/config.js');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.log('❌ Please login first');
            return;
        }
        
        // This is the exact query that fails in checkConnectionStatus
        const connectionsRef = collection(db, 'parentchildconnection');
        const q = query(
            connectionsRef,
            where('parentId', '==', currentUser.uid),
            where('studentId', '==', 'dummy-student-id')  // Using dummy ID for test
        );
        
        await getDocs(q);
        console.log('✅ Dropdown query would work - permissions OK');
        
    } catch (error) {
        console.log('❌ Dropdown query would fail with error:', error.message);
        
        if (error.code === 'permission-denied') {
            console.log('🔧 SOLUTION: Update Firebase Security Rules');
            showFixInstructions();
        }
    }
}

// Function to show detailed fix instructions
function showFixInstructions() {
    console.log('');
    console.log('🛠️ FIREBASE SECURITY RULES FIX INSTRUCTIONS');
    console.log('===========================================');
    console.log('');
    console.log('1. Open Firebase Console:');
    console.log('   https://console.firebase.google.com/');
    console.log('');
    console.log('2. Navigate to your project → Firestore Database → Rules');
    console.log('');
    console.log('3. Replace ALL existing rules with this:');
    console.log('');
    console.log(`
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Users collection
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      allow read: if request.auth != null && resource.data.role == 'student';
    }
    
    // Parent-Child Connection collection - THIS IS THE IMPORTANT ONE
    match /parentchildconnection/{connectionId} {
      allow read, write: if request.auth != null && 
        (resource.data.parentId == request.auth.uid || 
         resource.data.studentId == request.auth.uid ||
         request.data.parentId == request.auth.uid || 
         request.data.studentId == request.auth.uid);
    }
    
    // Legacy collection
    match /parent_student_connections/{connectionId} {
      allow read, write: if request.auth != null && 
        (resource.data.parentId == request.auth.uid || 
         resource.data.studentId == request.auth.uid);
    }
    
    // Other collections
    match /universities/{universityId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    match /scholarships/{scholarshipId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    match /notifications/{notificationId} {
      allow read, write: if request.auth != null && 
        (resource.data.userId == request.auth.uid || 
         request.data.userId == request.auth.uid);
      allow create: if request.auth != null;
    }
    
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
    `);
    console.log('');
    console.log('4. Click "Publish" button');
    console.log('');
    console.log('5. Wait 1-2 minutes for rules to propagate');
    console.log('');
    console.log('6. Refresh this page and try the dropdown again');
    console.log('');
    console.log('7. Run diagnosePermissionIssue() to verify fix');
}

// Make functions globally available
window.diagnosePermissionIssue = diagnosePermissionIssue;
window.testCurrentPermissions = testCurrentPermissions;
window.showFixInstructions = showFixInstructions;

// Auto-run diagnosis
console.log('');
console.log('🚀 Auto-running permission diagnosis...');
diagnosePermissionIssue();
