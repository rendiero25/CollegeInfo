// Quick Firebase Test - Test parentchildconnection collection access
// Paste this in browser console to test Firebase access

window.testFirebaseAccess = async function() {
    console.log('🔥 FIREBASE ACCESS TEST');
    console.log('='.repeat(40));
    
    try {
        // Import Firebase
        const { auth, db } = await import('./src/firebase/config.js');
        const { collection, addDoc, serverTimestamp, query, where, getDocs } = await import('firebase/firestore');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.error('❌ User not authenticated');
            return;
        }
        
        console.log('✅ User authenticated:', currentUser.uid);
        
        // Test 1: Try to read from parentchildconnection
        console.log('\n🧪 TEST 1: Read from parentchildconnection collection');
        try {
            const connectionsRef = collection(db, 'parentchildconnection');
            const q = query(connectionsRef, where('parentId', '==', currentUser.uid));
            const snapshot = await getDocs(q);
            
            console.log('✅ READ SUCCESS: Found', snapshot.size, 'connections');
            snapshot.forEach((doc, index) => {
                console.log(`📋 Connection ${index + 1}:`, doc.id, doc.data());
            });
            
        } catch (readError) {
            console.error('❌ READ FAILED:', readError.code, readError.message);
            return;
        }
        
        // Test 2: Try to write to parentchildconnection
        console.log('\n🧪 TEST 2: Write to parentchildconnection collection');
        try {
            const testData = {
                parentId: currentUser.uid,
                parentName: 'Test Parent',
                parentEmail: currentUser.email,
                studentId: 'test-student-123',
                studentName: 'Test Student',
                studentEmail: 'test@student.com',
                status: 'pending',
                requestMessage: 'Test connection request',
                connectionType: 'parent_student',
                isActive: false,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            };
            
            console.log('📝 Test data to save:', testData);
            
            const docRef = await addDoc(collection(db, 'parentchildconnection'), testData);
            console.log('✅ WRITE SUCCESS: Document created with ID:', docRef.id);
            
            console.log('🎉 FIREBASE ACCESS TEST PASSED!');
            console.log('✅ Both read and write permissions work correctly');
            console.log('💡 The issue is likely in the application logic, not Firebase rules');
            
        } catch (writeError) {
            console.error('❌ WRITE FAILED:', writeError.code, writeError.message);
            console.log('💡 This indicates a Firebase rules issue');
            console.log('🔧 Make sure you deployed the updated Firebase rules');
        }
        
    } catch (importError) {
        console.error('❌ IMPORT ERROR:', importError);
        console.log('Make sure you are on the application page');
    }
};

console.log('🔧 FIREBASE ACCESS TEST LOADED');
console.log('📞 Run: testFirebaseAccess() to test');
