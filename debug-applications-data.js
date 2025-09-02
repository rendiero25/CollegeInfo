// Debug script to check applicationStatus data structure
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, collectionGroup } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyDHZ7OuOT8yPPHJPi11AOX67jCFpvJwOJg",
    authDomain: "collegeinfo-e24cb.firebaseapp.com",
    projectId: "collegeinfo-e24cb",
    storageBucket: "collegeinfo-e24cb.appspot.com",
    messagingSenderId: "921814376726",
    appId: "1:921814376726:web:a4b96bc7c36aec8316cd92",
    measurementId: "G-L6QY79GWRP"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function debugApplicationsData() {
    console.log('🔍 Debugging Applications Data Structure...\n');

    try {
        // 1. Check if collectionGroup query works
        console.log('1. Testing collectionGroup query for applicationStatus...');
        const applicationStatusSnapshot = await getDocs(collectionGroup(db, 'applicationStatus'));
        console.log(`   Found ${applicationStatusSnapshot.size} documents in applicationStatus subcollections`);
        
        if (applicationStatusSnapshot.size > 0) {
            console.log('   Sample applicationStatus documents:');
            applicationStatusSnapshot.docs.slice(0, 3).forEach((doc, index) => {
                console.log(`   [${index + 1}] ID: ${doc.id}, Data:`, doc.data());
            });
        }

        // 2. Check users collection structure
        console.log('\n2. Checking users collection structure...');
        const usersSnapshot = await getDocs(collection(db, 'users'));
        console.log(`   Found ${usersSnapshot.size} users`);

        // Check first few users for their structure
        let usersWithApplicationStatus = 0;
        let usersWithNestedApplications = 0;
        
        for (let i = 0; i < Math.min(5, usersSnapshot.size); i++) {
            const userDoc = usersSnapshot.docs[i];
            const userData = userDoc.data();
            const userId = userDoc.id;
            
            console.log(`\n   User ${i + 1}: ${userId}`);
            
            // Check for nested applicationStatus object
            if (userData.applicationStatus && typeof userData.applicationStatus === 'object') {
                usersWithNestedApplications++;
                console.log(`     Has nested applicationStatus object with ${Object.keys(userData.applicationStatus).length} applications`);
                console.log('     Sample nested data:', Object.keys(userData.applicationStatus).slice(0, 2));
            }
            
            // Check for applicationStatus subcollection
            try {
                const userApplicationsSnapshot = await getDocs(collection(db, 'users', userId, 'applicationStatus'));
                if (userApplicationsSnapshot.size > 0) {
                    usersWithApplicationStatus++;
                    console.log(`     Has applicationStatus subcollection with ${userApplicationsSnapshot.size} documents`);
                    
                    // Show sample subcollection data
                    const sampleApp = userApplicationsSnapshot.docs[0];
                    console.log(`     Sample subcollection doc: ${sampleApp.id}`, sampleApp.data());
                }
            } catch (subcollectionError) {
                console.log('     Error checking subcollection:', subcollectionError.message);
            }
        }

        console.log(`\n📊 Summary:`);
        console.log(`   - Total users: ${usersSnapshot.size}`);
        console.log(`   - Users with nested applicationStatus: ${usersWithNestedApplications}`);
        console.log(`   - Users with applicationStatus subcollection: ${usersWithApplicationStatus}`);
        console.log(`   - Total applicationStatus documents (collectionGroup): ${applicationStatusSnapshot.size}`);

        // 3. Test different query approaches
        console.log('\n3. Testing alternative query approaches...');
        
        // Try querying a specific user's subcollection
        if (usersSnapshot.size > 0) {
            const firstUserId = usersSnapshot.docs[0].id;
            try {
                const specificUserApps = await getDocs(collection(db, 'users', firstUserId, 'applicationStatus'));
                console.log(`   Direct subcollection query for user ${firstUserId}: ${specificUserApps.size} documents`);
            } catch (error) {
                console.log('   Error with direct subcollection query:', error.message);
            }
        }

    } catch (error) {
        console.error('❌ Error during debugging:', error);
    }
}

debugApplicationsData();
