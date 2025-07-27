import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, signInAnonymously } from "firebase/auth";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCy5wQEQ6x_OgiSyLfSWOHp6j0TexATwQc",
  authDomain: "college-info-943a6.firebaseapp.com",
  projectId: "college-info-943a6",
  storageBucket: "college-info-943a6.firebasestorage.app",
  messagingSenderId: "629472257006",
  appId: "1:629472257006:web:a11bd364976f23520e24ff"
};

console.log('=== FIREBASE AUTHENTICATION TEST ===');

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

async function testWithAuth() {
  try {
    console.log('\n1. Mencoba login anonymous...');
    const userCredential = await signInAnonymously(auth);
    const user = userCredential.user;
    
    console.log('✅ Login berhasil! User ID:', user.uid);
    console.log('User isAnonymous:', user.isAnonymous);
    
    console.log('\n2. Testing akses dengan authentication...');
    
    // Test akses collection universities
    const universitiesRef = collection(db, 'universities');
    const universitiesSnapshot = await getDocs(universitiesRef);
    console.log('✅ Universities collection accessible');
    console.log('Universities count:', universitiesSnapshot.size);
    
    // Test akses collection users
    const usersRef = collection(db, 'users');
    const usersSnapshot = await getDocs(usersRef);
    console.log('✅ Users collection accessible');
    console.log('Users count:', usersSnapshot.size);
    
    // Test akses user document (jika ada)
    if (usersSnapshot.size > 0) {
      const firstUserDoc = usersSnapshot.docs[0];
      console.log('First user ID:', firstUserDoc.id);
      console.log('First user data keys:', Object.keys(firstUserDoc.data()));
      
      // Test subcollection
      const bookmarkRef = collection(db, 'users', firstUserDoc.id, 'bookmark');
      const bookmarkSnapshot = await getDocs(bookmarkRef);
      console.log('Bookmark subcollection count:', bookmarkSnapshot.size);
    }
    
    console.log('\n✅ SEMUA TEST BERHASIL!');
    console.log('Firebase terhubung dengan baik setelah authentication');
    
  } catch (error) {
    console.log('\n❌ Test gagal:', error.message);
    console.log('Error code:', error.code);
    
    if (error.code === 'permission-denied') {
      console.log('\n🔒 DIAGNOSA: Security rules membutuhkan proper authentication');
      console.log('   - Anonymous login mungkin tidak diizinkan');
      console.log('   - Perlu login dengan email/password');
    }
  }
}

testWithAuth().then(() => {
  console.log('\nTest selesai');
}).catch((error) => {
  console.error('Test error:', error);
});
