import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyABj_HKnkd4hZNTlVYpBMNs5g5RrxMApM8",
    authDomain: "collegeinfowebsite.firebaseapp.com", 
    projectId: "collegeinfowebsite",
    storageBucket: "collegeinfowebsite.firebasestorage.app",
    messagingSenderId: "364398935243",
    appId: "1:364398935243:web:5ad6e473a41b7efb96dfe0",
    measurementId: "G-2NKQV25JNP"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkUniversityData() {
    try {
        console.log('🔍 Checking university data...');
        
        const snapshot = await getDocs(collection(db, 'universities'));
        console.log(`📊 Found ${snapshot.size} universities`);
        
        if (snapshot.size === 0) {
            console.log('❌ No universities found in database!');
            return;
        }
        
        // Check first few universities
        snapshot.docs.slice(0, 3).forEach((doc, index) => {
            const data = doc.data();
            console.log(`\n🏫 University ${index + 1}: ${data.name || 'Unknown'}`);
            console.log(`   ID: ${doc.id}`);
            console.log(`   Country: ${data.country || 'N/A'}`);
            console.log(`   Majors:`, data.majors);
            
            if (data.majors && Array.isArray(data.majors)) {
                data.majors.forEach((major, mIndex) => {
                    console.log(`   📚 Major ${mIndex + 1}:`, major);
                    if (typeof major === 'object' && major.majorRequirements) {
                        console.log(`       ✅ Has requirements:`, major.majorRequirements);
                    }
                });
            }
        });
        
    } catch (error) {
        console.error('❌ Error:', error);
    }
}

checkUniversityData();
