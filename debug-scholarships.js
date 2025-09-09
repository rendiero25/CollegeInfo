// Debug script to check scholarships data
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs } = require('firebase/firestore');

const firebaseConfig = {
    apiKey: "AIzaSyAIV3yOlgNKFjg_2Hn5qJT3HNqpAMQKO_k",
    authDomain: "collegeinfo-website.firebaseapp.com",
    projectId: "collegeinfo-website",
    storageBucket: "collegeinfo-website.firebasestorage.app",
    messagingSenderId: "862953481103",
    appId: "1:862953481103:web:8529bd9f5a5a78b2d74671",
    measurementId: "G-QVK22FLJ78"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function debugScholarships() {
    try {
        console.log('🔍 Debugging scholarships data...');
        
        // Check scholarships collection
        const scholarshipsSnapshot = await getDocs(collection(db, 'scholarships'));
        console.log('📚 Scholarships collection size:', scholarshipsSnapshot.size);
        
        const scholarshipsData = [];
        scholarshipsSnapshot.docs.forEach(doc => {
            const data = doc.data();
            console.log('📄 Scholarship doc:', doc.id, data);
            scholarshipsData.push({ id: doc.id, ...data });
        });
        
        console.log('🎯 All scholarships:', scholarshipsData);
        
        // Check universities with scholarships
        const universitiesSnapshot = await getDocs(collection(db, 'universities'));
        console.log('🏛️ Universities collection size:', universitiesSnapshot.size);
        
        let universitiesWithScholarships = 0;
        const scholarshipTypes = new Set();
        
        universitiesSnapshot.docs.forEach(doc => {
            const data = doc.data();
            if (data.scholarships && Array.isArray(data.scholarships) && data.scholarships.length > 0) {
                universitiesWithScholarships++;
                console.log(`🏫 ${data.name} has scholarships:`, data.scholarships);
                
                data.scholarships.forEach(scholarship => {
                    if (typeof scholarship === 'object') {
                        if (scholarship.scholarshipsid && scholarship.scholarshipsid.type) {
                            scholarshipTypes.add(scholarship.scholarshipsid.type);
                        } else if (scholarship.type) {
                            scholarshipTypes.add(scholarship.type);
                        } else if (scholarship.scholarshipName) {
                            scholarshipTypes.add(scholarship.scholarshipName);
                        }
                    } else if (typeof scholarship === 'string') {
                        scholarshipTypes.add(scholarship);
                    }
                });
            }
        });
        
        console.log(`🎓 Universities with scholarships: ${universitiesWithScholarships}`);
        console.log('🏆 Unique scholarship types:', Array.from(scholarshipTypes).sort());
        
    } catch (error) {
        console.error('❌ Error debugging scholarships:', error);
    }
}

debugScholarships();
