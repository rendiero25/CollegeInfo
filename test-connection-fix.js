// Test Parent-Child Connection Fix
// Run this in browser console to test the unified connection system

console.log('🧪 Testing Parent-Child Connection Fix');

async function testConnectionFix() {
    try {
        // Import Firebase modules
        const { collection, query, where, getDocs, addDoc, serverTimestamp, doc, updateDoc } = await import('firebase/firestore');
        const { db, auth } = await import('./src/firebase/config.js');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.error('❌ No authenticated user');
            return;
        }
        
        console.log('✅ Testing with user:', currentUser.uid, currentUser.email);
        console.log('=' .repeat(50));
        
        // 1. Test parentchildconnection collection access
        console.log('🧪 1. Testing parentchildconnection collection access...');
        
        const parentchildRef = collection(db, 'parentchildconnection');
        
        // Test as parent
        const parentQuery = query(
            parentchildRef,
            where('parentId', '==', currentUser.uid)
        );
        const parentSnapshot = await getDocs(parentQuery);
        console.log('📊 Parent connections found:', parentSnapshot.size);
        
        // Test as student
        const studentQuery = query(
            parentchildRef,
            where('studentId', '==', currentUser.uid)
        );
        const studentSnapshot = await getDocs(studentQuery);
        console.log('📊 Student connections found:', studentSnapshot.size);
        
        // Show all connection data
        const allConnections = [...parentSnapshot.docs, ...studentSnapshot.docs];
        if (allConnections.length > 0) {
            console.log('🔗 Connection details:');
            allConnections.forEach((docSnapshot, index) => {
                const data = docSnapshot.data();
                console.log(`  Connection ${index + 1}:`, {
                    id: docSnapshot.id,
                    parentId: data.parentId,
                    parentName: data.parentName,
                    studentId: data.studentId,
                    studentName: data.studentName,
                    status: data.status,
                    isActive: data.isActive,
                    createdAt: data.createdAt?.toDate?.() || data.createdAt,
                    updatedAt: data.updatedAt?.toDate?.() || data.updatedAt
                });
            });
        } else {
            console.log('ℹ️ No connections found in parentchildconnection collection');
        }
        
        console.log('=' .repeat(50));
        
        // 2. Test connection creation (if needed)
        const shouldCreateTest = confirm('Do you want to create a test connection? This will create a test parent-child connection record.');
        
        if (shouldCreateTest) {
            const testStudentId = prompt('Enter student ID to connect with (or press Cancel):');
            if (testStudentId) {
                console.log('🔄 Creating test connection...');
                
                const testConnectionData = {
                    parentId: currentUser.uid,
                    parentName: 'Test Parent',
                    parentEmail: currentUser.email,
                    studentId: testStudentId,
                    studentName: 'Test Student',
                    status: 'pending',
                    isActive: false,
                    connectionType: 'parent_student',
                    requestMessage: 'Test connection for debugging purposes',
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp()
                };
                
                const docRef = await addDoc(parentchildRef, testConnectionData);
                console.log('✅ Test connection created with ID:', docRef.id);
            }
        }
        
        console.log('=' .repeat(50));
        
        // 3. Test connection acceptance simulation
        const shouldTestAccept = confirm('Do you want to simulate accepting a connection? This will update the most recent pending connection to accepted.');
        
        if (shouldTestAccept) {
            const pendingQuery = query(
                parentchildRef,
                where('studentId', '==', currentUser.uid),
                where('status', '==', 'pending')
            );
            const pendingSnapshot = await getDocs(pendingQuery);
            
            if (!pendingSnapshot.empty) {
                const connectionToAccept = pendingSnapshot.docs[0];
                console.log('🔄 Accepting connection:', connectionToAccept.id);
                
                const connectionRef = doc(db, 'parentchildconnection', connectionToAccept.id);
                await updateDoc(connectionRef, {
                    status: 'accept',
                    isActive: true,
                    updatedAt: serverTimestamp(),
                    acceptedAt: serverTimestamp()
                });
                
                console.log('✅ Connection accepted successfully');
            } else {
                console.log('ℹ️ No pending connections found to accept');
            }
        }
        
        console.log('=' .repeat(50));
        console.log('🎯 TEST COMPLETED');
        console.log('✅ If you see connection data above, the system is working correctly');
        console.log('❌ If you see permission errors, Firebase rules need to be updated');
        
    } catch (error) {
        console.error('❌ Test failed:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        
        if (error.code === 'permission-denied') {
            console.log('🚨 PERMISSION DENIED');
            console.log('📋 Fix: Update Firebase Security Rules with the content from COMPLETE_FIREBASE_RULES.txt');
        }
    }
}

// Auto run the test
testConnectionFix();
