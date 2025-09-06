import React, { useState, useEffect, useCallback } from 'react';
import { useActivityLogger } from '../hooks/useActivityLogger';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
    FaUniversity, 
    FaGraduationCap, 
    FaMapMarkerAlt, 
    FaTag, 
    FaArrowRight,
    FaEye,
    FaHeart,
    FaLightbulb,
    FaBrain
} from 'react-icons/fa';

const BehaviorBasedRecommendations = () => {
    const [recommendations, setRecommendations] = useState({
        university: null,
        scholarship: null
    });
    const [loading, setLoading] = useState(true);
    const [_error, setError] = useState(null);
    const [lastCacheTime, setLastCacheTime] = useState(null);
    const [significantActivityCount, setSignificantActivityCount] = useState(0);
    const { getBehaviorRecommendations, getActivityLogs } = useActivityLogger();
    const { currentUser } = useAuth();
    const navigate = useNavigate();

    // Cache configuration - OPTIMIZED for reduced reads
    const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes cache
    const ACTIVITY_THRESHOLD = 15; // Increase threshold for fewer refreshes
    const MIN_REFRESH_INTERVAL = 10 * 60 * 1000; // Minimum 10 minutes between refreshes

    // Generate cache key based on user and login session
    const getCacheKey = useCallback((type) => {
        const sessionId = sessionStorage.getItem('userSessionId') || Date.now();
        return `behaviorRec_${currentUser?.uid}_${sessionId}_${type}`;
    }, [currentUser?.uid]);

    // Check if cache is valid
    const isCacheValid = useCallback(() => {
        if (!lastCacheTime) return false;
        const timeSinceCache = Date.now() - lastCacheTime;
        return timeSinceCache < CACHE_DURATION;
    }, [lastCacheTime, CACHE_DURATION]);

    // Load recommendations from cache
    const loadFromCache = useCallback(() => {
        try {
            const universityCache = localStorage.getItem(getCacheKey('university'));
            const scholarshipCache = localStorage.getItem(getCacheKey('scholarship'));
            const cacheTime = localStorage.getItem(getCacheKey('timestamp'));

            if (universityCache && scholarshipCache && cacheTime) {
                const parsedUniversity = JSON.parse(universityCache);
                const parsedScholarship = JSON.parse(scholarshipCache);
                const parsedCacheTime = parseInt(cacheTime);

                // Check if cache is still valid
                if (Date.now() - parsedCacheTime < CACHE_DURATION) {
                    console.log('📦 Loading recommendations from cache (valid for', 
                        Math.round((CACHE_DURATION - (Date.now() - parsedCacheTime)) / 60000), 'more minutes)');
                    
                    setRecommendations({
                        university: parsedUniversity,
                        scholarship: parsedScholarship
                    });
                    setLastCacheTime(parsedCacheTime);
                    setLoading(false);
                    return true;
                }
            }
        } catch (error) {
            console.warn('📦 Cache loading failed:', error);
        }
        return false;
    }, [getCacheKey, CACHE_DURATION]);

    // Save recommendations to cache
    const saveToCache = useCallback((universityRec, scholarshipRec) => {
        try {
            const timestamp = Date.now();
            localStorage.setItem(getCacheKey('university'), JSON.stringify(universityRec));
            localStorage.setItem(getCacheKey('scholarship'), JSON.stringify(scholarshipRec));
            localStorage.setItem(getCacheKey('timestamp'), timestamp.toString());
            setLastCacheTime(timestamp);
            
            console.log('💾 Recommendations saved to cache, valid until:', 
                new Date(timestamp + CACHE_DURATION).toLocaleTimeString());
        } catch (error) {
            console.warn('💾 Cache saving failed:', error);
        }
    }, [getCacheKey, CACHE_DURATION]);

    // Clear cache (for logout or session change)
    const clearCache = useCallback(() => {
        try {
            localStorage.removeItem(getCacheKey('university'));
            localStorage.removeItem(getCacheKey('scholarship'));
            localStorage.removeItem(getCacheKey('timestamp'));
            setLastCacheTime(null);
            console.log('🗑️ Recommendation cache cleared');
        } catch (error) {
            console.warn('🗑️ Cache clearing failed:', error);
        }
    }, [getCacheKey]);

    const fetchRecommendations = useCallback(async (forceRefresh = false) => {
        // Skip if cache is valid and no force refresh
        if (!forceRefresh && isCacheValid()) {
            console.log('⏭️ Skipping fetch - cache still valid for', 
                Math.round((CACHE_DURATION - (Date.now() - lastCacheTime)) / 60000), 'more minutes');
            return;
        }

        try {
            setLoading(true);
            setError(null);
            
            console.log('🔍 BehaviorBasedRecommendations: Fetching fresh recommendations...');
            console.log('🔍 Cache status - Last update:', lastCacheTime ? new Date(lastCacheTime).toLocaleTimeString() : 'Never');

            // Get user activity logs (reduced from 50 to 20 for performance)
            const userActivityLogs = await getActivityLogs(20);
            console.log('📋 User activity logs (last 20):', userActivityLogs.length, 'activities');

            // Get both university and scholarship recommendations
            const universityRec = await getBehaviorRecommendations('university');
            const scholarshipRec = await getBehaviorRecommendations('scholarship');
            
            // Extract the actual recommendation data
            const universityData = universityRec?.university || null;
            const scholarshipData = scholarshipRec?.scholarship || null;
            
            console.log('✅ Fresh recommendations fetched');
            console.log('🎓 University:', universityData ? universityData.name : 'None');
            console.log('💰 Scholarship:', scholarshipData ? scholarshipData.name : 'None');

            // Update state
            setRecommendations({
                university: universityData,
                scholarship: scholarshipData
            });

            // Save to cache
            saveToCache(universityData, scholarshipData);
            setSignificantActivityCount(0);
            
        } catch (err) {
            console.error('❌ Error fetching behavior-based recommendations:', err);
            setError('Failed to load personalized recommendations');
        } finally {
            setLoading(false);
        }
    }, [isCacheValid, CACHE_DURATION, lastCacheTime, getActivityLogs, getBehaviorRecommendations, saveToCache]);

    // MAIN OPTIMIZATION: Load on mount, minimal refreshes
    useEffect(() => {
        console.log('🚀 BehaviorBasedRecommendations mounted - OPTIMIZED VERSION');
        
        // Generate session ID for cache if not exists
        if (!sessionStorage.getItem('userSessionId')) {
            sessionStorage.setItem('userSessionId', Date.now().toString());
        }
        
        // Try to load from cache first
        if (!loadFromCache()) {
            console.log('💾 No valid cache found, fetching fresh recommendations');
            fetchRecommendations();
        }
        
        // MUCH MORE CONSERVATIVE activity-based refresh
        let activityDebounceTimer = null;
        const handleActivityRefresh = (event) => {
            const { type } = event.detail || {};
            
            // Only track very significant activities
            if (['view_profile', 'filter'].includes(type)) {
                setSignificantActivityCount(prev => {
                    const newCount = prev + 1;
                    console.log('📊 Significant activity count:', newCount);
                    
                    // Much higher threshold and longer intervals
                    if (newCount >= ACTIVITY_THRESHOLD && 
                        (!lastCacheTime || Date.now() - lastCacheTime > MIN_REFRESH_INTERVAL)) {
                        
                        clearTimeout(activityDebounceTimer);
                        activityDebounceTimer = setTimeout(() => {
                            console.log('🔄 Activity threshold reached after extended period, refreshing');
                            fetchRecommendations(true);
                        }, 5000); // 5 second debounce
                    }
                    
                    return newCount;
                });
            }
        };
        
        window.addEventListener('userActivityLogged', handleActivityRefresh);
        
        // MUCH LESS frequent auto-refresh - only when cache truly expires
        const refreshInterval = setInterval(() => {
            if (!isCacheValid()) {
                console.log('⏰ Cache expired after 30 minutes, auto-refreshing');
                fetchRecommendations();
            }
        }, 15 * 60 * 1000); // Check every 15 minutes

        return () => {
            console.log('🔚 BehaviorBasedRecommendations unmounting');
            window.removeEventListener('userActivityLogged', handleActivityRefresh);
            clearInterval(refreshInterval);
            clearTimeout(activityDebounceTimer);
        };
    }, [loadFromCache, fetchRecommendations, isCacheValid, lastCacheTime]);

    // Clear cache when user changes
    useEffect(() => {
        return () => {
            if (!currentUser) {
                clearCache();
            }
        };
    }, [currentUser, clearCache]);

    const handleUniversityClick = (universityId) => {
        navigate(`/university/${universityId}`);
    };

    const handleScholarshipClick = (scholarshipId) => {
        navigate(`/scholarship/${scholarshipId}`);
    };

    const getPersonalizedMessage = (type, item) => {
        if (!item) return '';
        
        const messages = {
            university: [
                `Based on your interests, ${item.name} could be a perfect match!`,
                `Your activity suggests ${item.name} aligns with your goals.`,
                `Discover why ${item.name} stands out for students like you.`
            ],
            scholarship: [
                `This ${item.name} scholarship matches your profile perfectly!`,
                `Based on your search patterns, consider ${item.name}.`,
                `Your interests align with this ${item.name} opportunity.`
            ]
        };
        
        const typeMessages = messages[type] || messages.university;
        return typeMessages[Math.floor(Math.random() * typeMessages.length)];
    };

    if (loading) {
        return (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex items-center space-x-3 mb-4">
                    <FaBrain className="text-purple-600 w-6 h-6" />
                    <h3 className="text-lg font-semibold text-gray-900">Personalized for You</h3>
                </div>
                <div className="animate-pulse space-y-4">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-32 bg-gray-200 rounded"></div>
                </div>
            </div>
        );
    }

    if (!recommendations.university && !recommendations.scholarship) {
        return (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex items-center space-x-3 mb-4">
                    <FaBrain className="text-purple-600 w-6 h-6" />
                    <h3 className="text-lg font-semibold text-gray-900">Personalized for You</h3>
                </div>
                <div className="text-center py-8">
                    <FaLightbulb className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">
                        Browse universities and scholarships to get personalized recommendations based on your interests!
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-6">
                <FaBrain className="text-purple-600 w-6 h-6" />
                <h3 className="text-lg font-semibold text-gray-900">Personalized for You</h3>
                <span className="text-xs bg-purple-100 text-purple-600 px-2 py-1 rounded-full">
                    {lastCacheTime ? `Updated ${new Date(lastCacheTime).toLocaleTimeString()}` : 'Live'}
                </span>
            </div>

            <div className="space-y-6">
                {recommendations.university && (
                    <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
                        <div className="flex items-start space-x-4">
                            <div className="flex-shrink-0">
                                <FaUniversity className="w-8 h-8 text-blue-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center space-x-2 mb-2">
                                    <FaHeart className="w-4 h-4 text-red-500" />
                                    <span className="text-sm text-blue-600 font-medium">Recommended University</span>
                                </div>
                                <h4 className="text-lg font-semibold text-gray-900 mb-2">
                                    {recommendations.university.name}
                                </h4>
                                <p className="text-sm text-gray-600 mb-3">
                                    {getPersonalizedMessage('university', recommendations.university)}
                                </p>
                                <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                                    <span className="flex items-center space-x-1">
                                        <FaMapMarkerAlt className="w-3 h-3" />
                                        <span>{recommendations.university.country}</span>
                                    </span>
                                    {recommendations.university.ranking && (
                                        <span className="flex items-center space-x-1">
                                            <FaStar className="w-3 h-3 text-yellow-500" />
                                            <span>Rank #{recommendations.university.ranking}</span>
                                        </span>
                                    )}
                                </div>
                                <button
                                    onClick={() => handleUniversityClick(recommendations.university.id)}
                                    className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-800 font-medium text-sm"
                                >
                                    <FaEye className="w-4 h-4" />
                                    <span>View Details</span>
                                    <FaArrowRight className="w-3 h-3" />
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {recommendations.scholarship && (
                    <div className="border border-green-200 rounded-lg p-4 bg-green-50">
                        <div className="flex items-start space-x-4">
                            <div className="flex-shrink-0">
                                <FaGraduationCap className="w-8 h-8 text-green-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center space-x-2 mb-2">
                                    <FaHeart className="w-4 h-4 text-red-500" />
                                    <span className="text-sm text-green-600 font-medium">Recommended Scholarship</span>
                                </div>
                                <h4 className="text-lg font-semibold text-gray-900 mb-2">
                                    {recommendations.scholarship.name}
                                </h4>
                                <p className="text-sm text-gray-600 mb-3">
                                    {getPersonalizedMessage('scholarship', recommendations.scholarship)}
                                </p>
                                <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                                    <span className="flex items-center space-x-1">
                                        <FaMapMarkerAlt className="w-3 h-3" />
                                        <span>{recommendations.scholarship.country}</span>
                                    </span>
                                    {recommendations.scholarship.type && (
                                        <span className="flex items-center space-x-1">
                                            <FaTag className="w-3 h-3" />
                                            <span>{recommendations.scholarship.type}</span>
                                        </span>
                                    )}
                                </div>
                                <button
                                    onClick={() => handleScholarshipClick(recommendations.scholarship.id)}
                                    className="inline-flex items-center space-x-2 text-green-600 hover:text-green-800 font-medium text-sm"
                                >
                                    <FaEye className="w-4 h-4" />
                                    <span>View Details</span>
                                    <FaArrowRight className="w-3 h-3" />
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BehaviorBasedRecommendations;
