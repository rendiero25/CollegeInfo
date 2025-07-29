// Simple Firebase Permission Debug
// Paste this in browser console when you get permission errors

async function debugFirebasePermission() {
    console.log('🔍 Debugging Firebase Permission Issue...');
    
    try {
        // Import Firebase modules
        const firebaseApp = await import('./src/firebase/config.js');
        const { auth, db } = firebaseApp;
        const { collection, query, where, getDocs } = await import('firebase/firestore');
        
        console.log('📦 Firebase modules loaded');
        
        // Check authentication
        const currentUser = auth.currentUser;
        console.log('👤 Current user:', currentUser ? currentUser.uid : 'NOT AUTHENTICATED');
        
        if (!currentUser) {
            console.error('❌ PROBLEM: User not authenticated');
            return;
        }
        
        console.log('📧 User email:', currentUser.email);
        console.log('✅ User is authenticated');
        
        // Test the exact query that's failing
        console.log('🧪 Testing parentchildconnection query...');
        
        const connectionsRef = collection(db, 'parentchildconnection');
        const testQuery = query(
            connectionsRef,
            where('parentId', '==', currentUser.uid)
        );
        
        const snapshot = await getDocs(testQuery);
        console.log('✅ Query successful! Found', snapshot.size, 'documents');
        
        snapshot.forEach(doc => {
            console.log('📄 Document:', doc.id, doc.data());
        });
        
    } catch (error) {
        console.error('❌ Permission Error Details:');
        console.error('Code:', error.code);
        console.error('Message:', error.message);
        
        if (error.code === 'permission-denied') {
            console.log('');
            console.log('🚨 SOLUTION NEEDED: Update Firebase Security Rules');
            console.log('📋 Steps:');
            console.log('1. Go to Firebase Console');
            console.log('2. Firestore Database → Rules');
            console.log('3. Add rule for parentchildconnection collection:');
            console.log('');
            console.log('match /parentchildconnection/{connectionId} {');
            console.log('  allow read, write: if request.auth != null &&');
            console.log('    (resource.data.parentId == request.auth.uid ||');
            console.log('     resource.data.studentId == request.auth.uid);');
            console.log('}');
        }
    }
}

// Run immediately
debugFirebasePermission();
