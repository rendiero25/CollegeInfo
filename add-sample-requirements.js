// Add sample majorRequirements data for testing
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, updateDoc } from 'firebase/firestore';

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

// Sample requirements data
const sampleRequirements = [
    "IELTS 6.5",
    "TOEFL 90",
    "SAT 1200",
    "GPA 3.0",
    "Bachelor's Degree",
    "Work Experience",
    "Research Experience",
    "Portfolio Required",
    "Interview Required",
    "Letter of Recommendation",
    "Personal Statement",
    "GMAT 600",
    "GRE 320"
];

async function addSampleRequirements() {
    try {
        console.log('🔧 Adding sample majorRequirements data...');
        
        const universitiesCollection = collection(db, 'universities');
        const snapshot = await getDocs(universitiesCollection);
        
        console.log(`📊 Found ${snapshot.size} universities`);
        
        let updateCount = 0;
        
        for (const docSnapshot of snapshot.docs) {
            const data = docSnapshot.data();
            const docId = docSnapshot.id;
            
            console.log(`\n🏫 Processing: ${data.name}`);
            
            if (data.majors && Array.isArray(data.majors)) {
                let updatedMajors = data.majors.map(major => {
                    if (typeof major === 'object' && major.majorName) {
                        // Already in new format, add requirements if missing
                        if (!major.majorRequirements || major.majorRequirements.length === 0) {
                            // Randomly assign 2-4 requirements
                            const numReqs = Math.floor(Math.random() * 3) + 2; // 2-4 requirements
                            const randomReqs = [];
                            const shuffled = [...sampleRequirements].sort(() => 0.5 - Math.random());
                            
                            for (let i = 0; i < numReqs && i < shuffled.length; i++) {
                                randomReqs.push(shuffled[i]);
                            }
                            
                            console.log(`  ✅ Added requirements to ${major.majorName}: ${randomReqs.join(', ')}`);
                            
                            return {
                                ...major,
                                majorRequirements: randomReqs
                            };
                        } else {
                            console.log(`  ⏭️ ${major.majorName} already has requirements`);
                            return major;
                        }
                    } else if (typeof major === 'string') {
                        // Convert old format to new format with requirements
                        const numReqs = Math.floor(Math.random() * 3) + 2; // 2-4 requirements
                        const randomReqs = [];
                        const shuffled = [...sampleRequirements].sort(() => 0.5 - Math.random());
                        
                        for (let i = 0; i < numReqs && i < shuffled.length; i++) {
                            randomReqs.push(shuffled[i]);
                        }
                        
                        console.log(`  🔄 Converted ${major} to new format with requirements: ${randomReqs.join(', ')}`);
                        
                        return {
                            majorName: major,
                            majorRanking: Math.floor(Math.random() * 100) + 1, // Random ranking 1-100
                            majorRequirements: randomReqs
                        };
                    }
                    return major;
                });
                
                // Update the document
                await updateDoc(doc(db, 'universities', docId), {
                    majors: updatedMajors
                });
                
                updateCount++;
                console.log(`  ✅ Updated ${data.name}`);
            } else {
                console.log(`  ⚠️ No majors found for ${data.name}`);
            }
        }
        
        console.log(`\n🎉 Successfully updated ${updateCount} universities with sample requirements!`);
        
    } catch (error) {
        console.error('❌ Error adding sample requirements:', error);
    }
}

addSampleRequirements();
