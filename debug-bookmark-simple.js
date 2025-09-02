// Simple debug script to check bookmark structure
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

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

async function checkBookmarkStructure() {
    console.log('🔍 Checking bookmark structure...\n');

    try {
        // Get specific user that you mentioned
        const testUserId = 'JDSl1M7M8gYLtFkFAudqAKybTNr2';
        
        console.log(`Checking user: ${testUserId}`);
        
        // Check bookmark collection
        console.log('\n1. Checking bookmark collection...');
        const bookmarkSnapshot = await getDocs(collection(db, 'users', testUserId, 'bookmark'));
        console.log(`   Bookmark collection size: ${bookmarkSnapshot.size}`);
        
        if (bookmarkSnapshot.size > 0) {
            bookmarkSnapshot.docs.forEach(doc => {
                console.log(`   Bookmark document: ${doc.id}`, doc.data());
            });
        }
        
        // Check bmScho/scholarships subcollection
        console.log('\n2. Checking bmScho/scholarships subcollection...');
        try {
            const scholarshipBookmarksSnapshot = await getDocs(
                collection(db, 'users', testUserId, 'bookmark', 'bmScho', 'scholarships')
            );
            console.log(`   Scholarship bookmarks: ${scholarshipBookmarksSnapshot.size} documents`);
            
            if (scholarshipBookmarksSnapshot.size > 0) {
                scholarshipBookmarksSnapshot.docs.slice(0, 3).forEach((doc, index) => {
                    console.log(`   [${index + 1}] ${doc.id}:`, doc.data());
                });
            }
        } catch (error) {
            console.log('   Error accessing scholarship bookmarks:', error.message);
        }
        
        // Check bmUniv/universities subcollection
        console.log('\n3. Checking bmUniv/universities subcollection...');
        try {
            const universityBookmarksSnapshot = await getDocs(
                collection(db, 'users', testUserId, 'bookmark', 'bmUniv', 'universities')
            );
            console.log(`   University bookmarks: ${universityBookmarksSnapshot.size} documents`);
            
            if (universityBookmarksSnapshot.size > 0) {
                universityBookmarksSnapshot.docs.slice(0, 3).forEach((doc, index) => {
                    console.log(`   [${index + 1}] ${doc.id}:`, doc.data());
                });
            }
        } catch (error) {
            console.log('   Error accessing university bookmarks:', error.message);
        }

        // Total for this user
        const totalUserBookmarks = 
            (await getDocs(collection(db, 'users', testUserId, 'bookmark', 'bmScho', 'scholarships'))).size +
            (await getDocs(collection(db, 'users', testUserId, 'bookmark', 'bmUniv', 'universities'))).size;
        
        console.log(`\n📊 Total bookmarks for user ${testUserId}: ${totalUserBookmarks}`);

    } catch (error) {
        console.error('❌ Error:', error);
    }
}

checkBookmarkStructure();
