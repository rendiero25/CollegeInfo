// Firebase Rules Verification Script
// Paste this in browser console to check if Firebase rules are working

window.verifyFirebaseRules = async function() {
    console.log('🔍 VERIFYING FIREBASE SECURITY RULES');
    console.log('='.repeat(50));
    
    try {
        // Get Firebase modules
        const { auth, db } = await import('./src/firebase/config.js');
        const { collection, query, where, getDocs, addDoc, doc, updateDoc, serverTimestamp } = await import('firebase/firestore');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.error('❌ Please login first');
            return;
        }
        
        console.log('✅ Testing with user:', currentUser.uid);
        
        // Test 1: Read access to parentchildconnection
        console.log('\n🧪 TEST 1: Read access to parentchildconnection');
        try {
            const connectionsRef = collection(db, 'parentchildconnection');
            const testQuery = query(
                connectionsRef,
                where('parentId', '==', currentUser.uid)
            );
            const snapshot = await getDocs(testQuery);
            console.log('✅ READ SUCCESS: Can access parentchildconnection collection');
            console.log('📊 Found', snapshot.size, 'documents');
        } catch (readError) {
            console.error('❌ READ FAILED:', readError.code, readError.message);
            if (readError.code === 'permission-denied') {
                console.log('🚨 FIREBASE RULES NOT DEPLOYED OR INCORRECT!');
            }
        }
        
        // Test 2: Write access to parentchildconnection
        console.log('\n🧪 TEST 2: Write access to parentchildconnection');
        try {
            const testData = {
                parentId: currentUser.uid,
                studentId: 'test-verification-student',
                parentName: 'Test Parent',
                studentName: 'Test Student',
                status: 'pending',
                requestMessage: 'Test connection request for rules verification',
                connectionType: 'parent_student',
                isActive: false,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                isTestDocument: true // Mark as test
            };
            
            const docRef = await addDoc(collection(db, 'parentchildconnection'), testData);
            console.log('✅ WRITE SUCCESS: Can write to parentchildconnection collection');
            console.log('📋 Test document ID:', docRef.id);
            
            // Clean up test document
            try {
                await updateDoc(doc(db, 'parentchildconnection', docRef.id), {
                    deleted: true,
                    deletedAt: serverTimestamp()
                });
                console.log('✅ Test document marked as deleted');
            } catch (cleanupError) {
                console.warn('⚠️ Could not cleanup test document');
            }
            
        } catch (writeError) {
            console.error('❌ WRITE FAILED:', writeError.code, writeError.message);
            if (writeError.code === 'permission-denied') {
                console.log('🚨 FIREBASE RULES NOT DEPLOYED OR INCORRECT!');
                
                console.log('\n📋 REQUIRED FIREBASE RULES:');
                console.log('match /parentchildconnection/{connectionId} {');
                console.log('  allow read, write: if request.auth != null &&');
                console.log('    (resource.data.parentId == request.auth.uid ||');
                console.log('     resource.data.studentId == request.auth.uid);');
                console.log('  allow create: if request.auth != null &&');
                console.log('    (request.data.parentId == request.auth.uid ||');
                console.log('     request.data.studentId == request.auth.uid);');
                console.log('}');
            }
        }
        
        // Test 3: Check existing data in collection
        console.log('\n🧪 TEST 3: Check existing data in parentchildconnection');
        try {
            const allConnectionsQuery = query(
                collection(db, 'parentchildconnection'),
                where('parentId', '==', currentUser.uid)
            );
            const allSnapshot = await getDocs(allConnectionsQuery);
            
            console.log('📊 Total connections for current user:', allSnapshot.size);
            
            if (allSnapshot.size > 0) {
                console.log('🔗 Existing connections:');
                allSnapshot.forEach((doc, index) => {
                    const data = doc.data();
                    console.log(`  Connection ${index + 1}:`, {
                        id: doc.id,
                        studentId: data.studentId,
                        studentName: data.studentName,
                        status: data.status,
                        createdAt: data.createdAt?.toDate?.() || data.createdAt
                    });
                });
            } else {
                console.log('ℹ️ No existing connections found for current user');
            }
            
        } catch (queryError) {
            console.error('❌ QUERY FAILED:', queryError);
        }
        
        console.log('\n' + '='.repeat(50));
        console.log('🎯 VERIFICATION COMPLETE');
        
    } catch (error) {
        console.error('❌ VERIFICATION ERROR:', error);
    }
};

// Auto-run verification
console.log('🔥 FIREBASE RULES VERIFICATION SCRIPT LOADED!');
console.log('📋 Run: verifyFirebaseRules()');
