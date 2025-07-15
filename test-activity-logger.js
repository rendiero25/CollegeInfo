// Test Activity Logger secara langsung
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getBehaviorBasedRecommendations } from './src/services/ActivityLogger.js';

// Firebase config (correct config)
const firebaseConfig = {
    apiKey: "AIzaSyCy5wQEQ6x_OgiSyLfSWOHp6j0TexATwQc",
    authDomain: "college-info-943a6.firebaseapp.com",
    projectId: "college-info-943a6",
    storageBucket: "college-info-943a6.firebasestorage.app",
    messagingSenderId: "629472257006",
    appId: "1:629472257006:web:a11bd364976f23520e24ff",
    measurementId: "G-ZNZNMYZGB3"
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
