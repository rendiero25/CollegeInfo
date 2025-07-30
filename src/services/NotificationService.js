import { 
    collection, 
    addDoc, 
    getDocs, 
    doc, 
    updateDoc,
    deleteDoc, 
    query, 
    where, 
    orderBy, 
    limit,
    serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase/config';

/**
 * Notification Service for handling user notifications
 */

/**
 * Create a new notification
 * @param {string} userId - Target user ID
 * @param {string} type - Notification type (parent_request, parent_approved, parent_rejected, share_university, share_scholarship)
 * @param {string} title - Notification title
 * @param {string} message - Notification message
 * @param {Object} data - Additional data (parentId, universityId, scholarshipId, etc.)
 */
export const createNotification = async (userId, type, title, message, data = {}) => {
    try {
        console.log('📝 Creating notification...', {
            userId,
            type,
            title,
            message: message ? message.substring(0, 50) + '...' : 'undefined',
            dataKeys: data ? Object.keys(data) : []
        });

        // Validate required parameters
        if (!userId) {
            throw new Error('Missing userId for notification');
        }
        if (!type) {
            throw new Error('Missing type for notification');
        }
        if (!title) {
            throw new Error('Missing title for notification');
        }
        if (!message) {
            throw new Error('Missing message for notification');
        }

        // Clean the data object to remove any undefined values
        const cleanData = {};
        if (data && typeof data === 'object') {
            Object.keys(data).forEach(key => {
                if (data[key] !== undefined && data[key] !== null) {
                    cleanData[key] = data[key];
                }
            });
        }

        const notificationData = {
            userId: String(userId),
            type: String(type),
            title: String(title),
            message: String(message),
            data: cleanData,
            read: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        };

        console.log('💾 Saving notification to Firestore...', {
            userId: notificationData.userId,
            type: notificationData.type,
            dataKeys: Object.keys(cleanData)
        });
        
        const notificationsRef = collection(db, 'notifications');
        const docRef = await addDoc(notificationsRef, notificationData);
        
        console.log('✅ Notification created with ID:', docRef.id);
        return docRef.id;
    } catch (error) {
        console.error('❌ Error creating notification:', error);
        console.error('❌ Notification creation details:', {
            userId,
            type,
            title,
            message: message?.substring(0, 100),
            errorMessage: error.message,
            errorCode: error.code
        });
        throw error;
    }
};

/**
 * Get notifications for a user
 * @param {string} userId - User ID
 * @param {number} limitCount - Number of notifications to fetch
 */
export const getUserNotifications = async (userId, limitCount = 20) => {
    try {
        const notificationsRef = collection(db, 'notifications');
        
        // Try complex query first, fallback to simple query if index doesn't exist
        let q;
        try {
            q = query(
                notificationsRef,
                where('userId', '==', userId),
                orderBy('createdAt', 'desc'),
                limit(limitCount)
            );
            const querySnapshot = await getDocs(q);
            const notifications = [];

            querySnapshot.forEach((doc) => {
                notifications.push({
                    id: doc.id,
                    ...doc.data()
                });
            });

            return notifications;
        } catch (error) {
            console.warn('⚠️ Complex query failed, using simple query. Create composite index for better performance.');
            console.warn('Index creation URL: https://console.firebase.google.com/project/college-website-43e3b/firestore/indexes');
            console.warn('Error details:', error.message);
            
            // Fallback to simple query without orderBy
            q = query(
                notificationsRef,
                where('userId', '==', userId),
                limit(limitCount)
            );
            
            const querySnapshot = await getDocs(q);
            const notifications = [];

            querySnapshot.forEach((doc) => {
                notifications.push({
                    id: doc.id,
                    ...doc.data()
                });
            });

            // Sort manually by createdAt (less efficient but works)
            notifications.sort((a, b) => {
                const aTime = a.createdAt?.toDate() || new Date(0);
                const bTime = b.createdAt?.toDate() || new Date(0);
                return bTime - aTime;
            });

            return notifications;
        }
    } catch (error) {
        console.error('❌ Error fetching notifications:', error);
        return [];
    }
};

/**
 * Mark notification as read
 * @param {string} notificationId - Notification ID
 */
export const markNotificationAsRead = async (notificationId) => {
    try {
        const notificationRef = doc(db, 'notifications', notificationId);
        await updateDoc(notificationRef, {
            read: true,
            updatedAt: serverTimestamp()
        });
        
        console.log('✅ Notification marked as read:', notificationId);
    } catch (error) {
        console.error('❌ Error marking notification as read:', error);
        throw error;
    }
};

/**
 * Get unread notification count for a user
 * @param {string} userId - User ID
 */
export const getUnreadNotificationCount = async (userId) => {
    try {
        const notificationsRef = collection(db, 'notifications');
        const q = query(
            notificationsRef,
            where('userId', '==', userId),
            where('read', '==', false)
        );

        const querySnapshot = await getDocs(q);
        return querySnapshot.size;
    } catch (error) {
        console.error('❌ Error getting unread count:', error);
        return 0;
    }
};

/**
 * Parent-Student connection notifications
 */

/**
 * Send parent connection request to student
 * @param {string} parentId - Parent user ID
 * @param {string} studentId - Student user ID
 * @param {string} parentName - Parent name
 */
export const sendParentConnectionRequest = async (parentId, studentId, parentName) => {
    try {
        const title = "Parent Connection Request";
        const message = `${parentName} wants to connect as your parent and share university/scholarship recommendations with you.`;
        
        const data = {
            parentId,
            parentName,
            action: 'parent_request'
        };

        return await createNotification(studentId, 'parent_request', title, message, data);
    } catch (error) {
        console.error('❌ Error sending parent connection request:', error);
        throw error;
    }
};

/**
 * Send university share notification to student
 * @param {string} parentId - Parent user ID
 * @param {string} studentId - Student user ID
 * @param {string} parentName - Parent name
 * @param {Object} university - University data
 */
export const sendUniversityShareNotification = async (parentId, studentId, parentName, university) => {
    try {
        const title = "University Recommendation from Parent";
        const message = `${parentName} shared ${university.name} university with you. Check it out!`;
        
        const data = {
            parentId,
            parentName,
            universityId: university.id,
            universityName: university.name,
            universityCountry: university.country,
            action: 'share_university'
        };

        return await createNotification(studentId, 'share_university', title, message, data);
    } catch (error) {
        console.error('❌ Error sending university share notification:', error);
        throw error;
    }
};

/**
 * Send scholarship share notification to student
 * @param {string} parentId - Parent user ID
 * @param {string} studentId - Student user ID
 * @param {string} parentName - Parent name
 * @param {Object} scholarship - Scholarship data
 */
export const sendScholarshipShareNotification = async (parentId, studentId, parentName, scholarship) => {
    try {
        console.log('📤 Creating scholarship share notification...', {
            parentId,
            studentId,
            parentName,
            scholarshipId: scholarship?.id,
            scholarshipName: scholarship?.name
        });

        // Validate required parameters
        if (!parentId || !studentId || !parentName || !scholarship) {
            const missingParams = [];
            if (!parentId) missingParams.push('parentId');
            if (!studentId) missingParams.push('studentId');
            if (!parentName) missingParams.push('parentName');
            if (!scholarship) missingParams.push('scholarship');
            throw new Error(`Missing required parameters: ${missingParams.join(', ')}`);
        }

        if (!scholarship.id || !scholarship.name) {
            const missingFields = [];
            if (!scholarship.id) missingFields.push('scholarship.id');
            if (!scholarship.name) missingFields.push('scholarship.name');
            throw new Error(`Invalid scholarship data - missing: ${missingFields.join(', ')}`);
        }

        const title = "Scholarship Recommendation from Parent";
        const message = `${parentName} shared ${scholarship.name} scholarship with you. Don't miss this opportunity!`;
        
        // Clean the scholarship data to avoid any undefined values
        const cleanData = {
            parentId: String(parentId),
            parentName: String(parentName),
            scholarshipId: String(scholarship.id),
            scholarshipName: String(scholarship.name),
            scholarshipAmount: scholarship.amount ? String(scholarship.amount) : '',
            action: 'share_scholarship'
        };

        console.log('📝 Notification data prepared:', { title, message, data: cleanData });

        const notificationId = await createNotification(studentId, 'share_scholarship', title, message, cleanData);
        console.log('✅ Scholarship share notification created:', notificationId);
        
        return notificationId;
    } catch (error) {
        console.error('❌ Error sending scholarship share notification:', error);
        console.error('❌ Error details:', {
            message: error.message,
            code: error.code,
            parentId,
            studentId,
            parentName,
            scholarship: scholarship ? { id: scholarship.id, name: scholarship.name } : 'undefined'
        });
        throw error;
    }
};

/**
 * Send parent connection response notification
 * @param {string} studentId - Student user ID  
 * @param {string} parentId - Parent user ID
 * @param {string} studentName - Student name
 * @param {boolean} accepted - Whether the request was accepted
 */
export const sendParentConnectionResponse = async (studentId, parentId, studentName, accepted) => {
    try {
        const title = accepted ? "Connection Request Accepted" : "Connection Request Declined";
        const message = accepted 
            ? `${studentName} accepted your parent connection request. You can now share recommendations!`
            : `${studentName} declined your parent connection request.`;
        
        const data = {
            studentId,
            studentName,
            accepted,
            action: 'parent_response'
        };

        return await createNotification(parentId, 'parent_response', title, message, data);
    } catch (error) {
        console.error('❌ Error sending parent connection response:', error);
        throw error;
    }
};

/**
 * Delete a notification
 * @param {string} notificationId - Notification ID to delete
 */
export const deleteNotification = async (notificationId) => {
    try {
        console.log('🗑️ Deleting notification:', notificationId);
        
        const notificationRef = doc(db, 'notifications', notificationId);
        await deleteDoc(notificationRef);
        
        console.log('✅ Notification deleted successfully:', notificationId);
        return true;
    } catch (error) {
        console.error('❌ Error deleting notification:', error);
        throw error;
    }
};
