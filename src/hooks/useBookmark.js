import { useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    bookmarkUniversity,
    removeUniversityBookmark,
    bookmarkScholarship,
    removeScholarshipBookmark,
    bookmarkMajor,
    removeMajorBookmark,
    isUniversityBookmarked,
    isScholarshipBookmarked,
    isMajorBookmarked,
    getUniversityBookmarks,
    getScholarshipBookmarks,
    getMajorBookmarks,
    getTotalBookmarkCount
} from '../services/BookmarkService';

/**
 * Custom hook for bookmark functionality
 * @returns {Object} Bookmark functions and state
 */
export const useBookmark = () => {
    const { currentUser } = useAuth();
    const [loading, setLoading] = useState(false);

    /**
     * Toggle university bookmark
     * @param {Object} universityData - University data
     * @returns {Promise<boolean>} New bookmark status
     */
    const toggleUniversityBookmark = useCallback(async (universityData) => {
        if (!currentUser || !universityData) {
            console.warn('Cannot bookmark: user not authenticated or invalid data');
            return false;
        }

        setLoading(true);
        try {
            const isCurrentlyBookmarked = await isUniversityBookmarked(currentUser.uid, universityData.id);
            
            if (isCurrentlyBookmarked) {
                const success = await removeUniversityBookmark(currentUser.uid, universityData.id);
                return !success; // Return false if successfully removed
            } else {
                const success = await bookmarkUniversity(currentUser.uid, universityData);
                return success; // Return true if successfully added
            }
        } catch (error) {
            console.error('Error toggling university bookmark:', error);
            return false;
        } finally {
            setLoading(false);
        }
    }, [currentUser]);

    /**
     * Toggle scholarship bookmark
     * @param {Object} scholarshipData - Scholarship data
     * @returns {Promise<boolean>} New bookmark status
     */
    const toggleScholarshipBookmark = useCallback(async (scholarshipData) => {
        if (!currentUser || !scholarshipData) {
            console.warn('Cannot bookmark: user not authenticated or invalid data');
            return false;
        }

        setLoading(true);
        try {
            const isCurrentlyBookmarked = await isScholarshipBookmarked(currentUser.uid, scholarshipData.id);
            
            if (isCurrentlyBookmarked) {
                const success = await removeScholarshipBookmark(currentUser.uid, scholarshipData.id);
                return !success; // Return false if successfully removed
            } else {
                const success = await bookmarkScholarship(currentUser.uid, scholarshipData);
                return success; // Return true if successfully added
            }
        } catch (error) {
            console.error('Error toggling scholarship bookmark:', error);
            return false;
        } finally {
            setLoading(false);
        }
    }, [currentUser]);

    /**
     * Check if university is bookmarked
     * @param {string} universityId - University ID
     * @returns {Promise<boolean>} Bookmark status
     */
    const checkUniversityBookmark = useCallback(async (universityId) => {
        if (!currentUser || !universityId) {
            return false;
        }

        try {
            return await isUniversityBookmarked(currentUser.uid, universityId);
        } catch (error) {
            console.error('Error checking university bookmark:', error);
            return false;
        }
    }, [currentUser]);

    /**
     * Check if scholarship is bookmarked
     * @param {string} scholarshipId - Scholarship ID
     * @returns {Promise<boolean>} Bookmark status
     */
    const checkScholarshipBookmark = useCallback(async (scholarshipId) => {
        if (!currentUser || !scholarshipId) {
            return false;
        }

        try {
            return await isScholarshipBookmarked(currentUser.uid, scholarshipId);
        } catch (error) {
            console.error('Error checking scholarship bookmark:', error);
            return false;
        }
    }, [currentUser]);


    /**
     * Toggle major bookmark
     * @param {Object} majorData - Major data
     * @returns {Promise<boolean>} New bookmark status
     */
    const toggleMajorBookmark = useCallback(async (majorData) => {
        if (!currentUser || !majorData) {
            console.warn('Cannot bookmark: user not authenticated or invalid data');
            return false;
        }

        setLoading(true);
        try {
            // Create unique ID for major bookmark
            const majorId = `${majorData.universityId || majorData.university?.id}-${majorData.majorName}`;
            const isCurrentlyBookmarked = await isMajorBookmarked(currentUser.uid, majorId);
            
            if (isCurrentlyBookmarked) {
                const success = await removeMajorBookmark(currentUser.uid, majorId);
                return !success; // Return false if successfully removed
            } else {
                const success = await bookmarkMajor(currentUser.uid, majorData);
                return success; // Return true if successfully added
            }
        } catch (error) {
            console.error('Error toggling major bookmark:', error);
            return false;
        } finally {
            setLoading(false);
        }
    }, [currentUser]);

    /**
     * Check if major is bookmarked
     * @param {string} universityId - University ID
     * @param {string} majorName - Major name
     * @returns {Promise<boolean>} Bookmark status
     */
    const checkMajorBookmark = useCallback(async (universityId, majorName) => {
        if (!currentUser || !universityId || !majorName) {
            return false;
        }

        try {
            const majorId = `${universityId}-${majorName}`;
            return await isMajorBookmarked(currentUser.uid, majorId);
        } catch (error) {
            console.error('Error checking major bookmark:', error);
            return false;
        }
    }, [currentUser]);

    /**
     * Get total bookmark count
     * @returns {Promise<number>} Total count
     */
    const getBookmarkCount = useCallback(async () => {
        if (!currentUser) {
            return 0;
        }

        try {
            return await getTotalBookmarkCount(currentUser.uid);
        } catch (error) {
            console.error('Error getting bookmark count:', error);
            return 0;
        }
    }, [currentUser]);

    /**
     * Get all bookmarks for the user
     * @returns {Promise<Object>} Object containing universities, scholarships, and majors arrays
     */
    const getAllBookmarks = useCallback(async () => {
        if (!currentUser) {
            return { universities: [], scholarships: [], majors: [] };
        }

        try {
            const [universities, scholarships, majors] = await Promise.all([
                getUniversityBookmarks(currentUser.uid),
                getScholarshipBookmarks(currentUser.uid),
                getMajorBookmarks(currentUser.uid)
            ]);

            return { universities, scholarships, majors };
        } catch (error) {
            console.error('Error getting all bookmarks:', error);
            return { universities: [], scholarships: [], majors: [] };
        }
    }, [currentUser]);

    return {
        loading,
        toggleUniversityBookmark,
        toggleScholarshipBookmark,
        toggleMajorBookmark,
        checkUniversityBookmark,
        checkScholarshipBookmark,
        checkMajorBookmark,
        getAllBookmarks,
        getBookmarkCount
    };
};
