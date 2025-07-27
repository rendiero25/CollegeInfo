// Debug script to check user roles in Firestore
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, where } from 'firebase/firestore';

// Firebase config (you'll need to add your actual config)
const firebaseConfig = {
    // Add your Firebase config here
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function debugUserRoles() {
    try {
        console.log('🔍 Checking all users and their roles...');
        
        // Get all users
        const usersRef = collection(db, 'users');
        const usersSnapshot = await getDocs(usersRef);
        
        console.log(`Found ${usersSnapshot.size} users:`);
        
        usersSnapshot.forEach((doc) => {
            const userData = doc.data();
            console.log(`📄 User ID: ${doc.id}`);
            console.log(`   Email: ${userData.email}`);
            console.log(`   Name: ${userData.name}`);
            console.log(`   Role: ${userData.role}`);
            console.log(`   Email Verified: ${userData.emailVerified}`);
            console.log('---');
        });
        
        // Check specifically for parent users
        const parentQuery = query(usersRef, where('role', '==', 'parent'));
        const parentSnapshot = await getDocs(parentQuery);
        
        console.log(`\n👨‍👩‍👧‍👦 Found ${parentSnapshot.size} parent users:`);
        parentSnapshot.forEach((doc) => {
            const userData = doc.data();
            console.log(`   ${userData.email} - ${userData.name} (ID: ${doc.id})`);
        });
        
    } catch (error) {
        console.error('❌ Error checking user roles:', error);
    }
}

// Run the debug function
debugUserRoles();
