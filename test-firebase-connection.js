import { db, auth } from './src/firebase/config.js';
import { 
  doc, 
  getDoc, 
  collection, 
  getDocs, 
  query, 
  limit
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

console.log('=== FIREBASE CONNECTION TEST ===');

// Test 1: Check Firebase initialization
console.log('1. Checking Firebase initialization...');
console.log('Database instance:', db ? '✅ Connected' : '❌ Not connected');
console.log('Auth instance:', auth ? '✅ Connected' : '❌ Not connected');

// Test 2: Check authentication state
console.log('\n2. Checking authentication state...');
onAuthStateChanged(auth, (user) => {
  if (user) {
    console.log('✅ User authenticated:', user.uid);
    console.log('Email:', user.email);
    
    // Test 3: Try to read user document
    testUserDocumentAccess(user.uid);
    
  } else {
    console.log('❌ No user authenticated');
    console.log('Please sign in first to test document access');
    
    // Test public collections access
    testPublicAccess();
  }
});

async function testUserDocumentAccess(userId) {
  console.log('\n3. Testing user document access...');
  
  try {
    const userDocRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userDocRef);
    
    if (userDoc.exists()) {
      console.log('✅ User document accessible');
      console.log('User data keys:', Object.keys(userDoc.data()));
      
      // Test subcollections
      await testSubcollections(userId);
      
    } else {
      console.log('⚠️ User document does not exist');
    }
    
  } catch (error) {
    console.log('❌ Error accessing user document:', error.message);
    console.log('Error code:', error.code);
  }
}

async function testSubcollections(userId) {
  console.log('\n4. Testing subcollections access...');
  
  // Test bookmark subcollection
  try {
    const bookmarkRef = collection(db, 'users', userId, 'bookmark');
    const bookmarkSnapshot = await getDocs(query(bookmarkRef, limit(1)));
    console.log('✅ Bookmark subcollection accessible');
    console.log('Bookmark documents count:', bookmarkSnapshot.size);
  } catch (error) {
    console.log('❌ Error accessing bookmarks:', error.message);
  }
  
  // Test applicationStatus subcollection
  try {
    const appRef = collection(db, 'users', userId, 'applicationStatus');
    const appSnapshot = await getDocs(query(appRef, limit(1)));
    console.log('✅ ApplicationStatus subcollection accessible');
    console.log('Application documents count:', appSnapshot.size);
  } catch (error) {
    console.log('❌ Error accessing applications:', error.message);
  }
}

async function testPublicAccess() {
  console.log('\n3. Testing public collections access...');
  
  // Test universities collection
  try {
    const universitiesRef = collection(db, 'universities');
    const universitiesSnapshot = await getDocs(query(universitiesRef, limit(1)));
    console.log('✅ Universities collection accessible');
    console.log('Universities sample count:', universitiesSnapshot.size);
  } catch (error) {
    console.log('❌ Error accessing universities:', error.message);
  }
  
  // Test scholarships collection
  try {
    const scholarshipsRef = collection(db, 'scholarships');
    const scholarshipsSnapshot = await getDocs(query(scholarshipsRef, limit(1)));
    console.log('✅ Scholarships collection accessible');
    console.log('Scholarships sample count:', scholarshipsSnapshot.size);
  } catch (error) {
    console.log('❌ Error accessing scholarships:', error.message);
  }
}

// Test 5: Check Firestore connection health
async function testFirestoreHealth() {
  console.log('\n5. Testing Firestore connection health...');
  
  try {
    // Try to read from a simple collection
    const testRef = collection(db, 'universities');
    const testQuery = query(testRef, limit(1));
    const startTime = Date.now();
    
    await getDocs(testQuery);
    
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    
    console.log('✅ Firestore connection healthy');
    console.log(`Response time: ${responseTime}ms`);
    
  } catch (error) {
    console.log('❌ Firestore connection unhealthy:', error.message);
    console.log('Full error:', error);
  }
}

// Run health test immediately
testFirestoreHealth();

console.log('\n=== Waiting for auth state... ===');
