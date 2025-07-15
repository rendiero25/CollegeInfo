import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, orderBy, limit } from 'firebase/firestore';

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

async function testUniversitiesFetch() {
  try {
    console.log('🔍 Testing universities collection fetch...');
    const universitiesRef = collection(db, 'universities');
    const q = query(universitiesRef, orderBy('name'), limit(5));
    const querySnapshot = await getDocs(q);
    
    console.log('📊 Query completed. Documents found:', querySnapshot.size);
    
    if (querySnapshot.size > 0) {
      console.log('\n📋 Universities found:');
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        console.log(`🏫 ${data.name} - ${data.country} (Ranking: ${data.ranking})`);
      });
    } else {
      console.log('❌ No universities found in collection');
    }
    
    return querySnapshot.size;
  } catch (error) {
    console.error('❌ Error fetching universities:', error.message);
    return 0;
  }
}

async function testActivityLogsFetch() {
  try {
    console.log('\n🔍 Testing if any users have activity logs...');
    
    // Get some sample users
    const usersRef = collection(db, 'users');
    const usersQuery = query(usersRef, limit(3));
    const usersSnapshot = await getDocs(usersQuery);
    
    console.log(`👥 Found ${usersSnapshot.size} users`);
    
    let totalActivities = 0;
    
    for (const userDoc of usersSnapshot.docs) {
      const userId = userDoc.id;
      const userData = userDoc.data();
      console.log(`\n👤 User: ${userData.name || userData.email || userId}`);
      
      // Check activity logs for this user
      const activityLogsRef = collection(db, 'users', userId, 'activityLogs');
      const activityQuery = query(activityLogsRef, orderBy('timestamp', 'desc'), limit(5));
      const activitySnapshot = await getDocs(activityQuery);
      
      console.log(`📊 Activity logs: ${activitySnapshot.size}`);
      
      if (activitySnapshot.size > 0) {
        activitySnapshot.forEach((activityDoc) => {
          const activity = activityDoc.data();
          console.log(`   - ${activity.type}: ${activity.keyword || activity.targetId || 'N/A'}`);
        });
        totalActivities += activitySnapshot.size;
      }
    }
    
    console.log(`\n📈 Total activities found: ${totalActivities}`);
    return totalActivities;
    
  } catch (error) {
    console.error('❌ Error checking activity logs:', error.message);
    return 0;
  }
}

async function runTests() {
  console.log('🚀 Starting Firestore connectivity tests...\n');
  
  const universitiesCount = await testUniversitiesFetch();
  const activitiesCount = await testActivityLogsFetch();
  
  console.log('\n📋 Test Results Summary:');
  console.log(`📚 Universities available: ${universitiesCount}`);
  console.log(`📊 User activities found: ${activitiesCount}`);
  
  if (universitiesCount > 0 && activitiesCount === 0) {
    console.log('\n💡 Diagnosis: Universities exist but no user activity. Recommendations will show fallback data.');
  } else if (universitiesCount > 0 && activitiesCount > 0) {
    console.log('\n✅ Both universities and user activities exist. Recommendations should work properly.');
  } else if (universitiesCount === 0) {
    console.log('\n❌ No universities found. This explains why recommendations are empty.');
  }
  
  process.exit(0);
}

runTests();
