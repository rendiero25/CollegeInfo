import { useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    bookmarkUniversity,
    removeUniversityBookmark,
    bookmarkScholarship,
    removeScholarshipBookmark,
    isUniversityBookmarked,
    isScholarshipBookmarked,
    getUniversityBookmarks,
    getScholarshipBookmarks,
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
     * Get all bookmarks for the user
     * @returns {Promise<Object>} Object containing universities and scholarships arrays
     */
    const getAllBookmarks = useCallback(async () => {
        if (!currentUser) {
            return { universities: [], scholarships: [] };
        }

        try {
            const [universities, scholarships] = await Promise.all([
                getUniversityBookmarks(currentUser.uid),
                getScholarshipBookmarks(currentUser.uid)
            ]);

            return { universities, scholarships };
        } catch (error) {
            console.error('Error getting all bookmarks:', error);
            return { universities: [], scholarships: [] };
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

    return {
        loading,
        toggleUniversityBookmark,
        toggleScholarshipBookmark,
        checkUniversityBookmark,
        checkScholarshipBookmark,
        getAllBookmarks,
        getBookmarkCount
    };
};
