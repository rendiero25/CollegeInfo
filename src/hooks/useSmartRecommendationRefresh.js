import { useEffect, useRef } from 'react';

/**
 * Smart recommendation refresh hook
 * Triggers refresh based on user activity patterns instead of fixed intervals
 */
export const useSmartRecommendationRefresh = (refreshCallback) => {
    const lastActivityRef = useRef(Date.now());
    const refreshTimeoutRef = useRef(null);

    // Track user activity
    useEffect(() => {
        const handleUserActivity = () => {
            lastActivityRef.current = Date.now();
            
            // Clear existing timeout
            if (refreshTimeoutRef.current) {
                clearTimeout(refreshTimeoutRef.current);
            }
            
            // Set new timeout: refresh 30 seconds after user stops being active
            refreshTimeoutRef.current = setTimeout(() => {
                console.log('🎯 Smart refresh triggered after user activity');
                refreshCallback();
            }, 30 * 1000); // 30 seconds after last activity
        };

        // Listen to various user activities
        const events = [
            'search', 'filter', 'view_profile', 'bookmark', 
            'click', 'scroll', 'keydown'
        ];

        // Add activity listeners
        events.forEach(event => {
            if (event.startsWith('search') || event.startsWith('filter') || event.startsWith('view')) {
                // Custom events from our app
                window.addEventListener(event, handleUserActivity);
            } else {
                // Standard DOM events
                document.addEventListener(event, handleUserActivity, { passive: true });
            }
        });

        return () => {
            // Cleanup
            events.forEach(event => {
                if (event.startsWith('search') || event.startsWith('filter') || event.startsWith('view')) {
                    window.removeEventListener(event, handleUserActivity);
                } else {
                    document.removeEventListener(event, handleUserActivity);
                }
            });
            
            if (refreshTimeoutRef.current) {
                clearTimeout(refreshTimeoutRef.current);
            }
        };
    }, [refreshCallback]);

    // Fallback: refresh every 10 minutes regardless of activity
    useEffect(() => {
        const fallbackInterval = setInterval(() => {
            const timeSinceLastActivity = Date.now() - lastActivityRef.current;
            
            // Only refresh if user has been inactive for more than 5 minutes
            if (timeSinceLastActivity > 5 * 60 * 1000) {
                console.log('📅 Fallback refresh triggered (10 minutes interval)');
                refreshCallback();
            }
        }, 10 * 60 * 1000); // 10 minutes

        return () => clearInterval(fallbackInterval);
    }, [refreshCallback]);
};
