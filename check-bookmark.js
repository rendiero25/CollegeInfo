import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc, collection, getDocs } from 'firebase/firestore';

// Firebase config (ambil dari config.js)
const firebaseConfig = {
  apiKey: "AIzaSyDgOYoaF0gV0b5fCAkcq83pLI-GGmLKOi8",
  authDomain: "collegeinfo-website.firebaseapp.com",
  projectId: "collegeinfo-website",
  storageBucket: "collegeinfo-website.firebasestorage.app",
  messagingSenderId: "373549737984",
  appId: "1:373549737984:web:e0e89cf31f1f1ad21663f1",
  measurementId: "G-TDFMV98TN3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkBookmarks() {
    try {
        console.log('🔍 Checking bookmark structure...');
        
        // Get all users
        const usersSnapshot = await getDocs(collection(db, 'users'));
        console.log(`Found ${usersSnapshot.size} users`);
        
        for (const userDoc of usersSnapshot.docs.slice(0, 3)) { // Check first 3 users only
            const userId = userDoc.id;
            console.log(`\n👤 Checking user: ${userId}`);
            
            // Check bookmark collection
            const bookmarkCollectionRef = collection(db, 'users', userId, 'bookmark');
            const bookmarkSnapshot = await getDocs(bookmarkCollectionRef);
            console.log(`  📁 Bookmark collection size: ${bookmarkSnapshot.size}`);
            
            // Check specific bookmark documents
            const bmUnivRef = doc(db, 'users', userId, 'bookmark', 'bmUniv');
            const bmUnivDoc = await getDoc(bmUnivRef);
            console.log(`  🎓 bmUniv document exists: ${bmUnivDoc.exists()}`);
            
            if (bmUnivDoc.exists()) {
                const data = bmUnivDoc.data();
                console.log(`  📊 bmUniv data:`, data);
                console.log(`  📊 Universities count: ${data.universities?.length || 0}`);
            }
            
            const bmSchoRef = doc(db, 'users', userId, 'bookmark', 'bmScho');
            const bmSchoDoc = await getDoc(bmSchoRef);
            console.log(`  🎓 bmScho document exists: ${bmSchoDoc.exists()}`);
            
            if (bmSchoDoc.exists()) {
                const data = bmSchoDoc.data();
                console.log(`  📊 bmScho data:`, data);
                console.log(`  📊 Scholarships count: ${data.scholarships?.length || 0}`);
            }
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
    }
}

checkBookmarks();
