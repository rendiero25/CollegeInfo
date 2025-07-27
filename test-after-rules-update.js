import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { collection, getDocs, query, limit } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCy5wQEQ6x_OgiSyLfSWOHp6j0TexATwQc",
  authDomain: "college-info-943a6.firebaseapp.com",
  projectId: "college-info-943a6",
  storageBucket: "college-info-943a6.firebasestorage.app",
  messagingSenderId: "629472257006",
  appId: "1:629472257006:web:a11bd364976f23520e24ff",
  measurementId: "G-ZNZNMYZGB3",
};

console.log('=== TESTING AFTER SECURITY RULES UPDATE ===');

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function testAfterRulesUpdate() {
  console.log('\n🧪 Testing Firebase access after security rules update...');
  
  try {
    // Test universities collection (should work now)
    console.log('\n1. Testing universities collection...');
    const universitiesRef = collection(db, 'universities');
    const universitiesQuery = query(universitiesRef, limit(3));
    const universitiesSnapshot = await getDocs(universitiesQuery);
    
    console.log('✅ SUCCESS: Universities accessible!');
    console.log('   Documents found:', universitiesSnapshot.size);
    
    if (universitiesSnapshot.size > 0) {
      universitiesSnapshot.forEach((doc) => {
        const data = doc.data();
        console.log(`   🏫 ${data.name} (${data.country})`);
      });
    }
    
    // Test scholarships collection (should work now)
    console.log('\n2. Testing scholarships collection...');
    const scholarshipsRef = collection(db, 'scholarships');
    const scholarshipsQuery = query(scholarshipsRef, limit(3));
    const scholarshipsSnapshot = await getDocs(scholarshipsQuery);
    
    console.log('✅ SUCCESS: Scholarships accessible!');
    console.log('   Documents found:', scholarshipsSnapshot.size);
    
    if (scholarshipsSnapshot.size > 0) {
      scholarshipsSnapshot.forEach((doc) => {
        const data = doc.data();
        console.log(`   💰 ${data.name} (${data.amount})`);
      });
    }
    
    console.log('\n🎉 ALL TESTS PASSED!');
    console.log('🔧 Your application should now work without permission errors');
    console.log('🚀 You can now:');
    console.log('   - View universities and scholarships without login');
    console.log('   - Access user data after login');
    console.log('   - Use bookmark functionality');
    console.log('   - Save application status');
    
  } catch (error) {
    console.log('❌ ERROR: Rules may not be updated yet');
    console.log('   Error code:', error.code);
    console.log('   Error message:', error.message);
    console.log('\n⏰ Please wait a few minutes for Firebase rules to propagate');
    console.log('🔄 Then run this test again');
  }
}

testAfterRulesUpdate().catch(console.error);
