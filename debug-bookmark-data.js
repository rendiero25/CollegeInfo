// Debug script to check bookmark data structure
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

async function debugBookmarksData() {
    console.log('🔖 Debugging Bookmarks Data Structure...\n');

    try {
        // 1. Check users collection structure
        console.log('1. Checking users collection for bookmark structure...');
        const usersSnapshot = await getDocs(collection(db, 'users'));
        console.log(`   Found ${usersSnapshot.size} users`);

        // Check first few users for bookmark structure
        let usersWithBookmarkSubcollections = 0;
        let usersWithPreferences = 0;
        
        for (let i = 0; i < Math.min(5, usersSnapshot.size); i++) {
            const userDoc = usersSnapshot.docs[i];
            const userData = userDoc.data();
            const userId = userDoc.id;
            
            console.log(`\n   User ${i + 1}: ${userId}`);
            
            // Check for preferences array (old structure)
            if (userData.preferences && Array.isArray(userData.preferences)) {
                usersWithPreferences++;
                console.log(`     Has preferences array with ${userData.preferences.length} items`);
                if (userData.preferences.length > 0) {
                    console.log('     Sample preferences:', userData.preferences.slice(0, 2));
                }
            }
            
            // Check for bookmark subcollections
            try {
                // Check bmScho/scholarships subcollection
                const scholarshipBookmarksSnapshot = await getDocs(collection(db, 'users', userId, 'bookmark', 'bmScho', 'scholarships'));
                if (scholarshipBookmarksSnapshot.size > 0) {
                    usersWithBookmarkSubcollections++;
                    console.log(`     Has scholarship bookmarks subcollection with ${scholarshipBookmarksSnapshot.size} documents`);
                    const sampleDoc = scholarshipBookmarksSnapshot.docs[0];
                    console.log(`     Sample scholarship bookmark: ${sampleDoc.id}`, sampleDoc.data());
                }
                
                // Check bmUniv/universities subcollection
                const universityBookmarksSnapshot = await getDocs(collection(db, 'users', userId, 'bookmark', 'bmUniv', 'universities'));
                if (universityBookmarksSnapshot.size > 0) {
                    console.log(`     Has university bookmarks subcollection with ${universityBookmarksSnapshot.size} documents`);
                    const sampleDoc = universityBookmarksSnapshot.docs[0];
                    console.log(`     Sample university bookmark: ${sampleDoc.id}`, sampleDoc.data());
                }
                
            } catch (subcollectionError) {
                console.log('     Error checking bookmark subcollections:', subcollectionError.message);
            }
        }

        // 2. Try collectionGroup queries
        console.log('\n2. Testing collectionGroup queries...');
        
        // Test scholarships collectionGroup
        console.log('   Testing collectionGroup for scholarships...');
        const scholarshipsSnapshot = await getDocs(collectionGroup(db, 'scholarships'));
        console.log(`   Found ${scholarshipsSnapshot.size} documents in scholarships collectionGroup`);
        
        if (scholarshipsSnapshot.size > 0) {
            let bookmarkScholarships = 0;
            scholarshipsSnapshot.docs.forEach(doc => {
                const docPath = doc.ref.path;
                console.log(`     Document path: ${docPath}`);
                if (docPath.includes('/bookmark/bmScho/scholarships/')) {
                    bookmarkScholarships++;
                }
            });
            console.log(`   Scholarship bookmarks found: ${bookmarkScholarships}`);
        }
        
        // Test universities collectionGroup
        console.log('\n   Testing collectionGroup for universities...');
        const universitiesSnapshot = await getDocs(collectionGroup(db, 'universities'));
        console.log(`   Found ${universitiesSnapshot.size} documents in universities collectionGroup`);
        
        if (universitiesSnapshot.size > 0) {
            let bookmarkUniversities = 0;
            universitiesSnapshot.docs.forEach(doc => {
                const docPath = doc.ref.path;
                console.log(`     Document path: ${docPath}`);
                if (docPath.includes('/bookmark/bmUniv/universities/')) {
                    bookmarkUniversities++;
                }
            });
            console.log(`   University bookmarks found: ${bookmarkUniversities}`);
        }

        // 3. Check if there are any bookmarks collections at all
        console.log('\n3. Checking for any bookmark collections...');
        try {
            const bookmarkSnapshot = await getDocs(collectionGroup(db, 'bookmark'));
            console.log(`   Found ${bookmarkSnapshot.size} documents in bookmark collectionGroup`);
            
            if (bookmarkSnapshot.size > 0) {
                bookmarkSnapshot.docs.slice(0, 5).forEach((doc, index) => {
                    console.log(`   [${index + 1}] Path: ${doc.ref.path}, Data:`, doc.data());
                });
            }
        } catch (error) {
            console.log('   No bookmark collectionGroup found or error:', error.message);
        }

        console.log(`\n📊 Summary:`);
        console.log(`   - Total users: ${usersSnapshot.size}`);
        console.log(`   - Users with preferences array: ${usersWithPreferences}`);
        console.log(`   - Users with bookmark subcollections: ${usersWithBookmarkSubcollections}`);
        console.log(`   - Total scholarships documents: ${scholarshipsSnapshot.size}`);
        console.log(`   - Total universities documents: ${universitiesSnapshot.size}`);

    } catch (error) {
        console.error('❌ Error during debugging:', error);
    }
}

debugBookmarksData();
