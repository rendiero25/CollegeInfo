// Simple test untuk cek parent requests di browser console
// Copy dan paste script ini di browser console

console.log('🔍 Testing Parent Requests...');

// Test sederhana
async function testParentData() {
    try {
        // Import Firebase
        const firebaseApp = await import('./src/firebase/config.js');
        const { auth, db } = firebaseApp;
        const { collection, query, where, getDocs } = await import('firebase/firestore');
        
        console.log('✅ Firebase imported');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.log('❌ Please login first');
            return;
        }
        
        console.log('👤 User:', currentUser.uid);
        
        // Cek semua data di collection parentchildconnection
        const allQuery = collection(db, 'parentchildconnection');
        const allSnapshot = await getDocs(allQuery);
        
        console.log('📊 Total documents in parentchildconnection:', allSnapshot.size);
        
        if (allSnapshot.size > 0) {
            allSnapshot.forEach((doc, i) => {
                const data = doc.data();
                console.log(`${i+1}. ID: ${doc.id}`);
                console.log(`   Parent: ${data.parentName} (${data.parentId})`);
                console.log(`   Student: ${data.studentName} (${data.studentId})`);
                console.log(`   Status: ${data.status}`);
                console.log('---');
            });
        }
        
        // Cek requests untuk user ini sebagai student
        const studentQuery = query(
            collection(db, 'parentchildconnection'),
            where('studentId', '==', currentUser.uid)
        );
        const studentSnapshot = await getDocs(studentQuery);
        
        console.log('📋 Requests for this user as STUDENT:', studentSnapshot.size);
        
        // Cek requests dari user ini sebagai parent
        const parentQuery = query(
            collection(db, 'parentchildconnection'),
            where('parentId', '==', currentUser.uid)
        );
        const parentSnapshot = await getDocs(parentQuery);
        
        console.log('📋 Requests from this user as PARENT:', parentSnapshot.size);
        
    } catch (error) {
        console.error('❌ Error:', error);
    }
}

testParentData();
