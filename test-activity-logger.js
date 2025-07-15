// Test Activity Logger secara langsung
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getBehaviorBasedRecommendations } from './src/services/ActivityLogger.js';

// Firebase config (sesuaikan dengan config Anda)
const firebaseConfig = {
    apiKey: "AIzaSyAhHNJ9GdvAa6e0MiDHTtV8z8E5MN9JMyA",
    authDomain: "college-info-website-ea27a.firebaseapp.com",
    projectId: "college-info-website-ea27a",
    storageBucket: "college-info-website-ea27a.firebasestorage.app",
    messagingSenderId: "962567842881",
    appId: "1:962567842881:web:28e5c49f73f2c8eb7db9dc"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Test dengan user ID nyata
const testUserId = 'fJOPuC3ZuKhCTBRpyKuVS8Q0Zqh1'; // Ganti dengan user ID Anda

const testRecommendations = async () => {
    try {
        console.log('🧪 Testing Activity Logger...');
        console.log('👤 Using User ID:', testUserId);
        
        // Test university recommendations
        console.log('\n🎓 Testing University Recommendations...');
        const universityRec = await getBehaviorBasedRecommendations(testUserId, 'university');
        console.log('University Response:', universityRec);
        
        // Test scholarship recommendations
        console.log('\n💰 Testing Scholarship Recommendations...');
        const scholarshipRec = await getBehaviorBasedRecommendations(testUserId, 'scholarship');
        console.log('Scholarship Response:', scholarshipRec);
        
        // Show final analysis
        console.log('\n📊 Final Analysis:');
        console.log('University Available:', !!universityRec.university);
        console.log('Scholarship Available:', !!scholarshipRec.scholarship);
        
        if (universityRec.university) {
            console.log('University Name:', universityRec.university.name);
            console.log('University Score:', universityRec.university.recommendationScore);
        }
        
        if (scholarshipRec.scholarship) {
            console.log('Scholarship Name:', scholarshipRec.scholarship.name);
            console.log('Scholarship Score:', scholarshipRec.scholarship.recommendationScore);
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error);
    }
};

// Run test
testRecommendations();
