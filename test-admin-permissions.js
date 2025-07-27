import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, collection, getDocs, query, limit } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCy5wQEQ6x_OgiSyLfSWOHp6j0TexATwQc",
  authDomain: "college-info-943a6.firebaseapp.com",
  projectId: "college-info-943a6",
  storageBucket: "college-info-943a6.firebasestorage.app",
  messagingSenderId: "629472257006",
  appId: "1:629472257006:web:a11bd364976f23520e24ff",
  measurementId: "G-ZNZNMYZGB3",
};

console.log('=== ADMIN PERMISSIONS DIAGNOSTIC ===');

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

async function testAdminPermissions() {
  console.log('\n🔍 Testing admin permissions...');
  
  // Check if user is authenticated
  const user = auth.currentUser;
  if (!user) {
    console.log('❌ No user authenticated');
    console.log('⚠️ Please sign in as admin to test admin permissions');
    return;
  }
  
  console.log('✅ User authenticated:', user.email);
  
  // Test 1: Can admin read all users?
  console.log('\n1. Testing admin access to ALL users...');
  try {
    const usersRef = collection(db, 'users');
    const usersSnapshot = await getDocs(usersRef);
    console.log('✅ SUCCESS: Admin can read all users');
    console.log('   Users found:', usersSnapshot.size);
  } catch (error) {
    console.log('❌ FAILED: Admin cannot read all users');
    console.log('   Error:', error.code);
  }
  
  // Test 2: Can admin read activity logs?
  console.log('\n2. Testing admin access to activity logs...');
  try {
    const activityRef = collection(db, 'activity_logs');
    const activitySnapshot = await getDocs(query(activityRef, limit(1)));
    console.log('✅ SUCCESS: Admin can read activity logs');
    console.log('   Activities found:', activitySnapshot.size);
  } catch (error) {
    console.log('❌ FAILED: Admin cannot read activity logs');
    console.log('   Error:', error.code);
  }
  
  // Test 3: Can admin access user subcollections?
  console.log('\n3. Testing admin access to user subcollections...');
  try {
    const usersSnapshot = await getDocs(collection(db, 'users'));
    if (usersSnapshot.size > 0) {
      const firstUserId = usersSnapshot.docs[0].id;
      const userActivityRef = collection(db, 'users', firstUserId, 'activityLogs');
      const userActivitySnapshot = await getDocs(query(userActivityRef, limit(1)));
      console.log('✅ SUCCESS: Admin can read user subcollections');
      console.log('   User activities found:', userActivitySnapshot.size);
    }
  } catch (error) {
    console.log('❌ FAILED: Admin cannot read user subcollections');
    console.log('   Error:', error.code);
  }
  
  console.log('\n📋 REQUIRED FIREBASE SECURITY RULES FOR ADMIN:');
  console.log('===============================================');
  console.log(`
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Public read access for universities and scholarships
    match /universities/{document} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    match /scholarships/{document} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    // Admin can access ALL data
    match /{document=**} {
      allow read, write: if request.auth != null && isAdmin();
    }
    
    // User data - accessible by user themselves OR admin
    match /users/{userId} {
      allow read, write: if request.auth != null && 
        (request.auth.uid == userId || isAdmin());
      
      // Subcollections (bookmark, applicationStatus, activityLogs, etc.)
      match /{subcollection=**} {
        allow read, write: if request.auth != null && 
          (request.auth.uid == userId || isAdmin());
      }
    }
    
    // Activity logs - authenticated users can write, admin can read all
    match /activity_logs/{document} {
      allow read: if request.auth != null && isAdmin();
      allow write: if request.auth != null;
    }
    
    // Admin collection
    match /admins/{document} {
      allow read, write: if request.auth != null && 
        (request.auth.uid == resource.id || isAdmin());
    }
    
    // Helper function to check if user is admin
    function isAdmin() {
      return exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }
  }
}
`);
  
  console.log('===============================================');
  console.log('🚀 Steps to fix admin permissions:');
  console.log('1. Copy the rules above');
  console.log('2. Go to Firebase Console > Firestore > Rules');
  console.log('3. Replace existing rules');
  console.log('4. Click "Publish"');
  console.log('5. Wait 1-2 minutes for rules to take effect');
}

// Check authentication state and run test
onAuthStateChanged(auth, (user) => {
  if (user) {
    testAdminPermissions();
  } else {
    console.log('❌ No user authenticated');
    console.log('🔑 Please sign in to your admin account first');
    console.log('   Then run this test again');
  }
});

// Fallback if no auth state change
setTimeout(() => {
  testAdminPermissions();
}, 2000);
