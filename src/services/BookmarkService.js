import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

/**
 * Bookmark Service for managing university and scholarship bookmarks
 */

/**
 * Add university bookmark
 * @param {string} userId - User ID
 * @param {Object} universityData - University data to bookmark
 * @returns {Promise<boolean>} Success status
 */
export const bookmarkUniversity = async (userId, universityData) => {
    try {
        if (!userId || !universityData || !universityData.id) {
            console.error('Invalid parameters for university bookmark');
            return false;
        }

        const bookmarkRef = doc(db, 'users', userId, 'bookmark', 'bmUniv');
        
        // Get existing bookmarks
        const existingBookmarks = await getUniversityBookmarks(userId);
        
        // Check if university already bookmarked
        const isAlreadyBookmarked = existingBookmarks.some(bookmark => bookmark.id === universityData.id);
        
        if (isAlreadyBookmarked) {
            console.log('University already bookmarked');
            return false;
        }

        // Create bookmark data
        const bookmarkData = {
            id: universityData.id,
            name: universityData.name,
            country: universityData.country,
            ranking: universityData.ranking,
            image: universityData.image || '',
            majors: universityData.majors || [],
            programs: universityData.programs || [],
            tuitionFee: universityData.tuitionFee || '',
            description: universityData.description || '',
            bookmarkedAt: new Date(),
            type: 'university'
        };

        // Add to existing bookmarks
        const updatedBookmarks = [...existingBookmarks, bookmarkData];
        
        await setDoc(bookmarkRef, {
            universities: updatedBookmarks,
            updatedAt: new Date()
        });

        console.log('University bookmarked successfully');
        return true;
    } catch (error) {
        console.error('Error bookmarking university:', error);
        return false;
    }
};

/**
 * Remove university bookmark
 * @param {string} userId - User ID
 * @param {string} universityId - University ID to remove
 * @returns {Promise<boolean>} Success status
 */
export const removeUniversityBookmark = async (userId, universityId) => {
    try {
        if (!userId || !universityId) {
            console.error('Invalid parameters for removing university bookmark');
            return false;
        }

        const bookmarkRef = doc(db, 'users', userId, 'bookmark', 'bmUniv');
        
        // Get existing bookmarks
        const existingBookmarks = await getUniversityBookmarks(userId);
        
        // Remove the university from bookmarks
        const updatedBookmarks = existingBookmarks.filter(bookmark => bookmark.id !== universityId);
        
        await setDoc(bookmarkRef, {
            universities: updatedBookmarks,
            updatedAt: new Date()
        });

        console.log('University bookmark removed successfully');
        return true;
    } catch (error) {
        console.error('Error removing university bookmark:', error);
        return false;
    }
};

/**
 * Add scholarship bookmark
 * @param {string} userId - User ID
 * @param {Object} scholarshipData - Scholarship data to bookmark
 * @returns {Promise<boolean>} Success status
 */
export const bookmarkScholarship = async (userId, scholarshipData) => {
    try {
        if (!userId || !scholarshipData || !scholarshipData.id) {
            console.error('Invalid parameters for scholarship bookmark');
            return false;
        }

        const bookmarkRef = doc(db, 'users', userId, 'bookmark', 'bmScho');
        
        // Get existing bookmarks
        const existingBookmarks = await getScholarshipBookmarks(userId);
        
        // Check if scholarship already bookmarked
        const isAlreadyBookmarked = existingBookmarks.some(bookmark => bookmark.id === scholarshipData.id);
        
        if (isAlreadyBookmarked) {
            console.log('Scholarship already bookmarked');
            return false;
        }

        // Create bookmark data
        const bookmarkData = {
            id: scholarshipData.id,
            name: scholarshipData.name,
            country: scholarshipData.country,
            scholarshipType: scholarshipData.type || '',
            amount: scholarshipData.amount || '',
            image: scholarshipData.image || '',
            coverage: scholarshipData.coverage || [],
            eligibility: scholarshipData.eligibility || [],
            deadline: scholarshipData.deadline || '',
            description: scholarshipData.description || '',
            bookmarkedAt: new Date(),
            type: 'scholarship'
        };

        // Add to existing bookmarks
        const updatedBookmarks = [...existingBookmarks, bookmarkData];
        
        await setDoc(bookmarkRef, {
            scholarships: updatedBookmarks,
            updatedAt: new Date()
        });

        console.log('Scholarship bookmarked successfully');
        return true;
    } catch (error) {
        console.error('Error bookmarking scholarship:', error);
        return false;
    }
};

/**
 * Remove scholarship bookmark
 * @param {string} userId - User ID
 * @param {string} scholarshipId - Scholarship ID to remove
 * @returns {Promise<boolean>} Success status
 */
export const removeScholarshipBookmark = async (userId, scholarshipId) => {
    try {
        if (!userId || !scholarshipId) {
            console.error('Invalid parameters for removing scholarship bookmark');
            return false;
        }

        const bookmarkRef = doc(db, 'users', userId, 'bookmark', 'bmScho');
        
        // Get existing bookmarks
        const existingBookmarks = await getScholarshipBookmarks(userId);
        
        // Remove the scholarship from bookmarks
        const updatedBookmarks = existingBookmarks.filter(bookmark => bookmark.id !== scholarshipId);
        
        await setDoc(bookmarkRef, {
            scholarships: updatedBookmarks,
            updatedAt: new Date()
        });

        console.log('Scholarship bookmark removed successfully');
        return true;
    } catch (error) {
        console.error('Error removing scholarship bookmark:', error);
        return false;
    }
};

/**
 * Get all university bookmarks for a user
 * @param {string} userId - User ID
 * @returns {Promise<Array>} Array of bookmarked universities
 */
export const getUniversityBookmarks = async (userId) => {
    try {
        if (!userId) {
            console.log('🔖 No userId provided for getUniversityBookmarks');
            return [];
        }

        // Check if user is authenticated
        const { auth } = await import('../firebase/config');
        const currentUser = auth.currentUser;
        
        if (!currentUser) {
            console.warn('🔖 User not authenticated, cannot fetch bookmarks');
            return [];
        }
        
        if (currentUser.uid !== userId) {
            console.warn('🔖 User ID mismatch, security violation prevented');
            return [];
        }

        console.log('🔖 Fetching university bookmarks for authenticated user:', userId);
        const bookmarkRef = doc(db, 'users', userId, 'bookmark', 'bmUniv');
        console.log('🔖 Bookmark reference path:', `users/${userId}/bookmark/bmUniv`);
        
        const bookmarkDoc = await getDoc(bookmarkRef);
        console.log('🔖 Bookmark document exists:', bookmarkDoc.exists());
        
        if (bookmarkDoc.exists()) {
            const data = bookmarkDoc.data();
            console.log('🔖 Bookmark document data:', data);
            console.log('🔖 Universities array length:', data.universities?.length || 0);
            return data.universities || [];
        }
        
        console.log('🔖 No bookmark document found, returning empty array');
        return [];
    } catch (error) {
        console.error('❌ Error getting university bookmarks:', error);
        
        // Handle specific Firebase errors with better guidance
        if (error.code === 'permission-denied') {
            console.error('� PERMISSION DENIED - Bookmark access blocked');
            console.error('🔧 SOLUTION: Update Firebase Security Rules to allow subcollection access');
            console.error('📋 Required rule: match /users/{userId} { match /{subcollection=**} { allow read, write: if request.auth.uid == userId; } }');
            console.error('🌐 Go to: Firebase Console > Firestore > Rules and update the rules');
        } else if (error.code === 'unavailable') {
            console.warn('🌐 Firebase service unavailable. Cannot fetch bookmarks at this time.');
        } else if (error.code === 'failed-precondition') {
            console.warn('� Firebase client is offline. Cannot fetch bookmarks.');
        } else {
            console.error('❓ Unknown error fetching bookmarks:', error.code, error.message);
        }
        
        return [];
    }
};

/**
 * Get all scholarship bookmarks for a user
 * @param {string} userId - User ID
 * @returns {Promise<Array>} Array of bookmarked scholarships
 */
export const getScholarshipBookmarks = async (userId) => {
    try {
        if (!userId) {
            console.log('🔖 No userId provided for getScholarshipBookmarks');
            return [];
        }

        // Check if user is authenticated
        const { auth } = await import('../firebase/config');
        const currentUser = auth.currentUser;
        
        if (!currentUser) {
            console.warn('🔖 User not authenticated, cannot fetch scholarship bookmarks');
            return [];
        }
        
        if (currentUser.uid !== userId) {
            console.warn('🔖 User ID mismatch, security violation prevented');
            return [];
        }

        console.log('🔖 Fetching scholarship bookmarks for authenticated user:', userId);
        const bookmarkRef = doc(db, 'users', userId, 'bookmark', 'bmScho');
        console.log('🔖 Bookmark reference path:', `users/${userId}/bookmark/bmScho`);
        
        const bookmarkDoc = await getDoc(bookmarkRef);
        console.log('🔖 Bookmark document exists:', bookmarkDoc.exists());
        
        if (bookmarkDoc.exists()) {
            const data = bookmarkDoc.data();
            console.log('🔖 Bookmark document data:', data);
            console.log('🔖 Scholarships array length:', data.scholarships?.length || 0);
            return data.scholarships || [];
        }
        
        console.log('🔖 No scholarship bookmark document found, returning empty array');
        return [];
    } catch (error) {
        console.error('❌ Error getting scholarship bookmarks:', error);
        
        // Handle specific Firebase errors with better guidance
        if (error.code === 'permission-denied') {
            console.error('🔐 PERMISSION DENIED - Scholarship bookmark access blocked');
            console.error('🔧 SOLUTION: Update Firebase Security Rules to allow subcollection access');
            console.error('📋 Required rule: match /users/{userId} { match /{subcollection=**} { allow read, write: if request.auth.uid == userId; } }');
            console.error('🌐 Go to: Firebase Console > Firestore > Rules and update the rules');
        } else if (error.code === 'unavailable') {
            console.warn('🌐 Firebase service unavailable. Cannot fetch scholarship bookmarks at this time.');
        } else if (error.code === 'failed-precondition') {
            console.warn('📱 Firebase client is offline. Cannot fetch scholarship bookmarks.');
        } else {
            console.error('❓ Unknown error fetching scholarship bookmarks:', error.code, error.message);
        }
        
        return [];
    }
};

/**
 * Check if university is bookmarked
 * @param {string} userId - User ID
 * @param {string} universityId - University ID
 * @returns {Promise<boolean>} Is bookmarked status
 */
export const isUniversityBookmarked = async (userId, universityId) => {
    try {
        if (!userId || !universityId) {
            return false;
        }

        const bookmarks = await getUniversityBookmarks(userId);
        return bookmarks.some(bookmark => bookmark.id === universityId);
    } catch (error) {
        console.error('Error checking university bookmark status:', error);
        return false;
    }
};

/**
 * Check if scholarship is bookmarked
 * @param {string} userId - User ID
 * @param {string} scholarshipId - Scholarship ID
 * @returns {Promise<boolean>} Is bookmarked status
 */
export const isScholarshipBookmarked = async (userId, scholarshipId) => {
    try {
        if (!userId || !scholarshipId) {
            return false;
        }

        const bookmarks = await getScholarshipBookmarks(userId);
        return bookmarks.some(bookmark => bookmark.id === scholarshipId);
    } catch (error) {
        console.error('Error checking scholarship bookmark status:', error);
        return false;
    }
};

/**
 * Add major bookmark
 * @param {string} userId - User ID
 * @param {Object} majorData - Major data to bookmark
 * @returns {Promise<boolean>} Success status
 */
export const bookmarkMajor = async (userId, majorData) => {
    try {
        if (!userId || !majorData) {
            console.error('Invalid parameters for major bookmark');
            return false;
        }

        const bookmarkRef = doc(db, 'users', userId, 'bookmark', 'bmMajor');
        
        // Get existing bookmarks
        const existingBookmarks = await getMajorBookmarks(userId);
        
        // Create unique ID for major bookmark (combination of university and major name)
        const majorId = `${majorData.universityId || majorData.university?.id}-${majorData.majorName}`;
        
        // Check if major already bookmarked
        const isAlreadyBookmarked = existingBookmarks.some(bookmark => bookmark.id === majorId);
        
        if (isAlreadyBookmarked) {
            console.log('Major already bookmarked');
            return false;
        }

        // Create bookmark data
        const bookmarkData = {
            id: majorId,
            majorName: majorData.majorName,
            majorCategory: majorData.majorCategory || 'Other',
            majorRanking: majorData.majorRanking || 'N/A',
            majorDescription: majorData.majorDescription || '',
            majorPrograms: majorData.majorPrograms || [],
            majorRequirements: majorData.majorRequirements || [],
            majorTuitionFee: majorData.majorTuitionFee || '',
            majorUrl: majorData.majorUrl || '',
            universityId: majorData.universityId || majorData.university?.id,
            universityName: majorData.universityName || majorData.university?.name,
            country: majorData.country || majorData.university?.country,
            bookmarkedAt: new Date(),
            type: 'major'
        };

        // Add to existing bookmarks
        const updatedBookmarks = [...existingBookmarks, bookmarkData];
        
        await setDoc(bookmarkRef, {
            majors: updatedBookmarks,
            updatedAt: new Date()
        });

        console.log('Major bookmarked successfully');
        return true;
    } catch (error) {
        console.error('Error bookmarking major:', error);
        return false;
    }
};

/**
 * Remove major bookmark
 * @param {string} userId - User ID
 * @param {string} majorId - Major ID to remove
 * @returns {Promise<boolean>} Success status
 */
export const removeMajorBookmark = async (userId, majorId) => {
    try {
        if (!userId || !majorId) {
            console.error('Invalid parameters for removing major bookmark');
            return false;
        }

        const bookmarkRef = doc(db, 'users', userId, 'bookmark', 'bmMajor');
        
        // Get existing bookmarks
        const existingBookmarks = await getMajorBookmarks(userId);
        
        // Remove the major from bookmarks
        const updatedBookmarks = existingBookmarks.filter(bookmark => bookmark.id !== majorId);
        
        await setDoc(bookmarkRef, {
            majors: updatedBookmarks,
            updatedAt: new Date()
        });

        console.log('Major bookmark removed successfully');
        return true;
    } catch (error) {
        console.error('Error removing major bookmark:', error);
        return false;
    }
};

/**
 * Get all major bookmarks for a user
 * @param {string} userId - User ID
 * @returns {Promise<Array>} Array of bookmarked majors
 */
export const getMajorBookmarks = async (userId) => {
    try {
        if (!userId) {
            console.log('🔖 No userId provided for getMajorBookmarks');
            return [];
        }

        // Check if user is authenticated
        const { auth } = await import('../firebase/config');
        const currentUser = auth.currentUser;
        
        if (!currentUser) {
            console.warn('🔖 User not authenticated, cannot fetch major bookmarks');
            return [];
        }
        
        if (currentUser.uid !== userId) {
            console.warn('🔖 User ID mismatch, security violation prevented');
            return [];
        }

        console.log('🔖 Fetching major bookmarks for authenticated user:', userId);
        const bookmarkRef = doc(db, 'users', userId, 'bookmark', 'bmMajor');
        console.log('🔖 Bookmark reference path:', `users/${userId}/bookmark/bmMajor`);
        
        const bookmarkDoc = await getDoc(bookmarkRef);
        console.log('🔖 Bookmark document exists:', bookmarkDoc.exists());
        
        if (bookmarkDoc.exists()) {
            const data = bookmarkDoc.data();
            console.log('🔖 Bookmark document data:', data);
            console.log('🔖 Majors array length:', data.majors?.length || 0);
            return data.majors || [];
        }
        
        console.log('🔖 No major bookmark document found, returning empty array');
        return [];
    } catch (error) {
        console.error('❌ Error getting major bookmarks:', error);
        
        // Handle specific Firebase errors with better guidance
        if (error.code === 'permission-denied') {
            console.error('🔐 PERMISSION DENIED - Major bookmark access blocked');
            console.error('🔧 SOLUTION: Update Firebase Security Rules to allow subcollection access');
            console.error('📋 Required rule: match /users/{userId} { match /{subcollection=**} { allow read, write: if request.auth.uid == userId; } }');
            console.error('🌐 Go to: Firebase Console > Firestore > Rules and update the rules');
        } else if (error.code === 'unavailable') {
            console.warn('🌐 Firebase service unavailable. Cannot fetch major bookmarks at this time.');
        } else if (error.code === 'failed-precondition') {
            console.warn('📱 Firebase client is offline. Cannot fetch major bookmarks.');
        } else {
            console.error('❓ Unknown error fetching major bookmarks:', error.code, error.message);
        }
        
        return [];
    }
};

/**
 * Check if major is bookmarked
 * @param {string} userId - User ID
 * @param {string} majorId - Major ID
 * @returns {Promise<boolean>} Is bookmarked status
 */
export const isMajorBookmarked = async (userId, majorId) => {
    try {
        if (!userId || !majorId) {
            return false;
        }

        const bookmarks = await getMajorBookmarks(userId);
        return bookmarks.some(bookmark => bookmark.id === majorId);
    } catch (error) {
        console.error('Error checking major bookmark status:', error);
        return false;
    }
};

/**
 * Get total bookmark count for user
 * @param {string} userId - User ID
 * @returns {Promise<number>} Total bookmark count
 */
export const getTotalBookmarkCount = async (userId) => {
    try {
        if (!userId) {
            return 0;
        }

        const [universityBookmarks, scholarshipBookmarks, majorBookmarks] = await Promise.all([
            getUniversityBookmarks(userId),
            getScholarshipBookmarks(userId),
            getMajorBookmarks(userId)
        ]);

        return universityBookmarks.length + scholarshipBookmarks.length + majorBookmarks.length;
    } catch (error) {
        console.error('Error getting total bookmark count:', error);
        return 0;
    }
};
