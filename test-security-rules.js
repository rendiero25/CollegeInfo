import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { 
  doc, 
  getDoc, 
  collection, 
  getDocs, 
  query, 
  limit
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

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

console.log('=== FIREBASE SECURITY RULES TEST ===');
console.log('\nKemungkinan masalah:');
console.log('1. Firestore Security Rules memblokir akses tanpa autentikasi');
console.log('2. Rules mungkin hanya mengizinkan authenticated users');
console.log('3. Rules mungkin hanya mengizinkan akses ke dokumen milik user sendiri');

console.log('\n=== DIAGNOSA SECURITY RULES ===');

// Test dengan berbagai skenario authentication
async function testSecurityRules() {
  console.log('\n1. Testing tanpa authentication...');
  await testAccessWithoutAuth();
  
  console.log('\n2. Checking current authentication state...');
  checkAuthState();
}

async function testAccessWithoutAuth() {
  try {
    const testRef = collection(db, 'universities');
    const testQuery = query(testRef, limit(1));
    await getDocs(testQuery);
    console.log('✅ Dapat akses tanpa authentication - Rules kemungkinan allow read');
  } catch (error) {
    console.log('❌ Tidak dapat akses tanpa authentication');
    console.log('Error:', error.code, '-', error.message);
    
    if (error.code === 'permission-denied') {
      console.log('⚠️ DIAGNOSA: Security rules membutuhkan authentication');
      console.log('⚠️ SOLUSI: User harus login dulu sebelum akses data');
    }
  }
}

function checkAuthState() {
  onAuthStateChanged(auth, (user) => {
    if (user) {
      console.log('✅ User sudah login:', user.email);
      console.log('User ID:', user.uid);
      testWithAuth(user.uid);
    } else {
      console.log('❌ Tidak ada user yang login');
      console.log('\n=== KEMUNGKINAN PENYEBAB MASALAH ===');
      console.log('1. Firestore Security Rules mengharuskan authentication');
      console.log('2. Aplikasi mencoba akses data sebelum user login');
      console.log('3. Security rules mungkin seperti ini:');
      console.log('   rules_version = "2";');
      console.log('   service cloud.firestore {');
      console.log('     match /databases/{database}/documents {');
      console.log('       match /{document=**} {');
      console.log('         allow read, write: if request.auth != null;');
      console.log('       }');
      console.log('     }');
      console.log('   }');
      
      console.log('\n=== SOLUSI YANG DISARANKAN ===');
      console.log('1. Pastikan user login sebelum akses data');
      console.log('2. Tambahkan error handling untuk kasus belum login');
      console.log('3. Atau ubah security rules untuk allow public read pada collection tertentu');
      
      process.exit(0);
    }
  });
}

async function testWithAuth(userId) {
  console.log('\n3. Testing dengan authentication...');
  
  try {
    // Test public collections
    const universitiesRef = collection(db, 'universities');
    const universitiesSnap = await getDocs(query(universitiesRef, limit(1)));
    console.log('✅ Universities accessible:', universitiesSnap.size, 'documents');
    
    // Test user document
    const userDocRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userDocRef);
    console.log('✅ User document accessible:', userDoc.exists());
    
    // Test subcollections
    const bookmarkRef = collection(db, 'users', userId, 'bookmark');
    const bookmarkSnap = await getDocs(query(bookmarkRef, limit(1)));
    console.log('✅ Bookmark subcollection accessible:', bookmarkSnap.size, 'documents');
    
    console.log('\n=== HASIL DIAGNOSA ===');
    console.log('✅ Authentication diperlukan untuk akses data');
    console.log('✅ Setelah login, data dapat diakses');
    console.log('⚠️ MASALAH: Komponen mencoba akses data sebelum authentication selesai');
    
  } catch (error) {
    console.log('❌ Masih ada error setelah authentication:', error.message);
  }
  
  process.exit(0);
}

testSecurityRules();
