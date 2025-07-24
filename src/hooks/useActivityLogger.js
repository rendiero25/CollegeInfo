import { useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { logActivity, getBehaviorBasedRecommendations, getUserActivityLogs } from '../services/ActivityLogger';

/**
 * Custom hook for activity logging
 * @returns {Object} Activity logging functions
 */
export const useActivityLogger = () => {
    const { currentUser } = useAuth();

    /**
     * Log user activity
     * @param {Object} activity - Activity data
     */
    const log = useCallback(async (activity) => {
        if (!currentUser) {
            console.warn('Cannot log activity: user not authenticated');
            return;
        }

        await logActivity(currentUser.uid, activity);
        
        // Trigger custom event to notify recommendation system
        const customEvent = new CustomEvent('userActivityLogged', {
            detail: { type: activity.type, targetType: activity.targetType }
        });
        window.dispatchEvent(customEvent);
    }, [currentUser]);

    /**
     * Log search activity
     * @param {string} keyword - Search keyword
     * @param {string} [targetType] - Type of search target
     */
    const logSearch = useCallback(async (keyword, targetType = null) => {
        await log({
            type: 'search',
            keyword,
            targetType
        });
    }, [log]);

    /**
     * Log profile view activity
     * @param {string} targetId - ID of the viewed profile
     * @param {string} targetType - Type of profile: "university" | "scholarship"
     */
    const logProfileView = useCallback(async (targetId, targetType) => {
        await log({
            type: 'view_profile',
            targetId,
            targetType
        });
    }, [log]);

    /**
     * Log filter activity
     * @param {string} filterType - Type of filter (e.g., "country", "major")
     * @param {string} filterValue - Value of the filter
     * @param {string} [targetType] - Type of content being filtered
     */
    const logFilter = useCallback(async (filterType, filterValue, targetType = null) => {
        await log({
            type: 'filter',
            keyword: `${filterType}:${filterValue}`,
            targetType,
            additionalData: {
                filterType,
                filterValue
            }
        });
    }, [log]);

    /**
     * Get user's activity logs
     * @param {number} [limit=100] - Number of logs to retrieve
     * @param {string} [type] - Filter by activity type
     * @returns {Promise<Array>} Array of activity logs
     */
    const getActivityLogs = useCallback(async (limit = 100, type = null) => {
        if (!currentUser) {
            return [];
        }

        return await getUserActivityLogs(currentUser.uid, limit, type);
    }, [currentUser]);

    /**
     * Get behavior-based recommendations
     * @param {string} type - Type of recommendations: "university" | "scholarship"
     * @returns {Promise<Object>} Recommendations object
     */
    const getBehaviorRecommendations = useCallback(async (type) => {
        if (!currentUser) {
            return { university: null, scholarship: null };
        }

        return await getBehaviorBasedRecommendations(currentUser.uid, type);
    }, [currentUser]);

    /**
     * Log page view activity
     * @param {string} pageId - ID of the page viewed
     * @param {string} [targetType] - Type of content on the page
     */
    const logPageView = useCallback(async (pageId, targetType = null) => {
        await log({
            type: 'page_view',
            targetId: pageId,
            targetType
        });
    }, [log]);

    /**
     * Log major exploration activity
     * @param {string} majorName - Name of the major viewed
     * @param {number} [universityCount] - Number of universities offering this major
     */
    const logMajorView = useCallback(async (majorName, universityCount = null) => {
        await log({
            type: 'view_major',
            majorName,
            targetType: 'major',
            additionalData: {
                universityCount,
                action: 'explore_major'
            }
        });
    }, [log]);

    return {
        log,
        logSearch,
        logProfileView,
        logFilter,
        logPageView,
        logMajorView,
        getActivityLogs,
        getBehaviorRecommendations
    };
};
