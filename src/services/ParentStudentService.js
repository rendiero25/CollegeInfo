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
        // Get student name from user document
        let studentName = '';
        try {
            const studentDoc = await getDoc(doc(db, 'users', studentId));
            if (studentDoc.exists()) {
                const studentData = studentDoc.data();
                studentName = studentData.name || studentData.fullName || studentData.email || 'Student';
            }
        } catch (error) {
            console.warn('Could not fetch student name:', error);
            studentName = 'Student';
        }

        // 1. Create connection record in parent_student_connections collection
        const connectionData = {
            parentId: parentId,
            parentName: parentName,
            studentId: studentId,
            studentName: studentName,
            status: 'pending',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        };

        await addDoc(collection(db, 'parent_student_connections'), connectionData);
        console.log('✅ Connection record created in parent_student_connections collection');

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
        
        // Method 1: Check parent_student_connections collection
        const connectionsRef = collection(db, 'parent_student_connections');
        const connectionsQuery = query(
            connectionsRef,
            where('parentId', '==', parentId),
            where('status', 'in', ['approved', 'accepted', 'active'])
        );
        
        const connectionsSnapshot = await getDocs(connectionsQuery);
        const connectedStudentIds = [];
        
        connectionsSnapshot.forEach((doc) => {
            const data = doc.data();
            if (data.studentId) {
                connectedStudentIds.push(data.studentId);
            }
        });
        
        console.log('📋 Connected student IDs from connections:', connectedStudentIds);
        
        // Method 2: Also check students with connectedParents array (fallback)
        const usersRef = collection(db, 'users');
        const studentsQuery = query(usersRef, where('role', '==', 'student'));
        const studentsSnapshot = await getDocs(studentsQuery);
        
        const children = [];
        
        studentsSnapshot.forEach((doc) => {
            const data = doc.data();
            const studentId = doc.id;
            
            // Check Method 1: parent_student_connections
            const isConnectedViaCollection = connectedStudentIds.includes(studentId);
            
            // Check Method 2: connectedParents array in student document
            const connectedParents = data.connectedParents || [];
            const parentConnection = connectedParents.find(
                parent => parent.parentId === parentId && parent.status === 'active'
            );
            
            // Student is connected if found via either method
            if (isConnectedViaCollection || parentConnection) {
                console.log('✅ Found connected child:', {
                    id: studentId,
                    name: data.name,
                    email: data.email,
                    method: isConnectedViaCollection ? 'collection' : 'array'
                });
                
                children.push({
                    id: studentId,
                    uid: studentId, // Ensure both id and uid are available
                    name: data.name || data.fullName,
                    fullName: data.fullName || data.name,
                    email: data.email,
                    university: data.university,
                    major: data.major,
                    role: data.role,
                    ...data,
                    connectionInfo: parentConnection || { status: 'active' }
                });
            }
        });

        console.log(`🎯 Total connected children found: ${children.length}`);
        console.log('🎯 Children data being returned:', children);
        return children;
    } catch (error) {
        console.error('❌ Error fetching connected children:', error);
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
