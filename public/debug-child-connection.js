// Debug script untuk Parent-Child Connection Issues
// Jalankan di browser console untuk debug masalah connection

console.log('🔍 Debug Child Connection Script Loaded');

// Import Firebase functions for browser console
async function importFirebase() {
    if (typeof window.firebaseAuth === 'undefined') {
        const { getAuth } = await import('https://www.gstatic.com/firebasejs/9.0.0/firebase-auth.js');
        const { getFirestore, collection, getDocs, query, where, addDoc, serverTimestamp, writeBatch, updateDoc } = await import('https://www.gstatic.com/firebasejs/9.0.0/firebase-firestore.js');
        
        // Get Firebase app instance from React app
        const app = window.firebaseApp || await import('../src/firebase/config.js').then(m => m.app);
        
        window.firebaseAuth = getAuth(app);
        window.firebaseDb = getFirestore(app);
        window.firestoreQuery = query;
        window.firestoreWhere = where;
        window.getDocs = getDocs;
        window.collection = collection;
        window.addDoc = addDoc;
        window.serverTimestamp = serverTimestamp;
        window.writeBatch = writeBatch;
        window.updateDoc = updateDoc;
    }
}

// Function to check current parent connections
async function checkParentConnections() {
    console.log('📋 Checking parent connections...');
    
    try {
        await importFirebase();
        
        // Get current user
        const currentUser = window.firebaseAuth.currentUser;
        
        if (!currentUser) {
            console.log('❌ No user logged in');
            return;
        }
        
        console.log('✅ Current user:', currentUser.uid, currentUser.email);
        
        // Check parent_student_connections collection
        const connectionsRef = window.collection(window.firebaseDb, 'parent_student_connections');
        
        // Get all connections for current parent
        const parentQuery = window.firestoreQuery(
            connectionsRef,
            window.firestoreWhere('parentId', '==', currentUser.uid)
        );
        const parentConnections = await window.getDocs(parentQuery);
            
        console.log('📊 Parent connections found:', parentConnections.docs.length);
        
        parentConnections.docs.forEach((doc, index) => {
            const data = doc.data();
            console.log(`🔗 Connection ${index + 1}:`, {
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
        
        // Also check for connections where this user is the student
        const studentConnections = await connectionsRef
            .where('studentId', '==', currentUser.uid)
            .get();
            
        console.log('📊 Student connections found:', studentConnections.docs.length);
        
        studentConnections.docs.forEach((doc, index) => {
            const data = doc.data();
            console.log(`🔗 Student Connection ${index + 1}:`, {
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
        
    } catch (error) {
        console.error('❌ Error checking connections:', error);
    }
}

// Function to check all users and their roles
async function checkAllUsers() {
    console.log('👥 Checking all users...');
    
    try {
        const db = firebase.firestore();
        const usersRef = db.collection('users');
        
        // Get all users
        const allUsers = await usersRef.get();
        
        console.log('📊 Total users found:', allUsers.docs.length);
        
        const students = [];
        const parents = [];
        
        allUsers.docs.forEach(doc => {
            const data = doc.data();
            const user = {
                id: doc.id,
                name: data.name,
                email: data.email,
                role: data.role
            };
            
            if (data.role === 'student') {
                students.push(user);
            } else if (data.role === 'parent') {
                parents.push(user);
            }
        });
        
        console.log('👨‍🎓 Students:', students.length);
        students.forEach((student, index) => {
            console.log(`Student ${index + 1}:`, student);
        });
        
        console.log('👨‍👩‍👧‍👦 Parents:', parents.length);
        parents.forEach((parent, index) => {
            console.log(`Parent ${index + 1}:`, parent);
        });
        
    } catch (error) {
        console.error('❌ Error checking users:', error);
    }
}

// Function to create test connection (approved status)
async function createTestConnection() {
    console.log('🧪 Creating test connection...');
    
    try {
        const auth = firebase.auth();
        const currentUser = auth.currentUser;
        
        if (!currentUser) {
            console.log('❌ No user logged in');
            return;
        }
        
        const db = firebase.firestore();
        
        // Get a random student to connect with
        const studentsSnapshot = await db.collection('users')
            .where('role', '==', 'student')
            .limit(1)
            .get();
            
        if (studentsSnapshot.empty) {
            console.log('❌ No students found');
            return;
        }
        
        const studentDoc = studentsSnapshot.docs[0];
        const studentData = studentDoc.data();
        
        // Create approved connection
        const connectionData = {
            parentId: currentUser.uid,
            parentName: currentUser.displayName || currentUser.email,
            studentId: studentDoc.id,
            studentName: studentData.name || studentData.email,
            status: 'approved', // Set as approved for testing
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        
        const connectionRef = await db.collection('parent_student_connections').add(connectionData);
        
        console.log('✅ Test connection created:', connectionRef.id);
        console.log('📊 Connection data:', connectionData);
        
    } catch (error) {
        console.error('❌ Error creating test connection:', error);
    }
}

// Function to update connection status to approved
async function approveAllConnections() {
    console.log('✅ Approving all pending connections...');
    
    try {
        const auth = firebase.auth();
        const currentUser = auth.currentUser;
        
        if (!currentUser) {
            console.log('❌ No user logged in');
            return;
        }
        
        const db = firebase.firestore();
        const connectionsRef = db.collection('parent_student_connections');
        
        // Get all pending connections for current user (as parent or student)
        const pendingConnections = await connectionsRef
            .where('status', '==', 'pending')
            .get();
            
        console.log('📊 Pending connections found:', pendingConnections.docs.length);
        
        const batch = db.batch();
        let updateCount = 0;
        
        pendingConnections.docs.forEach(doc => {
            const data = doc.data();
            
            // Only approve connections where current user is involved
            if (data.parentId === currentUser.uid || data.studentId === currentUser.uid) {
                batch.update(doc.ref, {
                    status: 'approved',
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                });
                updateCount++;
                
                console.log('✅ Approving connection:', {
                    id: doc.id,
                    parentName: data.parentName,
                    studentName: data.studentName
                });
            }
        });
        
        if (updateCount > 0) {
            await batch.commit();
            console.log(`✅ ${updateCount} connections approved!`);
        } else {
            console.log('ℹ️ No connections to approve');
        }
        
    } catch (error) {
        console.error('❌ Error approving connections:', error);
    }
}

// Function to check if loop is happening
function checkForLoops() {
    console.log('🔄 Monitoring for loops...');
    
    let callCount = 0;
    const originalLog = console.log;
    
    console.log = function(...args) {
        if (args[0] && args[0].includes('ChildSelector')) {
            callCount++;
            if (callCount > 20) {
                console.error('🚨 LOOP DETECTED! Too many ChildSelector calls');
                console.log = originalLog; // Restore original console.log
                return;
            }
        }
        originalLog.apply(console, args);
    };
    
    setTimeout(() => {
        console.log = originalLog; // Restore after 10 seconds
        console.log(`📊 ChildSelector calls in last 10 seconds: ${callCount}`);
        if (callCount > 10) {
            console.warn('⚠️ High number of ChildSelector calls detected');
        }
    }, 10000);
}

// Export functions to window
window.checkParentConnections = checkParentConnections;
window.checkAllUsers = checkAllUsers;
window.createTestConnection = createTestConnection;
window.approveAllConnections = approveAllConnections;
window.checkForLoops = checkForLoops;

console.log('📋 Debug functions available:');
console.log('- checkParentConnections() - Check current user\'s connections');
console.log('- checkAllUsers() - List all users by role');
console.log('- createTestConnection() - Create approved test connection');
console.log('- approveAllConnections() - Approve all pending connections');
console.log('- checkForLoops() - Monitor for infinite loops');
console.log('');
console.log('💡 To fix child not showing: try approveAllConnections()');
console.log('💡 To check loops: try checkForLoops()');
