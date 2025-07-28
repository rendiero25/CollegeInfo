// Debug script to check connected children data structure
// Run this in browser console after logging in as parent

window.debugConnectedChildren = async function() {
    console.log('🔍 DEBUG: Connected Children Data Structure Investigation');
    console.log('='.repeat(60));
    
    try {
        // Import Firebase modules
        const { auth } = await import('./src/firebase/config.js');
        const { doc, getDoc, collection, query, where, getDocs } = await import('firebase/firestore');
        const { db } = await import('./src/firebase/config.js');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.log('❌ No user logged in');
            return;
        }
        
        console.log('👤 Current User:', currentUser.uid, currentUser.email);
        
        // 1. Check parent user document for embedded connectedChildren array
        console.log('\n📋 1. Checking EMBEDDED connectedChildren in parent document...');
        const parentDocRef = doc(db, 'users', currentUser.uid);
        const parentDoc = await getDoc(parentDocRef);
        
        if (parentDoc.exists()) {
            const parentData = parentDoc.data();
            console.log('✅ Parent document exists');
            console.log('📊 Parent role:', parentData.role);
            console.log('📊 Parent name:', parentData.name);
            
            const connectedChildren = parentData.connectedChildren || [];
            console.log('📊 Embedded connectedChildren array length:', connectedChildren.length);
            
            if (connectedChildren.length > 0) {
                console.log('🔗 Embedded connectedChildren data:');
                connectedChildren.forEach((child, index) => {
                    console.log(`  Child ${index + 1}:`, {
                        childId: child.childId,
                        childName: child.childName,
                        status: child.status,
                        connectedAt: child.connectedAt?.toDate(),
                        createdAt: child.createdAt?.toDate()
                    });
                });
            } else {
                console.log('❌ No embedded connectedChildren found in parent document');
            }
        } else {
            console.log('❌ Parent document does not exist');
        }
        
        // 2. Check parent_student_connections collection
        console.log('\n📋 2. Checking parent_student_connections COLLECTION...');
        const connectionsRef = collection(db, 'parent_student_connections');
        const parentQuery = query(
            connectionsRef,
            where('parentId', '==', currentUser.uid)
        );
        
        const connectionsSnapshot = await getDocs(parentQuery);
        console.log('📊 Collection connections found:', connectionsSnapshot.size);
        
        if (connectionsSnapshot.size > 0) {
            console.log('🔗 Collection connections data:');
            connectionsSnapshot.forEach((doc, index) => {
                const data = doc.data();
                console.log(`  Connection ${index + 1}:`, {
                    id: doc.id,
                    parentId: data.parentId,
                    studentId: data.studentId,
                    parentName: data.parentName,
                    studentName: data.studentName,
                    status: data.status,
                    createdAt: data.createdAt?.toDate(),
                    updatedAt: data.updatedAt?.toDate()
                });
            });
        } else {
            console.log('❌ No connections found in parent_student_connections collection');
        }
        
        // 3. Test ParentStudentConnectionService.getConnectedChildren()
        console.log('\n📋 3. Testing ParentStudentConnectionService.getConnectedChildren()...');
        const { getConnectedChildren } = await import('./src/services/ParentStudentConnectionService.js');
        
        const connectedChildrenResult = await getConnectedChildren(currentUser.uid);
        console.log('📊 Service result length:', connectedChildrenResult.length);
        console.log('📊 Service result data:', connectedChildrenResult);
        
        // 4. Summary and Recommendations
        console.log('\n📋 4. SUMMARY & RECOMMENDATIONS');
        console.log('='.repeat(40));
        
        const embeddedCount = parentDoc.exists() ? (parentDoc.data().connectedChildren || []).length : 0;
        const collectionCount = connectionsSnapshot.size;
        const serviceCount = connectedChildrenResult.length;
        
        console.log(`📊 Embedded array count: ${embeddedCount}`);
        console.log(`📊 Collection count: ${collectionCount}`);
        console.log(`📊 Service result count: ${serviceCount}`);
        
        if (collectionCount > 0 && embeddedCount === 0) {
            console.log('🚨 ISSUE IDENTIFIED: Data exists in collection but NOT in embedded array');
            console.log('💡 SOLUTION: Need to sync collection data to embedded arrays');
            console.log('💡 OR: Update service to read from collection instead of embedded arrays');
        } else if (embeddedCount > 0 && collectionCount === 0) {
            console.log('🚨 ISSUE IDENTIFIED: Data exists in embedded array but NOT in collection');
            console.log('💡 SOLUTION: Need to sync embedded data to collection');
        } else if (embeddedCount === 0 && collectionCount === 0) {
            console.log('ℹ️ INFO: No connections found in either location - this is normal if no connections exist');
        } else {
            console.log('✅ Data exists in both locations - this is ideal');
        }
        
    } catch (error) {
        console.error('❌ Error in debug script:', error);
    }
};

// Instructions
console.log('🔧 Debug script loaded successfully!');
console.log('🔧 To run: debugConnectedChildren()');
console.log('🔧 Make sure you are logged in as a parent user first!');
