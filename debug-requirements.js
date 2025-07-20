import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

// Firebase config - sesuaikan dengan config Anda
const firebaseConfig = {
    apiKey: "AIzaSyABj_HKnkd4hZNTlVYpBMNs5g5RrxMApM8",
    authDomain: "collegeinfowebsite.firebaseapp.com", 
    projectId: "collegeinfowebsite",
    storageBucket: "collegeinfowebsite.firebasestorage.app",
    messagingSenderId: "364398935243",
    appId: "1:364398935243:web:5ad6e473a41b7efb96dfe0",
    measurementId: "G-2NKQV25JNP"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function debugRequirementsData() {
    console.log('🔍 DEBUGGING REQUIREMENTS DATA...\n');
    
    try {
        // Fetch all universities
        const universitiesSnapshot = await getDocs(collection(db, 'universities'));
        console.log(`📊 Found ${universitiesSnapshot.size} universities in database\n`);
        
        let universitiesWithRequirements = 0;
        let totalRequirements = new Set();
        
        universitiesSnapshot.docs.forEach((doc, index) => {
            const data = doc.data();
            console.log(`\n🏫 University ${index + 1}: ${data.name || 'Unknown'}`);
            console.log(`   Country: ${data.country || 'N/A'}`);
            console.log(`   Majors count: ${data.majors ? data.majors.length : 0}`);
            
            if (data.majors && Array.isArray(data.majors)) {
                let hasRequirements = false;
                
                data.majors.forEach((major, majorIndex) => {
                    console.log(`   📚 Major ${majorIndex + 1}:`, typeof major === 'object' ? major.majorName || 'Unknown Major' : major);
                    
                    if (typeof major === 'object') {
                        console.log(`       - Ranking: ${major.majorRanking || 'N/A'}`);
                        console.log(`       - Requirements type: ${typeof major.majorRequirements}`);
                        console.log(`       - Requirements value:`, major.majorRequirements);
                        
                        if (major.majorRequirements && Array.isArray(major.majorRequirements)) {
                            hasRequirements = true;
                            major.majorRequirements.forEach(req => {
                                totalRequirements.add(req);
                                console.log(`         ✅ Requirement: ${req}`);
                            });
                        } else if (major.majorRequirements) {
                            console.log(`         ⚠️ Requirements not an array:`, major.majorRequirements);
                        } else {
                            console.log(`         ❌ No requirements found`);
                        }
                    }
                });
                
                if (hasRequirements) {
                    universitiesWithRequirements++;
                }
            } else {
                console.log(`   ❌ No majors array found or majors is not an array`);
            }
        });
        
        console.log('\n📈 SUMMARY:');
        console.log(`Total universities: ${universitiesSnapshot.size}`);
        console.log(`Universities with requirements: ${universitiesWithRequirements}`);
        console.log(`Unique requirements found: ${totalRequirements.size}`);
        console.log('\n🎯 All unique requirements:');
        Array.from(totalRequirements).sort().forEach(req => {
            console.log(`  - ${req}`);
        });
        
        if (totalRequirements.size === 0) {
            console.log('\n❌ NO REQUIREMENTS FOUND! This explains why the filter is empty.');
            console.log('💡 You need to add majorRequirements data to your universities.');
            console.log('\n📝 Example structure needed:');
            console.log(`{
  name: "Harvard University",
  majors: [
    {
      majorName: "Computer Science",
      majorRanking: 1,
      majorRequirements: [
        "IELTS 7.0",
        "SAT 1400",
        "GPA 3.8",
        "Portfolio Required"
      ]
    }
  ]
}`);
        }
        
    } catch (error) {
        console.error('❌ Error debugging requirements:', error);
    }
}

debugRequirementsData();
