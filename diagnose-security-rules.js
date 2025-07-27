import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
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

console.log('=== FIREBASE SECURITY RULES DIAGNOSTIC ===');

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

async function diagnoseSecurityRules() {
  console.log('\n🔍 Diagnosing Firebase Security Rules...');
  console.log('Project:', firebaseConfig.projectId);
  
  // Test 1: Public access to universities
  console.log('\n1. Testing public access to universities collection...');
  try {
    const universitiesRef = collection(db, 'universities');
    const q = query(universitiesRef, limit(1));
    const snapshot = await getDocs(q);
    console.log('✅ SUCCESS: Universities collection is publicly readable');
    console.log('   Documents found:', snapshot.size);
  } catch (error) {
    console.log('❌ FAILED: Universities collection requires authentication');
    console.log('   Error:', error.code);
  }
  
  // Test 2: Public access to scholarships
  console.log('\n2. Testing public access to scholarships collection...');
  try {
    const scholarshipsRef = collection(db, 'scholarships');
    const q = query(scholarshipsRef, limit(1));
    const snapshot = await getDocs(q);
    console.log('✅ SUCCESS: Scholarships collection is publicly readable');
    console.log('   Documents found:', snapshot.size);
  } catch (error) {
    console.log('❌ FAILED: Scholarships collection requires authentication');
    console.log('   Error:', error.code);
  }
  
  // Test 3: Access to users collection (should be restricted)
  console.log('\n3. Testing access to users collection (should be restricted)...');
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, limit(1));
    const snapshot = await getDocs(q);
    console.log('⚠️ WARNING: Users collection is publicly readable (security risk!)');
    console.log('   Documents found:', snapshot.size);
  } catch (error) {
    console.log('✅ GOOD: Users collection is properly protected');
    console.log('   Error:', error.code);
  }
  
  console.log('\n📋 DIAGNOSIS COMPLETE');
  console.log('==================');
  
  console.log('\n🔧 RECOMMENDED ACTIONS:');
  console.log('1. Update Firebase Security Rules to allow public read for universities/scholarships');
  console.log('2. Ensure users collection remains protected');
  console.log('3. Allow authenticated users to access their own user data');
  
  console.log('\n📝 Copy this to Firebase Console > Firestore > Rules:');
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
    
    // User data - only accessible by the user themselves
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      
      // Subcollections (bookmark, applicationStatus, etc.)
      match /{subcollection=**} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
    
    // Activity logs - authenticated users only
    match /activity_logs/{document} {
      allow read, write: if request.auth != null;
    }
    
    // Admin collection
    match /admins/{document} {
      allow read, write: if request.auth != null && request.auth.uid == resource.id;
    }
  }
}
`);
  
  console.log('\n🚀 After updating rules, your app should work without permission errors!');
}

diagnoseSecurityRules().catch(console.error);
