// Debug current user activity logs
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, query, orderBy, limit, getDocs, where } from 'firebase/firestore';

// Firebase config 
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
const db = getFirestore(app);

// Debug user activity
const debugUserActivity = async (userId) => {
    try {
        console.log('🔍 Debugging user activity for:', userId);
        
        // Get activity logs
        const activityRef = collection(db, 'activity_logs');
        const q = query(
            activityRef,
            where('userId', '==', userId),
            orderBy('timestamp', 'desc'),
            limit(50)
        );
        
        const querySnapshot = await getDocs(q);
        const activities = [];
        
        querySnapshot.forEach((doc) => {
            activities.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        console.log(`📊 Total activities found: ${activities.length}`);
        
        if (activities.length === 0) {
            console.log('❌ No activities found! This explains why recommendations are not working.');
            console.log('💡 Solutions:');
            console.log('   1. Make sure activity logging is working');
            console.log('   2. Use the website more (view profiles, search, filter)');
            console.log('   3. Check if useActivityLogger hook is properly integrated');
            return;
        }
        
        // Analyze activities
        const activityTypes = {};
        const keywords = {};
        const countries = {};
        const majors = {};
        const viewedUniversities = {};
        
        activities.forEach(activity => {
            // Count types
            activityTypes[activity.type] = (activityTypes[activity.type] || 0) + 1;
            
            // Analyze keywords
            if (activity.keyword) {
                keywords[activity.keyword] = (keywords[activity.keyword] || 0) + 1;
                
                // Check for countries
                const countryKeywords = ['usa', 'united states', 'uk', 'canada', 'australia', 'germany', 'france', 'singapore', 'indonesia'];
                countryKeywords.forEach(country => {
                    if (activity.keyword.toLowerCase().includes(country)) {
                        countries[country] = (countries[country] || 0) + 1;
                    }
                });
                
                // Check for majors
                const majorKeywords = ['computer science', 'engineering', 'business', 'medicine', 'law', 'psychology'];
                majorKeywords.forEach(major => {
                    if (activity.keyword.toLowerCase().includes(major)) {
                        majors[major] = (majors[major] || 0) + 1;
                    }
                });
            }
            
            // Track viewed universities
            if (activity.type === 'view_profile' && activity.targetType === 'university' && activity.targetId) {
                viewedUniversities[activity.targetId] = (viewedUniversities[activity.targetId] || 0) + 1;
            }
        });
        
        console.log('\n📈 Activity Analysis:');
        console.log('Activity Types:', activityTypes);
        console.log('Keywords:', keywords);
        console.log('Countries:', countries);
        console.log('Majors:', majors);
        console.log('Viewed Universities:', viewedUniversities);
        
        // Check minimum thresholds for good recommendations
        console.log('\n✅ Recommendation Readiness Check:');
        console.log(`Search activities: ${activityTypes.search || 0} (recommended: 3+)`);
        console.log(`Profile views: ${activityTypes.view_profile || 0} (recommended: 2+)`);
        console.log(`Filter activities: ${activityTypes.filter || 0} (recommended: 1+)`);
        console.log(`Unique keywords: ${Object.keys(keywords).length} (recommended: 5+)`);
        console.log(`Country interests: ${Object.keys(countries).length} (recommended: 1+)`);
        console.log(`Major interests: ${Object.keys(majors).length} (recommended: 1+)`);
        
        // Show recent activities
        console.log('\n📋 Recent Activities (latest 10):');
        activities.slice(0, 10).forEach((activity, index) => {
            const date = activity.timestamp?.toDate?.() || new Date(activity.timestamp);
            console.log(`${index + 1}. ${activity.type} | ${activity.keyword || activity.targetType || 'N/A'} | ${date.toLocaleString()}`);
        });
        
        return activities;
        
    } catch (error) {
        console.error('Error debugging user activity:', error);
    }
};

// Debug universities collection
const debugUniversities = async () => {
    try {
        console.log('\n🏫 Debugging universities collection...');
        
        const universitiesRef = collection(db, 'universities');
        const q = query(universitiesRef, limit(5));
        const querySnapshot = await getDocs(q);
        
        console.log(`📊 Total universities found: ${querySnapshot.size}`);
        
        if (querySnapshot.size === 0) {
            console.log('❌ No universities found in database!');
            console.log('💡 This is likely the main issue - can\'t recommend what doesn\'t exist');
            return [];
        }
        
        const universities = [];
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            universities.push({
                id: doc.id,
                name: data.name,
                country: data.country,
                majors: data.majors ? (Array.isArray(data.majors) ? data.majors.slice(0, 3) : [data.majors]) : []
            });
        });
        
        console.log('Sample universities:', universities);
        return universities;
        
    } catch (error) {
        console.error('Error debugging universities:', error);
        return [];
    }
};

// Main debug function
const runUserDebug = async () => {
    console.log('🚀 Starting User Activity Debug...\n');
    
    // Replace with actual user ID
    const userId = 'fJOPuC3ZuKhCTBRpyKuVS8Q0Zqh1'; // Ganti dengan user ID Anda
    
    await debugUserActivity(userId);
    await debugUniversities();
    
    console.log('\n💡 Recommendations for getting better results:');
    console.log('1. Visit ExploreColleges and search for keywords like "computer science", "engineering", "USA"');
    console.log('2. Use filters (country, major, etc.) at least 5 times');
    console.log('3. View at least 3 different university profiles');
    console.log('4. Bookmark some universities');
    console.log('5. Search for specific terms multiple times to show interest patterns');
    
    console.log('\n✅ Debug completed!');
};

// Export for use in browser console
if (typeof window !== 'undefined') {
    window.runUserDebug = runUserDebug;
    console.log('🔧 Debug script loaded! Run: runUserDebug()');
} else {
    runUserDebug();
}
