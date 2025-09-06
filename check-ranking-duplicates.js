// Check for ranking duplicates in database
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

// Firebase config - using actual config
const firebaseConfig = {
    apiKey: "AIzaSyBSKI8ygHRd7Gzk5YE8vBMqZbnJXDIAhgw",
    authDomain: "college-info-website.firebaseapp.com",
    projectId: "college-info-website",
    storageBucket: "college-info-website.firebasestorage.app",
    messagingSenderId: "195958158915",
    appId: "1:195958158915:web:8f1bb28d2bbff734cdde38",
    measurementId: "G-D32CXBTQ1N"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkRankingDuplicates() {
    try {
        console.log('🔍 Checking ranking duplicates in database...');
        
        const querySnapshot = await getDocs(collection(db, 'universities'));
        const rankings = [];
        const rankingsSet = new Set();
        const rawRankings = [];
        
        querySnapshot.docs.forEach(doc => {
            const data = doc.data();
            if (data.ranking !== null && data.ranking !== undefined && data.ranking !== '') {
                const ranking = data.ranking;
                rawRankings.push({
                    university: data.name,
                    ranking: ranking,
                    type: typeof ranking
                });
                
                // Apply same normalization as in the code
                const normalizedRanking = Number(ranking);
                if (!isNaN(normalizedRanking)) {
                    rankingsSet.add(normalizedRanking);
                    rankings.push(normalizedRanking);
                }
            }
        });
        
        console.log('\n=== RANKING STATISTICS ===');
        console.log('Total raw rankings found:', rawRankings.length);
        console.log('Valid normalized rankings:', rankings.length);
        console.log('Unique rankings (Set size):', rankingsSet.size);
        console.log('Unique rankings (Array):', [...rankingsSet].sort((a, b) => a - b));
        
        // Check if Set and Array lengths match
        if (rankings.length === rankingsSet.size) {
            console.log('✅ No duplicates detected!');
        } else {
            console.log('🔴 Duplicates detected!');
            console.log('Array length:', rankings.length);
            console.log('Set size:', rankingsSet.size);
            console.log('Difference:', rankings.length - rankingsSet.size);
        }
        
        // Show data types
        const typeCount = {};
        rawRankings.forEach(item => {
            typeCount[item.type] = (typeCount[item.type] || 0) + 1;
        });
        console.log('\nData types found:', typeCount);
        
        // Show sample raw data
        console.log('\nSample raw rankings:');
        rawRankings.slice(0, 10).forEach(item => {
            console.log(`${item.university}: ${item.ranking} (${item.type})`);
        });
        
    } catch (error) {
        console.error('Error checking rankings:', error);
    }
}

export { checkRankingDuplicates };

// Run the function
checkRankingDuplicates();
