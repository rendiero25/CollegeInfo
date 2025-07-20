import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, updateDoc } from 'firebase/firestore';

// Firebase config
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

const sampleRequirements = [
    { type: "IELTS", subItem: "Reading", value: "< 6.0" },
    { type: "IELTS", subItem: "Writing", value: "> 6.5" },
    { type: "IELTS", subItem: "Speaking", value: "> 6.0" },
    { type: "IELTS", subItem: "Listening", value: "< 7.0" },
    { type: "TOEFL", subItem: "Reading", value: "> 20" },
    { type: "TOEFL", subItem: "Writing", value: "< 25" },
    { type: "TOEFL", subItem: "Speaking", value: "> 22" },
    { type: "TOEFL", subItem: "Listening", value: "< 28" },
    { type: "SAT", subItem: "Math", value: "> 600" },
    { type: "SAT", subItem: "English", value: "< 650" },
    { type: "ACT", subItem: "Composite", value: "> 25" },
    { type: "ACT", subItem: "Math", value: "< 28" },
    { type: "ACT", subItem: "English", value: "> 24" },
    { type: "GPA", subItem: "Overall", value: "> 3.0" },
    { type: "GPA", subItem: "Major", value: "< 3.5" },
    { type: "GMAT", subItem: "Total", value: "> 600" },
    { type: "GMAT", subItem: "Verbal", value: "< 35" },
    { type: "GMAT", subItem: "Quantitative", value: "> 40" },
    { type: "GRE", subItem: "Verbal", value: "> 150" },
    { type: "GRE", subItem: "Quantitative", value: "< 160" },
    { type: "GRE", subItem: "Writing", value: "> 4.0" },
    { type: "Bachelor's Degree", subItem: null, value: "Required" },
    { type: "Work Experience", subItem: null, value: "> 2 years" },
    { type: "Portfolio", subItem: null, value: "Required" },
    { type: "Interview", subItem: null, value: "Required" }
];

async function addRequirementsToUniversities() {
    console.log('🚀 Starting to add sample requirements to universities...');
    
    try {
        const universitiesSnapshot = await getDocs(collection(db, 'universities'));
        console.log(`📊 Found ${universitiesSnapshot.size} universities to process`);
        
        let updateCount = 0;
        
        // Process first 3 universities for testing
        const universities = universitiesSnapshot.docs.slice(0, 3);
        
        for (const docSnapshot of universities) {
            const universityData = docSnapshot.data();
            const universityId = docSnapshot.id;
            
            console.log(`🏫 Processing: ${universityData.name}`);
            
            if (universityData.majors && Array.isArray(universityData.majors)) {
                let needsUpdate = false;
                
                const updatedMajors = universityData.majors.map(major => {
                    if (typeof major === 'object' && major.majorName) {
                        // Always update for testing
                        needsUpdate = true;
                        
                        // Generate random requirements with new format
                        const numReqs = Math.floor(Math.random() * 3) + 3; // 3-5 requirements
                        const selectedReqs = [...sampleRequirements].sort(() => 0.5 - Math.random()).slice(0, numReqs);
                        
                        console.log(`  ➕ Adding requirements to ${major.majorName}:`, selectedReqs);
                        
                        return {
                            ...major,
                            majorRequirements: selectedReqs
                        };
                    }
                    return major;
                });
                
                if (needsUpdate) {
                    await updateDoc(doc(db, 'universities', universityId), {
                        majors: updatedMajors
                    });
                    
                    updateCount++;
                    console.log(`✅ Updated ${universityData.name}`);
                }
            }
        }
        
        console.log(`🎉 Successfully updated ${updateCount} universities with new format requirements!`);
        console.log('🔄 Requirements filter should now show formatted requirements');
        
    } catch (error) {
        console.error('❌ Error adding requirements:', error);
    }
}

addRequirementsToUniversities();
