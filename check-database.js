import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, limit, addDoc } from 'firebase/firestore';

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

async function checkDatabaseStatus() {
  console.log('🔍 Checking database status...\n');
  
  try {
    // Check universities collection
    console.log('📚 Checking universities collection...');
    const universitiesRef = collection(db, 'universities');
    const universitiesSnapshot = await getDocs(query(universitiesRef, limit(5)));
    
    console.log(`📊 Universities found: ${universitiesSnapshot.size}`);
    
    if (universitiesSnapshot.size > 0) {
      console.log('\n🏫 Sample universities:');
      universitiesSnapshot.forEach((doc) => {
        const data = doc.data();
        console.log(`- ${data.name} (${data.country})`);
      });
    } else {
      console.log('❌ No universities found in database');
      console.log('💡 Creating sample universities...');
      
      // Create sample universities
      const sampleUniversities = [
        {
          name: 'Harvard University',
          country: 'USA',
          majors: ['Business', 'Law', 'Medicine', 'Engineering'],
          programs: ['Bachelor', 'Master', 'PhD'],
          ranking: 1,
          tuitionFee: 51000,
          description: 'Harvard University is a private Ivy League research university in Cambridge, Massachusetts.',
          scholarships: []
        },
        {
          name: 'MIT',
          country: 'USA',
          majors: ['Computer Science', 'Engineering', 'Physics', 'Mathematics'],
          programs: ['Bachelor', 'Master', 'PhD'],
          ranking: 2,
          tuitionFee: 53000,
          description: 'Massachusetts Institute of Technology is a private research university in Cambridge, Massachusetts.',
          scholarships: []
        },
        {
          name: 'Stanford University',
          country: 'USA',
          majors: ['Computer Science', 'Business', 'Engineering', 'Medicine'],
          programs: ['Bachelor', 'Master', 'PhD'],
          ranking: 3,
          tuitionFee: 56000,
          description: 'Stanford University is a private research university in Stanford, California.',
          scholarships: []
        },
        {
          name: 'University of Oxford',
          country: 'UK',
          majors: ['Literature', 'History', 'Philosophy', 'Medicine'],
          programs: ['Bachelor', 'Master', 'PhD'],
          ranking: 4,
          tuitionFee: 45000,
          description: 'The University of Oxford is a collegiate research university in Oxford, England.',
          scholarships: []
        },
        {
          name: 'University of Cambridge',
          country: 'UK',
          majors: ['Mathematics', 'Physics', 'Engineering', 'Natural Sciences'],
          programs: ['Bachelor', 'Master', 'PhD'],
          ranking: 5,
          tuitionFee: 44000,
          description: 'The University of Cambridge is a collegiate research university in Cambridge, England.',
          scholarships: []
        }
      ];
      
      for (const university of sampleUniversities) {
        try {
          await addDoc(universitiesRef, university);
          console.log(`✅ Added ${university.name}`);
        } catch (error) {
          console.error(`❌ Error adding ${university.name}:`, error);
        }
      }
      
      console.log('\n✅ Sample universities created!');
    }
    
    // Check scholarships collection
    console.log('\n💰 Checking scholarships collection...');
    const scholarshipsRef = collection(db, 'scholarships');
    const scholarshipsSnapshot = await getDocs(query(scholarshipsRef, limit(5)));
    
    console.log(`📊 Scholarships found: ${scholarshipsSnapshot.size}`);
    
    if (scholarshipsSnapshot.size > 0) {
      console.log('\n🏆 Sample scholarships:');
      scholarshipsSnapshot.forEach((doc) => {
        const data = doc.data();
        console.log(`- ${data.name} (${data.country})`);
      });
    } else {
      console.log('❌ No scholarships found in database');
    }
    
    // Check users collection
    console.log('\n👥 Checking users collection...');
    const usersRef = collection(db, 'users');
    const usersSnapshot = await getDocs(query(usersRef, limit(3)));
    
    console.log(`📊 Users found: ${usersSnapshot.size}`);
    
    if (usersSnapshot.size > 0) {
      console.log('\n👤 Sample users:');
      usersSnapshot.forEach((doc) => {
        const data = doc.data();
        console.log(`- ${data.name || data.email || 'Unknown'}`);
      });
    } else {
      console.log('❌ No users found in database');
    }
    
    console.log('\n📋 Database Status Summary:');
    console.log(`- Universities: ${universitiesSnapshot.size}`);
    console.log(`- Scholarships: ${scholarshipsSnapshot.size}`);
    console.log(`- Users: ${usersSnapshot.size}`);
    
    if (universitiesSnapshot.size === 0) {
      console.log('\n💡 SOLUTION: Database is empty!');
      console.log('   This is why you see "University data: Not Found"');
      console.log('   The recommendation system needs universities to work.');
      console.log('   Sample data has been created above.');
      console.log('   Please check your Firestore console to verify.');
    }
    
  } catch (error) {
    console.error('❌ Error checking database:', error);
  }
}

checkDatabaseStatus();
