import { 
    collection, 
    query, 
    where, 
    getDocs, 
    doc, 
    getDoc,
    updateDoc,
    addDoc,
    serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { sendParentConnectionRequest } from './NotificationService';

/**
 * Parent-Student Connection Service
 */

/**
 * Get all students in the system (for parent to choose from)
 * @returns {Array} List of students
 */
export const getAllStudents = async () => {
    try {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('role', '==', 'student'));
        const querySnapshot = await getDocs(q);
        
        const students = [];
        querySnapshot.forEach((doc) => {
            students.push({
                id: doc.id,
                ...doc.data()
            });
        });

        return students;
    } catch (error) {
        console.error('❌ Error fetching students:', error);
        return [];
    }
};

/**
 * Send connection request from parent to student
 * @param {string} parentId - Parent's user ID
 * @param {string} studentId - Student's user ID  
 * @param {string} parentName - Parent's name
 */
export const sendConnectionRequest = async (parentId, studentId, parentName) => {
    try {
        // Get student and parent details
        let studentName = '';
        let studentEmail = '';
        let parentEmail = '';
        
        try {
            const studentDoc = await getDoc(doc(db, 'users', studentId));
            if (studentDoc.exists()) {
                const studentData = studentDoc.data();
                studentName = studentData.name || studentData.fullName || studentData.email || 'Student';
                studentEmail = studentData.email || '';
            }
        } catch (error) {
            console.warn('Could not fetch student data:', error);
            studentName = 'Student';
        }

        try {
            const parentDoc = await getDoc(doc(db, 'users', parentId));
            if (parentDoc.exists()) {
                const parentData = parentDoc.data();
                parentEmail = parentData.email || '';
            }
        } catch (error) {
            console.warn('Could not fetch parent data:', error);
        }

        // 1. Create connection record in parentchildconnection collection
        const connectionData = {
            parentId: parentId,
            parentName: parentName,
            parentEmail: parentEmail,
            studentId: studentId,
            studentName: studentName,
            studentEmail: studentEmail,
            status: 'pending',  // pending/accept/reject
            requestMessage: `${parentName} wants to connect as your parent to help track your educational progress.`,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            // Additional fields for better tracking
            connectionType: 'parent_student',
            isActive: false  // Will be true when accepted
        };

        const docRef = await addDoc(collection(db, 'parentchildconnection'), connectionData);
        console.log('✅ Connection record created in parentchildconnection collection with ID:', docRef.id);

        // 2. Send notification to student
        await sendParentConnectionRequest(parentId, studentId, parentName);
        
        console.log('✅ Connection request sent successfully');
        return true;
    } catch (error) {
        console.error('❌ Error sending connection request:', error);
        throw error;
    }
};

/**
 * Get connected children for a parent
 * @param {string} parentId - Parent's user ID
 * @returns {Array} List of connected children
 */
export const getConnectedChildren = async (parentId) => {
    try {
        console.log('🔍 Fetching connected children for parent:', parentId);
        
        // Method 1: Check parentchildconnection collection (primary method)
        const connectionsRef = collection(db, 'parentchildconnection');
        const connectionsQuery = query(
            connectionsRef,
            where('parentId', '==', parentId),
            where('status', '==', 'accept'),
            where('isActive', '==', true)
        );
        
        const connectionsSnapshot = await getDocs(connectionsQuery);
        const children = [];
        
        for (const docSnapshot of connectionsSnapshot.docs) {
            const connectionData = docSnapshot.data();
            
            try {
                // Get full student details from users collection
                const studentDoc = await getDoc(doc(db, 'users', connectionData.studentId));
                
                if (studentDoc.exists()) {
                    const studentData = studentDoc.data();
                    
                    children.push({
                        id: connectionData.studentId,
                        uid: connectionData.studentId,
                        name: studentData.name || studentData.fullName || connectionData.studentName,
                        fullName: studentData.fullName || studentData.name || connectionData.studentName,
                        email: studentData.email || connectionData.studentEmail,
                        university: studentData.university,
                        major: studentData.major,
                        role: studentData.role,
                        ...studentData,
                        connectionInfo: {
                            connectionId: docSnapshot.id,
                            status: connectionData.status,
                            connectedAt: connectionData.createdAt,
                            responseDate: connectionData.responseDate,
                            isActive: connectionData.isActive
                        }
                    });
                    
                    console.log('✅ Found connected child via parentchildconnection:', {
                        id: connectionData.studentId,
                        name: studentData.name || connectionData.studentName,
                        email: studentData.email
                    });
                }
            } catch (error) {
                console.error('Error fetching student details:', error);
                // Add basic connection info even if student details fail
                children.push({
                    id: connectionData.studentId,
                    uid: connectionData.studentId,
                    name: connectionData.studentName || 'Unknown Student',
                    email: connectionData.studentEmail || '',
                    connectionInfo: {
                        connectionId: docSnapshot.id,
                        status: connectionData.status,
                        connectedAt: connectionData.createdAt,
                        responseDate: connectionData.responseDate,
                        isActive: connectionData.isActive
                    }
                });
            }
        }

        console.log(`🎯 Total connected children found: ${children.length}`);
        console.log('🎯 Children data being returned:', children);
        return children;
    } catch (error) {
        console.error('❌ Error fetching connected children:', error);
        return [];
    }
};

/**
 * Update connection status (accept/reject)
 * @param {string} connectionId - Connection document ID
 * @param {string} status - New status (accept/reject)
 * @param {string} studentId - Student's user ID (for verification)
 */
export const updateConnectionStatus = async (connectionId, status, studentId) => {
    try {
        console.log('🔄 Updating connection status:', { connectionId, status, studentId });
        
        // Get connection document to verify it belongs to this student
        const connectionRef = doc(db, 'parentchildconnection', connectionId);
        const connectionDoc = await getDoc(connectionRef);
        
        if (!connectionDoc.exists()) {
            throw new Error('Connection not found');
        }
        
        const connectionData = connectionDoc.data();
        
        // Verify that this connection belongs to the student making the update
        if (connectionData.studentId !== studentId) {
            throw new Error('Unauthorized: Connection does not belong to this student');
        }
        
        // Update connection status
        const updateData = {
            status: status, // 'accept' or 'reject'
            isActive: status === 'accept',
            updatedAt: serverTimestamp(),
            responseDate: serverTimestamp()
        };
        
        await updateDoc(connectionRef, updateData);
        console.log('✅ Connection status updated successfully');
        
        return true;
    } catch (error) {
        console.error('❌ Error updating connection status:', error);
        throw error;
    }
};

/**
 * Get parent connection requests for a student
 * @param {string} studentId - Student's user ID
 * @returns {Array} List of parent connection requests
 */
export const getParentRequests = async (studentId) => {
    try {
        console.log('🔍 Fetching parent requests for student:', studentId);
        
        const connectionsRef = collection(db, 'parentchildconnection');
        const requestsQuery = query(
            connectionsRef,
            where('studentId', '==', studentId)
        );
        
        const requestsSnapshot = await getDocs(requestsQuery);
        const requests = [];
        
        for (const docSnapshot of requestsSnapshot.docs) {
            const requestData = docSnapshot.data();
            
            try {
                // Get full parent details from users collection
                const parentDoc = await getDoc(doc(db, 'users', requestData.parentId));
                
                if (parentDoc.exists()) {
                    const parentData = parentDoc.data();
                    
                    requests.push({
                        connectionId: docSnapshot.id,
                        parentId: requestData.parentId,
                        parentName: parentData.name || parentData.fullName || requestData.parentName,
                        parentEmail: parentData.email || requestData.parentEmail,
                        parentPhone: parentData.phone || '',
                        parentProfile: {
                            name: parentData.name || parentData.fullName,
                            email: parentData.email,
                            phone: parentData.phone,
                            address: parentData.address,
                            city: parentData.city,
                            country: parentData.country,
                            profilePicture: parentData.profilePicture
                        },
                        status: requestData.status,
                        requestMessage: requestData.requestMessage,
                        createdAt: requestData.createdAt,
                        updatedAt: requestData.updatedAt,
                        responseDate: requestData.responseDate,
                        isActive: requestData.isActive || false,
                        ...requestData
                    });
                } else {
                    // Fallback if parent document doesn't exist
                    requests.push({
                        connectionId: docSnapshot.id,
                        parentId: requestData.parentId,
                        parentName: requestData.parentName || 'Unknown Parent',
                        parentEmail: requestData.parentEmail || '',
                        parentPhone: '',
                        parentProfile: {
                            name: requestData.parentName || 'Unknown Parent',
                            email: requestData.parentEmail || ''
                        },
                        status: requestData.status,
                        requestMessage: requestData.requestMessage,
                        createdAt: requestData.createdAt,
                        updatedAt: requestData.updatedAt,
                        responseDate: requestData.responseDate,
                        isActive: requestData.isActive || false,
                        ...requestData
                    });
                }
            } catch (error) {
                console.error('Error fetching parent details for request:', error);
                // Add basic request data even if parent details fail
                requests.push({
                    connectionId: docSnapshot.id,
                    parentId: requestData.parentId,
                    parentName: requestData.parentName || 'Unknown Parent',
                    parentEmail: requestData.parentEmail || '',
                    status: requestData.status,
                    requestMessage: requestData.requestMessage,
                    createdAt: requestData.createdAt,
                    updatedAt: requestData.updatedAt,
                    ...requestData
                });
            }
        }
        
        console.log(`📋 Found ${requests.length} parent requests`);
        return requests;
    } catch (error) {
        console.error('❌ Error fetching parent requests:', error);
        return [];
    }
};

/**
 * Get connected parents for a student
 * @param {string} studentId - Student's user ID
 * @returns {Array} List of connected parents
 */
export const getConnectedParents = async (studentId) => {
    try {
        const studentDocRef = doc(db, 'users', studentId);
        const studentDoc = await getDoc(studentDocRef);
        
        if (!studentDoc.exists()) {
            return [];
        }

        const studentData = studentDoc.data();
        const connectedParents = studentData.connectedParents || [];
        
        // Fetch parent details
        const parentsWithDetails = [];
        for (const parentConnection of connectedParents) {
            if (parentConnection.status === 'active') {
                const parentDocRef = doc(db, 'users', parentConnection.parentId);
                const parentDoc = await getDoc(parentDocRef);
                
                if (parentDoc.exists()) {
                    parentsWithDetails.push({
                        id: parentConnection.parentId,
                        ...parentDoc.data(),
                        connectionInfo: parentConnection
                    });
                }
            }
        }

        return parentsWithDetails;
    } catch (error) {
        console.error('❌ Error fetching connected parents:', error);
        return [];
    }
};

/**
 * Check if parent-student connection exists
 * @param {string} parentId - Parent's user ID
 * @param {string} studentId - Student's user ID
 * @returns {boolean} Whether connection exists
 */
export const checkConnection = async (parentId, studentId) => {
    try {
        const studentDocRef = doc(db, 'users', studentId);
        const studentDoc = await getDoc(studentDocRef);
        
        if (!studentDoc.exists()) {
            return false;
        }

        const studentData = studentDoc.data();
        const connectedParents = studentData.connectedParents || [];
        
        return connectedParents.some(
            parent => parent.parentId === parentId && parent.status === 'active'
        );
    } catch (error) {
        console.error('❌ Error checking connection:', error);
        return false;
    }
};

/**
 * Remove parent-student connection
 * @param {string} parentId - Parent's user ID
 * @param {string} studentId - Student's user ID
 */
export const removeConnection = async (parentId, studentId) => {
    try {
        const studentDocRef = doc(db, 'users', studentId);
        const studentDoc = await getDoc(studentDocRef);
        
        if (!studentDoc.exists()) {
            throw new Error('Student not found');
        }

        const studentData = studentDoc.data();
        const connectedParents = studentData.connectedParents || [];
        
        // Find and remove the connection
        const updatedParents = connectedParents.filter(
            parent => !(parent.parentId === parentId)
        );

        await updateDoc(studentDocRef, {
            connectedParents: updatedParents,
            updatedAt: new Date()
        });
        
        console.log('✅ Connection removed successfully');
        return true;
    } catch (error) {
        console.error('❌ Error removing connection:', error);
        throw error;
    }
};
