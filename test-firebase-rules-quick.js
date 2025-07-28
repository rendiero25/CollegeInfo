// Test Firebase Rules untuk collection parentchildconnection
// Jalankan ini di browser console

window.testFirebaseRules = async function() {
    console.log('🔥 FIREBASE RULES TEST');
    console.log('='.repeat(40));
    
    try {
        const { auth, db } = await import('./src/firebase/config.js');
        const { collection, query, where, getDocs, addDoc, doc, updateDoc, serverTimestamp } = await import('firebase/firestore');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.error('❌ Please login first');
            return;
        }
        
        console.log('👤 Testing with user:', currentUser.uid);
        console.log('📧 Email:', currentUser.email);
        
        // Test 1: READ access to parentchildconnection
        console.log('\n🧪 TEST 1: Read access to parentchildconnection');
        try {
            const testQuery = query(
                collection(db, 'parentchildconnection'),
                where('parentId', '==', currentUser.uid)
            );
            const snapshot = await getDocs(testQuery);
            console.log('✅ READ SUCCESS: Found', snapshot.size, 'documents');
        } catch (readError) {
            console.error('❌ READ FAILED:', readError.code, readError.message);
        }
        
        // Test 2: WRITE access to parentchildconnection
        console.log('\n🧪 TEST 2: Write access to parentchildconnection');
        try {
            const testData = {
                parentId: currentUser.uid,
                studentId: 'test-student-123',
                parentName: 'Test Parent',
                studentName: 'Test Student',
                status: 'pending',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                isTest: true // Mark as test data
            };
            
            const docRef = await addDoc(collection(db, 'parentchildconnection'), testData);
            console.log('✅ WRITE SUCCESS: Document created with ID:', docRef.id);
            
            // Clean up test document
            try {
                await updateDoc(doc(db, 'parentchildconnection', docRef.id), {
                    deleted: true,
                    deletedAt: serverTimestamp()
                });
                console.log('✅ Test document marked as deleted');
            } catch (cleanupError) {
                console.warn('⚠️ Could not cleanup test document:', cleanupError);
            }
            
        } catch (writeError) {
            console.error('❌ WRITE FAILED:', writeError.code, writeError.message);
            
            if (writeError.code === 'permission-denied') {
                console.log('\n🚨 PERMISSION DENIED - FIREBASE RULES NEED UPDATE!');
                console.log('📋 SOLUTION:');
                console.log('1. Open Firebase Console');
                console.log('2. Go to Firestore Database → Rules');
                console.log('3. Copy rules from COMPLETE_FIREBASE_RULES.txt');
                console.log('4. Click "Publish"');
                console.log('\n🔗 Rules should include:');
                console.log('match /parentchildconnection/{connectionId} {');
                console.log('  allow read, write: if request.auth != null &&');
                console.log('    (resource.data.parentId == request.auth.uid ||');
                console.log('     resource.data.studentId == request.auth.uid);');
                console.log('  allow create: if request.auth != null;');
                console.log('}');
            }
        }
        
        // Test 3: Users collection access
        console.log('\n🧪 TEST 3: Users collection access');
        try {
            const usersQuery = query(
                collection(db, 'users'),
                where('role', '==', 'student')
            );
            const usersSnapshot = await getDocs(usersQuery);
            console.log('✅ USERS READ SUCCESS: Found', usersSnapshot.size, 'students');
        } catch (usersError) {
            console.error('❌ USERS READ FAILED:', usersError.code, usersError.message);
        }
        
        console.log('\n📊 SUMMARY:');
        console.log('If all tests passed: ✅ Firebase rules are working');
        console.log('If any test failed: ❌ Firebase rules need to be updated');
        
    } catch (error) {
        console.error('❌ SETUP ERROR:', error);
    }
};

console.log('🔧 Firebase Rules Test Tool Loaded');
console.log('📋 Run: testFirebaseRules()');
