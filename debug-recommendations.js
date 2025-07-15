// Debug script untuk test rekomendasi universitas
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, orderBy } from 'firebase/firestore';

// Firebase config - sesuaikan dengan config Anda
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
const db = getFirestore(app);

const debugUniversities = async () => {
    try {
        console.log('🔍 Starting debug test for universities...');
        
        // Test 1: Check if universities collection exists
        const universitiesRef = collection(db, 'universities');
        const q = query(universitiesRef, orderBy('name'));
        const querySnapshot = await getDocs(q);
        
        console.log('📊 Universities collection query result:');
        console.log('- Documents found:', querySnapshot.size);
        console.log('- Is empty:', querySnapshot.empty);
        
        if (querySnapshot.size > 0) {
            console.log('\n🏫 University documents:');
            const universities = [];
            querySnapshot.forEach((doc) => {
                const data = { id: doc.id, ...doc.data() };
                universities.push(data);
                console.log(`- ${data.name} (${data.country})`);
            });
            
            console.log('\n📋 Full university data sample:');
            console.log(JSON.stringify(universities.slice(0, 2), null, 2));
            
            return universities;
        } else {
            console.log('❌ No universities found in Firestore');
            return [];
        }
        
    } catch (error) {
        console.error('❌ Error testing universities:', error);
        return [];
    }
};

const debugUserActivity = async (userId = 'test-user') => {
    try {
        console.log('\n🔍 Testing user activity logs...');
        
        const activityLogsRef = collection(db, 'users', userId, 'activityLogs');
        const q = query(activityLogsRef, orderBy('timestamp', 'desc'));
        const querySnapshot = await getDocs(q);
        
        console.log('📊 Activity logs query result:');
        console.log('- Documents found:', querySnapshot.size);
        console.log('- Is empty:', querySnapshot.empty);
        
        if (querySnapshot.size > 0) {
            console.log('\n📋 Activity logs:');
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                console.log(`- ${data.type}: ${data.keyword || data.targetType || 'no keyword'}`);
            });
        } else {
            console.log('❌ No activity logs found for user:', userId);
        }
        
    } catch (error) {
        console.error('❌ Error testing activity logs:', error);
    }
};

// Test behavior analysis simulation
const simulateBehaviorAnalysis = (universities) => {
    console.log('\n🧠 Simulating behavior analysis...');
    
    // Simulate some user behavior
    const behaviorAnalysis = {
        keywords: { 'computer science': 3, 'engineering': 2, 'usa': 5 },
        countries: { 'usa': 5, 'united states': 3 },
        majors: { 'computer science': 3, 'engineering': 2 },
        viewedUniversities: {},
        viewedScholarships: {},
        searchFrequency: 10,
        filterFrequency: 5,
        viewProfileFrequency: 3
    };
    
    console.log('📈 Simulated behavior:', behaviorAnalysis);
    
    // Calculate scores
    const scoredUniversities = universities.map(university => {
        let score = 0;

        // Score based on country matches
        if (university.country) {
            const countryLower = university.country.toLowerCase();
            Object.entries(behaviorAnalysis.countries).forEach(([country, count]) => {
                if (countryLower.includes(country) || country.includes(countryLower)) {
                    score += count * 5;
                    console.log(`✅ Country match: ${university.name} - ${country} (+${count * 5})`);
                }
            });
        }

        // Score based on major matches
        if (university.majors && Array.isArray(university.majors)) {
            university.majors.forEach(major => {
                const majorLower = major.toLowerCase();
                Object.entries(behaviorAnalysis.majors).forEach(([searchedMajor, count]) => {
                    if (majorLower.includes(searchedMajor) || searchedMajor.includes(majorLower)) {
                        score += count * 3;
                        console.log(`✅ Major match: ${university.name} - ${major} (+${count * 3})`);
                    }
                });
            });
        }

        // Score based on general keyword matches
        Object.entries(behaviorAnalysis.keywords).forEach(([keyword, count]) => {
            const universityText = (
                university.name + ' ' + 
                university.country + ' ' + 
                (university.majors ? university.majors.join(' ') : '') + ' ' +
                (university.description || '')
            ).toLowerCase();

            if (universityText.includes(keyword)) {
                score += count * 2;
                console.log(`✅ Keyword match: ${university.name} - ${keyword} (+${count * 2})`);
            }
        });

        return {
            ...university,
            recommendationScore: score
        };
    });

    // Sort by score
    scoredUniversities.sort((a, b) => b.recommendationScore - a.recommendationScore);
    
    console.log('\n🏆 Top 5 universities by score:');
    scoredUniversities.slice(0, 5).forEach((uni, index) => {
        console.log(`${index + 1}. ${uni.name} - Score: ${uni.recommendationScore}`);
    });
    
    const topUniversity = scoredUniversities[0];
    console.log('\n🎯 Selected recommendation:', topUniversity?.name);
    console.log('📊 Final score:', topUniversity?.recommendationScore);
    
    return topUniversity;
};

// Main debug function
const runDebug = async () => {
    console.log('🚀 Starting comprehensive recommendation debug...\n');
    
    // Test universities data
    const universities = await debugUniversities();
    
    // Test user activity (you can replace with real user ID)
    await debugUserActivity('your-real-user-id-here');
    
    // Test behavior analysis if we have universities
    if (universities.length > 0) {
        simulateBehaviorAnalysis(universities);
    }
    
    console.log('\n✅ Debug completed!');
};

// Export for use in browser console
window.runRecommendationDebug = runDebug;

// Auto-run if this script is executed directly
if (typeof window !== 'undefined') {
    console.log('🔧 Debug script loaded! Run: runRecommendationDebug()');
} else {
    runDebug();
}
