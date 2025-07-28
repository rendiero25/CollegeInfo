// Test Parent Connection Requests - Paste this in browser console
// This will check if data exists in parentchildconnection collection

window.testParentRequests = async function() {
    console.log('🔍 TESTING PARENT CONNECTION REQUESTS');
    console.log('='.repeat(50));
    
    try {
        // Import Firebase modules
        const { auth, db } = await import('./src/firebase/config.js');
        const { collection, query, where, getDocs, orderBy } = await import('firebase/firestore');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.error('❌ Please login first');
            return;
        }
        
        console.log('👤 Testing with user:', currentUser.uid);
        console.log('📧 Email:', currentUser.email);
        
        // Test 1: Check all documents in parentchildconnection collection
        console.log('\n🧪 TEST 1: Check ALL documents in parentchildconnection');
        try {
            const allDocsQuery = collection(db, 'parentchildconnection');
            const allSnapshot = await getDocs(allDocsQuery);
            
            console.log('📊 Total documents in collection:', allSnapshot.size);
            
            if (allSnapshot.size > 0) {
                console.log('📋 All documents:');
                allSnapshot.forEach((doc, index) => {
                    const data = doc.data();
                    console.log(`  ${index + 1}. Document ID: ${doc.id}`);
                    console.log(`     Parent: ${data.parentName} (${data.parentId})`);
                    console.log(`     Student: ${data.studentName} (${data.studentId})`);
                    console.log(`     Status: ${data.status}`);
                    console.log(`     Created: ${data.createdAt?.toDate?.() || data.createdAt}`);
                    console.log('');
                });
            } else {
                console.log('❌ NO DOCUMENTS FOUND in parentchildconnection collection');
                console.log('💡 This means no parent has sent connection requests yet');
            }
            
        } catch (allDocsError) {
            console.error('❌ Error fetching all documents:', allDocsError);
        }
        
        // Test 2: Check requests for current user as STUDENT
        console.log('\n🧪 TEST 2: Check requests for current user as STUDENT');
        try {
            const studentQuery = query(
                collection(db, 'parentchildconnection'),
                where('studentId', '==', currentUser.uid),
                orderBy('createdAt', 'desc')
            );
            
            const studentSnapshot = await getDocs(studentQuery);
            console.log('📊 Requests for current user as student:', studentSnapshot.size);
            
            if (studentSnapshot.size > 0) {
                console.log('📋 Student requests:');
                studentSnapshot.forEach((doc, index) => {
                    const data = doc.data();
                    console.log(`  ${index + 1}. From Parent: ${data.parentName} (${data.parentId})`);
                    console.log(`     Status: ${data.status}`);
                    console.log(`     Message: ${data.requestMessage}`);
                    console.log(`     Created: ${data.createdAt?.toDate?.() || data.createdAt}`);
                    console.log('');
                });
            } else {
                console.log('ℹ️ No requests found for current user as student');
                console.log('💡 This is expected if no parent has sent request to this user');
            }
            
        } catch (studentError) {
            console.error('❌ Error fetching student requests:', studentError);
        }
        
        // Test 3: Check requests for current user as PARENT
        console.log('\n🧪 TEST 3: Check requests for current user as PARENT');
        try {
            const parentQuery = query(
                collection(db, 'parentchildconnection'),
                where('parentId', '==', currentUser.uid),
                orderBy('createdAt', 'desc')
            );
            
            const parentSnapshot = await getDocs(parentQuery);
            console.log('📊 Requests from current user as parent:', parentSnapshot.size);
            
            if (parentSnapshot.size > 0) {
                console.log('📋 Parent requests:');
                parentSnapshot.forEach((doc, index) => {
                    const data = doc.data();
                    console.log(`  ${index + 1}. To Student: ${data.studentName} (${data.studentId})`);
                    console.log(`     Status: ${data.status}`);
                    console.log(`     Message: ${data.requestMessage}`);
                    console.log(`     Created: ${data.createdAt?.toDate?.() || data.createdAt}`);
                    console.log('');
                });
            } else {
                console.log('ℹ️ No requests found from current user as parent');
                console.log('💡 This is expected if current user has not sent any connection requests');
            }
            
        } catch (parentError) {
            console.error('❌ Error fetching parent requests:', parentError);
        }
        
        console.log('\n✅ TEST COMPLETED');
        console.log('💡 To create test data:');
        console.log('1. Login to DashboardParent');
        console.log('2. Select a child from dropdown');
        console.log('3. Click "Send Connection Request"');
        console.log('4. Then login to DashboardStudent to see the request in "From Parents" tab');
        
    } catch (error) {
        console.error('❌ Test failed:', error);
    }
};

// Auto-run the test
console.log('🚀 Running testParentRequests()...');
testParentRequests();
