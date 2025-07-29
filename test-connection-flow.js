// Comprehensive test untuk connection request
// Jalankan ini di browser console setelah login sebagai parent

window.testConnectionFlow = async function() {
    console.log('🧪 COMPREHENSIVE CONNECTION REQUEST TEST');
    console.log('='.repeat(60));
    
    try {
        // Import Firebase modules
        const { auth, db } = await import('./src/firebase/config.js');
        const { collection, query, where, getDocs, orderBy } = await import('firebase/firestore');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.error('❌ Please login as parent first');
            return;
        }
        
        console.log('👤 Testing with parent:', currentUser.uid, currentUser.email);
        
        // Step 1: Check current connections BEFORE test
        console.log('\n🔍 STEP 1: Check existing connections in parentchildconnection');
        const beforeQuery = query(
            collection(db, 'parentchildconnection'),
            where('parentId', '==', currentUser.uid),
            orderBy('createdAt', 'desc')
        );
        
        const beforeSnapshot = await getDocs(beforeQuery);
        console.log('📊 Connections BEFORE test:', beforeSnapshot.size);
        
        beforeSnapshot.forEach((doc, index) => {
            const data = doc.data();
            console.log(`🔗 Connection ${index + 1}:`, {
                id: doc.id,
                studentId: data.studentId,
                studentName: data.studentName,
                status: data.status,
                createdAt: data.createdAt?.toDate()
            });
        });
        
        // Step 2: Simulate clicking "Send Request" button
        console.log('\n🔘 STEP 2: Simulate Send Request Button Click');
        console.log('⚠️ MANUAL TEST REQUIRED:');
        console.log('1. Select a child from dropdown in the UI');
        console.log('2. Click "Send Request" button');
        console.log('3. Come back and run: testConnectionFlow.checkAfter()');
        
        // Create a method to check results after manual test
        window.testConnectionFlow.checkAfter = async function() {
            console.log('\n🔍 STEP 3: Check connections AFTER manual test');
            
            const afterQuery = query(
                collection(db, 'parentchildconnection'),
                where('parentId', '==', currentUser.uid),
                orderBy('createdAt', 'desc')
            );
            
            const afterSnapshot = await getDocs(afterQuery);
            console.log('📊 Connections AFTER test:', afterSnapshot.size);
            
            if (afterSnapshot.size > beforeSnapshot.size) {
                console.log('✅ SUCCESS: New connection was created!');
                
                // Show the new connection
                const newConnections = afterSnapshot.docs.slice(0, afterSnapshot.size - beforeSnapshot.size);
                newConnections.forEach((doc, index) => {
                    const data = doc.data();
                    console.log(`🆕 NEW Connection ${index + 1}:`, {
                        id: doc.id,
                        parentId: data.parentId,
                        parentName: data.parentName,
                        studentId: data.studentId,
                        studentName: data.studentName,
                        status: data.status,
                        requestMessage: data.requestMessage,
                        connectionType: data.connectionType,
                        isActive: data.isActive,
                        createdAt: data.createdAt?.toDate(),
                        parentProfile: data.parentProfile ? 'Present' : 'Missing'
                    });
                });
                
                console.log('🎉 CONNECTION REQUEST IS WORKING CORRECTLY!');
                console.log('✅ Data is being saved to parentchildconnection collection');
                
            } else {
                console.log('❌ FAILED: No new connection was created');
                console.log('💡 Possible issues:');
                console.log('- Firebase rules not deployed');
                console.log('- sendConnectionRequest function not being called');
                console.log('- Error in the connection process');
                console.log('- Child not selected properly');
            }
        };
        
        // Step 4: Show how to manually test
        console.log('\n📋 MANUAL TESTING STEPS:');
        console.log('1. ✅ Login as parent (DONE)');
        console.log('2. 🔄 Go to Parent Dashboard');
        console.log('3. 📋 Select a student from "Select Child to View" dropdown');
        console.log('4. 🔘 Click "Send Request" button');
        console.log('5. 🧪 Run: testConnectionFlow.checkAfter()');
        
    } catch (error) {
        console.error('❌ TEST SETUP ERROR:', error);
        console.log('Make sure you are on the application page and logged in');
    }
};

// Instructions
console.log('🔧 CONNECTION FLOW TEST LOADED');
console.log('📋 Run: testConnectionFlow()');
console.log('📋 After manual test, run: testConnectionFlow.checkAfter()');
