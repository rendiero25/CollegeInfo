// Check university majorRequirements data
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

// Firebase config
const firebaseConfig = {
    apiKey: "AIzaSyBJJNqtVGCDhg_sUSB8dGBJwZ1TfpY8HpI",
    authDomain: "college-info-website.firebaseapp.com",
    projectId: "college-info-website",
    storageBucket: "college-info-website.appspot.com",
    messagingSenderId: "516100700528",
    appId: "1:516100700528:web:87169c46a90db4b04a6bcf",
    measurementId: "G-P2BC93BE6B"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkMajorRequirements() {
    try {
        console.log('🔍 Checking university majorRequirements data...');
        
        const universitiesCollection = collection(db, 'universities');
        const snapshot = await getDocs(universitiesCollection);
        
        console.log(`📊 Total universities found: ${snapshot.size}`);
        
        let universitiesWithRequirements = 0;
        let totalRequirements = 0;
        let allRequirements = new Set();
        
        snapshot.docs.forEach((doc, index) => {
            const data = doc.data();
            console.log(`\n--- University ${index + 1}: ${data.name} ---`);
            
            if (data.majors && Array.isArray(data.majors)) {
                console.log(`Majors found: ${data.majors.length}`);
                
                let hasRequirements = false;
                data.majors.forEach((major, majorIndex) => {
                    if (typeof major === 'object' && major.majorName) {
                        console.log(`  Major ${majorIndex + 1}: ${major.majorName}`);
                        console.log(`    Ranking: ${major.majorRanking || 'N/A'}`);
                        
                        if (major.majorRequirements && Array.isArray(major.majorRequirements)) {
                            console.log(`    Requirements: ${JSON.stringify(major.majorRequirements)}`);
                            hasRequirements = true;
                            totalRequirements += major.majorRequirements.length;
                            
                            // Add to global set
                            major.majorRequirements.forEach(req => {
                                if (typeof req === 'string' && req.trim()) {
                                    allRequirements.add(req.trim());
                                }
                            });
                        } else {
                            console.log(`    Requirements: None`);
                        }
                    } else if (typeof major === 'string') {
                        console.log(`  Major ${majorIndex + 1}: ${major} (old format)`);
                    }
                });
                
                if (hasRequirements) {
                    universitiesWithRequirements++;
                }
            } else {
                console.log('No majors found');
            }
        });
        
        console.log('\n📈 SUMMARY:');
        console.log(`Universities with requirements: ${universitiesWithRequirements}/${snapshot.size}`);
        console.log(`Total requirement entries: ${totalRequirements}`);
        console.log(`Unique requirements: ${allRequirements.size}`);
        console.log('\n🎯 Unique Requirements List:');
        Array.from(allRequirements).sort().forEach((req, index) => {
            console.log(`  ${index + 1}. ${req}`);
        });
        
    } catch (error) {
        console.error('❌ Error checking requirements:', error);
    }
}

checkMajorRequirements();
