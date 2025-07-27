import { initializeApp } from "firebase/app";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, collection, getDocs, query, limit } from "firebase/firestore";

// Konfigurasi Firebase yang BENAR (sama dengan src/firebase/config.js)
const firebaseConfig = {
  apiKey: "AIzaSyCy5wQEQ6x_OgiSyLfSWOHp6j0TexATwQc",
  authDomain: "college-info-943a6.firebaseapp.com",
  projectId: "college-info-943a6",
  storageBucket: "college-info-943a6.firebasestorage.app",
  messagingSenderId: "629472257006",
  appId: "1:629472257006:web:a11bd364976f23520e24ff",
  measurementId: "G-ZNZNMYZGB3",
};

console.log('=== FIREBASE CONNECTION & SECURITY RULES TEST ===');
console.log('Project ID:', firebaseConfig.projectId);

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

async function testFirebaseAccess() {
  console.log('\n1. Testing Firebase initialization...');
  console.log('✅ Firebase app initialized');
  console.log('✅ Firestore initialized');
  console.log('✅ Auth initialized');

  console.log('\n2. Testing current authentication state...');
  
  // Check if user is authenticated
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      console.log('✅ User is authenticated:', user.email);
      console.log('User ID:', user.uid);
      await testWithAuthentication(user.uid);
    } else {
      console.log('❌ No user authenticated');
      await testWithoutAuthentication();
    }
  });
}

async function testWithoutAuthentication() {
  console.log('\n3. Testing access WITHOUT authentication...');
  
  try {
    const universitiesRef = collection(db, 'universities');
    const q = query(universitiesRef, limit(1));
    const snapshot = await getDocs(q);
    
    console.log('✅ SUCCESS: Can access universities without auth');
    console.log('Documents found:', snapshot.size);
  } catch (error) {
    console.log('❌ BLOCKED: Cannot access without authentication');
    console.log('Error code:', error.code);
    console.log('Error message:', error.message);
    
    if (error.code === 'permission-denied') {
      console.log('\n🔒 DIAGNOSIS: Security rules require authentication');
      console.log('📝 SOLUTION NEEDED: Update Firestore Security Rules');
      showSecurityRulesSolution();
    }
  }
}

async function testWithAuthentication(userId) {
  console.log('\n4. Testing access WITH authentication...');
  
  try {
    // Test universities collection
    const universitiesRef = collection(db, 'universities');
    const universitiesSnapshot = await getDocs(universitiesRef);
    console.log('✅ Universities accessible:', universitiesSnapshot.size, 'documents');
    
    // Test user document
    const userDocRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userDocRef);
    console.log('✅ User document exists:', userDoc.exists());
    
    // Test user subcollections
    if (userDoc.exists()) {
      const bookmarkRef = collection(db, 'users', userId, 'bookmark');
      const bookmarkSnapshot = await getDocs(bookmarkRef);
      console.log('✅ Bookmark subcollection accessible:', bookmarkSnapshot.size, 'documents');
    }
    
    console.log('\n✅ ALL TESTS PASSED with authentication!');
    
  } catch (error) {
    console.log('❌ ERROR even with authentication:', error.code);
    console.log('Error message:', error.message);
  }
}

function showSecurityRulesSolution() {
  console.log('\n📋 RECOMMENDED FIRESTORE SECURITY RULES:');
  console.log('==========================================');
  console.log(`
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Allow public read access to universities and scholarships
    match /universities/{document} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid in resource.data.admins;
    }
    
    match /scholarships/{document} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid in resource.data.admins;
    }
    
    // Allow authenticated users to access their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      
      // Allow access to user subcollections
      match /{subcollection=**} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
    
    // Allow authenticated users to read/write activity logs
    match /activity_logs/{document} {
      allow read, write: if request.auth != null;
    }
    
    // Admin-only collections
    match /admins/{document} {
      allow read, write: if request.auth != null && request.auth.uid == resource.id;
    }
  }
}
`);
  console.log('==========================================');
  console.log('🚀 Steps to apply:');
  console.log('1. Go to Firebase Console');
  console.log('2. Select your project: college-info-943a6');
  console.log('3. Go to Firestore Database');
  console.log('4. Click on "Rules" tab');
  console.log('5. Replace existing rules with the above rules');
  console.log('6. Click "Publish"');
}

// Run the test
testFirebaseAccess().catch(console.error);
