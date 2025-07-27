import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';

// Firebase config (same as in your config.js)
const firebaseConfig = {
    apiKey: "AIzaSyC3g3-pW9W9W7FZoMAN4mo9fALFAVK6xgY",
    authDomain: "college-website-43e3b.firebaseapp.com",
    projectId: "college-website-43e3b",
    storageBucket: "college-website-43e3b.firebasestorage.app",
    messagingSenderId: "534043558628",
    appId: "1:534043558628:web:37dc5e40f0c0b74fd6f5b0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Debug function to check user roles
async function debugUserRoles() {
    try {
        console.log('🔍 Starting user role debug...');
        
        // 1. Check all users and their roles
        console.log('\n📋 Checking all users in users collection:');
        const usersRef = collection(db, 'users');
        const usersSnapshot = await getDocs(usersRef);
        
        usersSnapshot.forEach((doc) => {
            const userData = doc.data();
            console.log(`User ID: ${doc.id}`);
            console.log(`  Email: ${userData.email || 'N/A'}`);
            console.log(`  Name: ${userData.name || 'N/A'}`);
            console.log(`  Role: ${userData.role || 'NO ROLE SET'}`);
            console.log(`  ---`);
        });
        
        // 2. Check specifically for parent role users
        console.log('\n👨‍👩‍👧‍👦 Checking users with parent role:');
        const parentsQuery = query(usersRef, where('role', '==', 'parent'));
        const parentsSnapshot = await getDocs(parentsQuery);
        
        if (parentsSnapshot.empty) {
            console.log('❌ No users with parent role found!');
        } else {
            parentsSnapshot.forEach((doc) => {
                const userData = doc.data();
                console.log(`Parent found - ID: ${doc.id}, Email: ${userData.email}, Name: ${userData.name}`);
            });
        }
        
        // 3. Check admin collection
        console.log('\n👑 Checking admins collection:');
        const adminsRef = collection(db, 'admins');
        const adminsSnapshot = await getDocs(adminsRef);
        
        if (adminsSnapshot.empty) {
            console.log('No admins found');
        } else {
            adminsSnapshot.forEach((doc) => {
                console.log(`Admin ID: ${doc.id}`);
            });
        }
        
    } catch (error) {
        console.error('❌ Error during debug:', error);
    }
}

// Run the debug
debugUserRoles();
