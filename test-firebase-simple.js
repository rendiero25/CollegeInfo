import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { 
  doc, 
  getDoc, 
  collection, 
  getDocs, 
  query, 
  limit
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCy5wQEQ6x_OgiSyLfSWOHp6j0TexATwQc",
  authDomain: "college-info-943a6.firebaseapp.com",
  projectId: "college-info-943a6",
  storageBucket: "college-info-943a6.firebasestorage.app",
  messagingSenderId: "629472257006",
  appId: "1:629472257006:web:a11bd364976f23520e24ff",
  measurementId: "G-ZNZNMYZGB3",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

console.log('=== FIREBASE CONNECTION TEST (Node.js) ===');

// Test 1: Check Firebase initialization
console.log('1. Checking Firebase initialization...');
console.log('Database instance:', db ? '✅ Connected' : '❌ Not connected');
console.log('Auth instance:', auth ? '✅ Connected' : '❌ Not connected');
console.log('Project ID:', firebaseConfig.projectId);

// Test 2: Test Firestore connection health
async function testFirestoreHealth() {
  console.log('\n2. Testing Firestore connection health...');
  
  try {
    // Try to read from universities collection
    const testRef = collection(db, 'universities');
    const testQuery = query(testRef, limit(1));
    const startTime = Date.now();
    
    const snapshot = await getDocs(testQuery);
    
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    
    console.log('✅ Firestore connection healthy');
    console.log(`Response time: ${responseTime}ms`);
    console.log(`Sample documents found: ${snapshot.size}`);
    
    if (snapshot.size > 0) {
      snapshot.forEach(doc => {
        console.log(`Sample doc ID: ${doc.id}`);
        const data = doc.data();
        console.log(`Sample doc fields: ${Object.keys(data).slice(0, 3).join(', ')}...`);
      });
    }
    
  } catch (error) {
    console.log('❌ Firestore connection error:', error.message);
    console.log('Error code:', error.code);
    console.log('Full error:', error);
  }
}

// Test 3: Test public collections
async function testPublicCollections() {
  console.log('\n3. Testing public collections access...');
  
  const collections = ['universities', 'scholarships', 'majors'];
  
  for (const collectionName of collections) {
    try {
      const collRef = collection(db, collectionName);
      const snapshot = await getDocs(query(collRef, limit(2)));
      
      console.log(`✅ ${collectionName}: ${snapshot.size} documents accessible`);
      
    } catch (error) {
      console.log(`❌ ${collectionName}: ${error.message}`);
    }
  }
}

// Test 4: Test user document access (without auth)
async function testUserDocumentStructure() {
  console.log('\n4. Testing user document structure...');
  
  try {
    // Try to access users collection structure
    const usersRef = collection(db, 'users');
    const usersSnapshot = await getDocs(query(usersRef, limit(1)));
    
    console.log(`✅ Users collection accessible: ${usersSnapshot.size} sample documents`);
    
    if (usersSnapshot.size > 0) {
      const sampleDoc = usersSnapshot.docs[0];
      console.log(`Sample user ID: ${sampleDoc.id}`);
      
      // Test subcollections
      const bookmarkRef = collection(db, 'users', sampleDoc.id, 'bookmark');
      const appRef = collection(db, 'users', sampleDoc.id, 'applicationStatus');
      
      try {
        const bookmarkSnap = await getDocs(query(bookmarkRef, limit(1)));
        console.log(`✅ Bookmark subcollection: ${bookmarkSnap.size} documents`);
      } catch (err) {
        console.log(`❌ Bookmark subcollection: ${err.message}`);
      }
      
      try {
        const appSnap = await getDocs(query(appRef, limit(1)));
        console.log(`✅ Application subcollection: ${appSnap.size} documents`);
      } catch (err) {
        console.log(`❌ Application subcollection: ${err.message}`);
      }
    }
    
  } catch (error) {
    console.log('❌ Users collection error:', error.message);
    console.log('This might indicate security rules are blocking access');
  }
}

// Run all tests
async function runAllTests() {
  await testFirestoreHealth();
  await testPublicCollections();
  await testUserDocumentStructure();
  
  console.log('\n=== TEST COMPLETED ===');
}

runAllTests().catch(console.error);
