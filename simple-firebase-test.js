import { initializeApp } from "firebase/app";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCy5wQEQ6x_OgiSyLfSWOHp6j0TexATwQc",
  authDomain: "college-info-943a6.firebaseapp.com",
  projectId: "college-info-943a6",
  storageBucket: "college-info-943a6.firebasestorage.app",
  messagingSenderId: "629472257006",
  appId: "1:629472257006:web:a11bd364976f23520e24ff"
};

console.log('=== SIMPLE FIREBASE TEST ===');

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

console.log('Firebase initialized successfully');

// Test basic connection
async function testConnection() {
  try {
    console.log('\nTesting connection to Firestore...');
    
    // Try to access a simple collection
    const universitiesRef = collection(db, 'universities');
    const snapshot = await getDocs(universitiesRef);
    
    console.log('✅ Connection successful!');
    console.log('Universities collection size:', snapshot.size);
    
    if (snapshot.size > 0) {
      const firstDoc = snapshot.docs[0];
      console.log('First university ID:', firstDoc.id);
      console.log('First university data keys:', Object.keys(firstDoc.data()));
    }
    
  } catch (error) {
    console.log('❌ Connection failed:', error.message);
    console.log('Error code:', error.code);
  }
}

testConnection().then(() => {
  console.log('\nTest completed');
  process.exit(0);
}).catch((error) => {
  console.error('Test failed:', error);
  process.exit(1);
});
