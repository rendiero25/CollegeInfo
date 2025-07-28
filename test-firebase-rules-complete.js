// 🔥 FIREBASE PERMISSION TEST SCRIPT
// Paste this in browser console to test Firebase rules

window.testFirebaseRulesFixed = async function() {
    console.log('🔥 TESTING FIREBASE RULES - COMPREHENSIVE');
    console.log('='.repeat(50));
    
    try {
        // Import Firebase modules
        const { auth, db } = await import('./src/firebase/config.js');
        const { collection, query, where, getDocs, addDoc, doc, updateDoc, serverTimestamp, deleteDoc } = await import('firebase/firestore');
        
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
            const connectionsRef = collection(db, 'parentchildconnection');
            const readQuery = query(
                connectionsRef,
                where('parentId', '==', currentUser.uid)
            );
            const readSnapshot = await getDocs(readQuery);
            console.log('✅ READ SUCCESS: Found', readSnapshot.size, 'documents');
            
            readSnapshot.forEach((docSnap, index) => {
                const data = docSnap.data();
                console.log(`📄 Document ${index + 1}:`, {
                    id: docSnap.id,
                    parentId: data.parentId,
                    studentId: data.studentId,
                    status: data.status
                });
            });
            
        } catch (readError) {
            console.error('❌ READ FAILED:', readError.code, readError.message);
        }
        
        // Test 2: WRITE access to parentchildconnection  
        console.log('\n🧪 TEST 2: Write access to parentchildconnection');
        try {
            const testData = {
                parentId: currentUser.uid,
                parentName: 'Test Parent',
                parentEmail: currentUser.email,
                parentPhone: '',
                parentProfile: {
                    name: 'Test Parent',
                    email: currentUser.email,
                    phone: '',
                    address: '',
                    dateOfBirth: '',
                    profilePicture: ''
                },
                studentId: 'test-student-12345',
                studentName: 'Test Student',
                studentEmail: 'test@student.com',
                status: 'pending',
                requestMessage: 'Test connection request for rules verification',
                connectionType: 'parent_student',
                isActive: false,
                universitiesSharing: [],
                scholarshipsSharing: [],
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            };
            
            console.log('📝 Test data structure:', Object.keys(testData));
            
            const docRef = await addDoc(collection(db, 'parentchildconnection'), testData);
            console.log('✅ WRITE SUCCESS: Document created with ID:', docRef.id);
            
            // Test 3: UPDATE access
            console.log('\n🧪 TEST 3: Update access');
            await updateDoc(doc(db, 'parentchildconnection', docRef.id), {
                status: 'accept',
                updatedAt: serverTimestamp(),
                testUpdate: true
            });
            console.log('✅ UPDATE SUCCESS: Document updated');
            
            // Test 4: DELETE access (cleanup)
            console.log('\n🧪 TEST 4: Delete access (cleanup)');
            await deleteDoc(doc(db, 'parentchildconnection', docRef.id));
            console.log('✅ DELETE SUCCESS: Test document removed');
            
        } catch (writeError) {
            console.error('❌ WRITE FAILED:', writeError.code, writeError.message);
            
            if (writeError.code === 'permission-denied') {
                console.log('\n🚨 FIREBASE RULES ISSUE DETECTED!');
                console.log('📋 Steps to fix:');
                console.log('1. Copy rules from COMPLETE_FIREBASE_RULES.txt');
                console.log('2. Go to Firebase Console → Firestore → Rules');
                console.log('3. Paste the rules and Publish');
                console.log('4. Wait 2-3 minutes for propagation');
                console.log('5. Run this test again');
            }
        }
        
        console.log('\n🎉 FIREBASE RULES TEST COMPLETED');
        
    } catch (error) {
        console.error('❌ Test setup failed:', error);
        console.log('💡 Make sure you are logged in and Firebase is properly initialized');
    }
};

console.log('🔧 FIREBASE RULES TEST LOADED');
console.log('📞 Run: testFirebaseRulesFixed() to test');
