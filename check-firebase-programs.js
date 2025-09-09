// Check Firebase university structure for programs data
// Run this in Node.js terminal

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, limit, query } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: 'AIzaSyDh1MYtIL3Ja1RXqPCjGJsIZ05_c5KGjuc',
  authDomain: 'collegeinfo-website.firebaseapp.com',
  projectId: 'collegeinfo-website',
  storageBucket: 'collegeinfo-website.appspot.com',
  messagingSenderId: '1068419993085',
  appId: '1:1068419993085:web:e3b7ec2b5d4dcb5b5b5c3a'
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkProgramsData() {
  try {
    const universitiesCollection = collection(db, 'universities');
    const q = query(universitiesCollection, limit(5));
    const snapshot = await getDocs(q);
    
    console.log('=== CHECKING PROGRAMS DATA IN UNIVERSITIES ===');
    console.log('Number of universities found:', snapshot.docs.length);
    
    snapshot.docs.forEach((doc, index) => {
      const data = doc.data();
      console.log(`\nUniversity ${index + 1}: ${data.name}`);
      console.log('  Country:', data.country);
      console.log('  Region:', data.region);
      
      // Check for programs at university level
      if (data.programs) {
        console.log('  University Programs:', data.programs);
      } else {
        console.log('  University Programs: NOT FOUND');
      }
      
      // Check for programs in majors
      if (data.majors && Array.isArray(data.majors)) {
        console.log(`  Majors count: ${data.majors.length}`);
        
        // Check first few majors for programs
        const majorsToCheck = data.majors.slice(0, 3);
        majorsToCheck.forEach((major, mIndex) => {
          if (typeof major === 'object') {
            console.log(`    Major ${mIndex + 1}: ${major.majorName}`);
            if (major.majorPrograms) {
              console.log(`      Major Programs: ${JSON.stringify(major.majorPrograms)}`);
            } else {
              console.log(`      Major Programs: NOT FOUND`);
            }
          } else {
            console.log(`    Major ${mIndex + 1}: ${major} (string format)`);
          }
        });
      } else {
        console.log('  Majors: NOT FOUND');
      }
      
      console.log('---');
    });
  } catch (error) {
    console.error('Error fetching data:', error);
  }
}

checkProgramsData();
