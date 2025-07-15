// Simple test untuk debug recommendations
// Paste ini di browser console ketika sudah login

const testRecommendations = async () => {
    try {
        console.log('🧪 Starting recommendation test...');
        
        // Test 1: Check if user is logged in
        const currentUser = firebase.auth().currentUser;
        console.log('👤 Current user:', currentUser?.uid);
        
        if (!currentUser) {
            console.log('❌ User not logged in');
            return;
        }
        
        // Test 2: Check Firestore connection
        const db = firebase.firestore();
        console.log('🔥 Firestore instance:', db);
        
        // Test 3: Check universities collection
        const universitiesRef = db.collection('universities');
        const universitiesSnapshot = await universitiesRef.limit(5).get();
        console.log('🏫 Universities found:', universitiesSnapshot.size);
        
        if (universitiesSnapshot.size > 0) {
            universitiesSnapshot.forEach(doc => {
                console.log('University:', doc.data().name);
            });
        }
        
        // Test 4: Check user activity logs
        const activityLogsRef = db.collection('users').doc(currentUser.uid).collection('activityLogs');
        const activitySnapshot = await activityLogsRef.limit(10).get();
        console.log('📋 Activity logs found:', activitySnapshot.size);
        
        if (activitySnapshot.size > 0) {
            activitySnapshot.forEach(doc => {
                const data = doc.data();
                console.log('Activity:', data.type, data.keyword);
            });
        } else {
            console.log('⚠️ No activity logs found. Creating test data...');
            
            // Create test activity logs
            const testActivities = [
                { type: 'search', keyword: 'computer science', targetType: 'university', timestamp: new Date() },
                { type: 'search', keyword: 'engineering', targetType: 'university', timestamp: new Date() },
                { type: 'search', keyword: 'USA', targetType: 'university', timestamp: new Date() },
            ];
            
            for (const activity of testActivities) {
                await activityLogsRef.add(activity);
                console.log('✅ Created activity:', activity);
            }
        }
        
        console.log('✅ Test completed!');
        
    } catch (error) {
        console.error('❌ Test failed:', error);
    }
};

// Run test
testRecommendations();
