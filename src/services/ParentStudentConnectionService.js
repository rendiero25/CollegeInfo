import { 
    doc, 
    getDoc, 
    updateDoc, 
    serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { createNotification } from './NotificationService';

/**
 * Parent-Student Connection Service - Embedded Data Structure
 * Uses connectedParents array in student documents and connectedChildren array in parent documents
 */

/**
 * Send connection request from parent to student
 * @param {string} parentId - Parent's user ID
 * @param {string} studentId - Student's user ID  
 * @param {string} parentName - Parent's name
 */
export const sendConnectionRequest = async (parentId, studentId, parentName) => {
    try {
        // Send notification to student for connection request
        await createNotification(
            studentId,
            'connection_request',
            'Parent Connection Request',
            `${parentName} wants to connect with you to support your educational journey.`,
            {
                parentId: parentId,
                parentName: parentName
            }
        );
        
        console.log('✅ Connection request sent successfully');
        return true;
    } catch (error) {
        console.error('❌ Error sending connection request:', error);
        throw error;
    }
};

/**
 * Accept parent-student connection
 * Updates both parent and student documents with embedded connection data
 * @param {string} parentId - Parent's user ID
 * @param {string} studentId - Student's user ID
 * @param {string} parentName - Parent's name
 * @param {string} studentName - Student's name
 */
export const acceptConnection = async (parentId, studentId, parentName, studentName) => {
    try {
        console.log('🔗 Accepting connection:', { parentId, studentId, parentName, studentName });
        
        // Update student document - add to connectedParents array
        const studentDocRef = doc(db, 'users', studentId);
        const studentDoc = await getDoc(studentDocRef);
        
        if (studentDoc.exists()) {
            const studentData = studentDoc.data();
            const connectedParents = studentData.connectedParents || [];
            
            const currentTimestamp = new Date();
            
            // Check if parent connection already exists
            const existingConnectionIndex = connectedParents.findIndex(
                parent => parent.parentId === parentId
            );
            
            if (existingConnectionIndex >= 0) {
                // Update existing connection
                connectedParents[existingConnectionIndex] = {
                    ...connectedParents[existingConnectionIndex],
                    status: 'active',
                    connectedAt: currentTimestamp,
                    updatedAt: currentTimestamp
                };
            } else {
                // Add new connection
                connectedParents.push({
                    parentId: parentId,
                    parentName: parentName,
                    status: 'active',
                    connectedAt: currentTimestamp,
                    createdAt: currentTimestamp,
                    updatedAt: currentTimestamp
                });
            }
            
            // Update student document
            await updateDoc(studentDocRef, {
                connectedParents: connectedParents,
                updatedAt: serverTimestamp()
            });
            
            console.log('✅ Student document updated with connected parent');
        }
        
        // Update parent document - add to connectedChildren array
        const parentDocRef = doc(db, 'users', parentId);
        const parentDoc = await getDoc(parentDocRef);
        
        if (parentDoc.exists()) {
            const parentData = parentDoc.data();
            const connectedChildren = parentData.connectedChildren || [];
            
            const parentTimestamp = new Date();
            
            // Check if child connection already exists
            const existingChildConnectionIndex = connectedChildren.findIndex(
                child => child.childId === studentId
            );
            
            if (existingChildConnectionIndex >= 0) {
                // Update existing connection
                connectedChildren[existingChildConnectionIndex] = {
                    ...connectedChildren[existingChildConnectionIndex],
                    status: 'active',
                    connectedAt: parentTimestamp,
                    updatedAt: parentTimestamp
                };
            } else {
                // Add new connection
                connectedChildren.push({
                    childId: studentId,
                    childName: studentName,
                    status: 'active',
                    connectedAt: parentTimestamp,
                    createdAt: parentTimestamp,
                    updatedAt: parentTimestamp
                });
            }
            
            // Update parent document
            await updateDoc(parentDocRef, {
                connectedChildren: connectedChildren,
                updatedAt: serverTimestamp()
            });
            
            console.log('✅ Parent document updated with connected child');
        }
        
        console.log('✅ Connection accepted successfully');
        return true;
    } catch (error) {
        console.error('❌ Error accepting connection:', error);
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
        console.log('🔍 Getting connected children for parent:', parentId);
        
        const parentDocRef = doc(db, 'users', parentId);
        const parentDoc = await getDoc(parentDocRef);
        
        if (!parentDoc.exists()) {
            console.log('❌ Parent document not found');
            return [];
        }
        
        const parentData = parentDoc.data();
        const connectedChildren = parentData.connectedChildren || [];
        
        // Filter only active connections and fetch full child details
        const activeChildren = [];
        
        for (const childConnection of connectedChildren) {
            if (childConnection.status === 'active') {
                try {
                    const childDocRef = doc(db, 'users', childConnection.childId);
                    const childDoc = await getDoc(childDocRef);
                    
                    if (childDoc.exists()) {
                        const childData = childDoc.data();
                        activeChildren.push({
                            id: childConnection.childId,
                            uid: childConnection.childId,
                            name: childData.name || childData.fullName || childConnection.childName,
                            fullName: childData.fullName || childData.name || childConnection.childName,
                            email: childData.email,
                            university: childData.university,
                            major: childData.major,
                            role: childData.role,
                            ...childData,
                            connectionInfo: childConnection
                        });
                    }
                } catch (error) {
                    console.error('Error fetching child details:', error);
                    // Add basic connection info even if child details fail
                    activeChildren.push({
                        id: childConnection.childId,
                        uid: childConnection.childId,
                        name: childConnection.childName,
                        connectionInfo: childConnection
                    });
                }
            }
        }
        
        console.log(`✅ Found ${activeChildren.length} connected children`);
        return activeChildren;
    } catch (error) {
        console.error('❌ Error getting connected children:', error);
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
        console.log('🔍 Getting connected parents for student:', studentId);
        
        const studentDocRef = doc(db, 'users', studentId);
        const studentDoc = await getDoc(studentDocRef);
        
        if (!studentDoc.exists()) {
            console.log('❌ Student document not found');
            return [];
        }
        
        const studentData = studentDoc.data();
        const connectedParents = studentData.connectedParents || [];
        
        // Filter only active connections and fetch full parent details
        const activeParents = [];
        
        for (const parentConnection of connectedParents) {
            if (parentConnection.status === 'active') {
                try {
                    const parentDocRef = doc(db, 'users', parentConnection.parentId);
                    const parentDoc = await getDoc(parentDocRef);
                    
                    if (parentDoc.exists()) {
                        const parentData = parentDoc.data();
                        activeParents.push({
                            id: parentConnection.parentId,
                            parentId: parentConnection.parentId,
                            parentName: parentData.name || parentData.fullName || parentConnection.parentName,
                            parentEmail: parentData.email,
                            connectedAt: parentConnection.connectedAt,
                            status: parentConnection.status,
                            ...parentData,
                            connectionInfo: parentConnection
                        });
                    }
                } catch (error) {
                    console.error('Error fetching parent details:', error);
                    // Add basic connection info even if parent details fail
                    activeParents.push({
                        id: parentConnection.parentId,
                        parentId: parentConnection.parentId,
                        parentName: parentConnection.parentName,
                        parentEmail: '',
                        connectedAt: parentConnection.connectedAt,
                        status: parentConnection.status,
                        connectionInfo: parentConnection
                    });
                }
            }
        }
        
        console.log(`✅ Found ${activeParents.length} connected parents`);
        return activeParents;
    } catch (error) {
        console.error('❌ Error getting connected parents:', error);
        return [];
    }
};

/**
 * Remove parent-student connection
 * Updates both parent and student documents to remove embedded connection data
 * @param {string} parentId - Parent's user ID
 * @param {string} studentId - Student's user ID
 */
export const removeConnection = async (parentId, studentId) => {
    try {
        console.log('🔥 Removing connection:', { parentId, studentId });
        
        // Remove from student document
        const studentDocRef = doc(db, 'users', studentId);
        const studentDoc = await getDoc(studentDocRef);
        
        if (studentDoc.exists()) {
            const studentData = studentDoc.data();
            const connectedParents = studentData.connectedParents || [];
            
            // Filter out the parent connection
            const updatedParents = connectedParents.filter(
                parent => parent.parentId !== parentId
            );
            
            await updateDoc(studentDocRef, {
                connectedParents: updatedParents,
                updatedAt: serverTimestamp()
            });
            
            console.log('✅ Removed parent from student document');
        }
        
        // Remove from parent document
        const parentDocRef = doc(db, 'users', parentId);
        const parentDoc = await getDoc(parentDocRef);
        
        if (parentDoc.exists()) {
            const parentData = parentDoc.data();
            const connectedChildren = parentData.connectedChildren || [];
            
            // Filter out the child connection
            const updatedChildren = connectedChildren.filter(
                child => child.childId !== studentId
            );
            
            await updateDoc(parentDocRef, {
                connectedChildren: updatedChildren,
                updatedAt: serverTimestamp()
            });
            
            console.log('✅ Removed child from parent document');
        }
        
        console.log('✅ Connection removed successfully');
        return true;
    } catch (error) {
        console.error('❌ Error removing connection:', error);
        throw error;
    }
};

/**
 * Check if parent-student connection exists
 * @param {string} parentId - Parent's user ID
 * @param {string} studentId - Student's user ID
 * @returns {Object|null} Connection info if exists, null otherwise
 */
export const checkConnection = async (parentId, studentId) => {
    try {
        const studentDocRef = doc(db, 'users', studentId);
        const studentDoc = await getDoc(studentDocRef);
        
        if (!studentDoc.exists()) {
            return null;
        }
        
        const studentData = studentDoc.data();
        const connectedParents = studentData.connectedParents || [];
        
        const connection = connectedParents.find(
            parent => parent.parentId === parentId && parent.status === 'active'
        );
        
        return connection || null;
    } catch (error) {
        console.error('❌ Error checking connection:', error);
        return null;
    }
};
