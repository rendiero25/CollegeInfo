import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useActivityLogger } from '../hooks/useActivityLogger';
import { FaHistory, FaSearch, FaEye, FaFilter, FaBug, FaSyncAlt } from 'react-icons/fa';

const ActivityDebugPanel = () => {
    const { currentUser } = useAuth();
    const { getActivityLogs } = useActivityLogger();
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState({});
    const [recommendations, setRecommendations] = useState(null);

    const fetchActivities = useCallback(async () => {
        if (!currentUser) return;

        setLoading(true);
        try {
            // Get activities from activity logger hook
            const logs = await getActivityLogs(20);
            setActivities(logs);

            // Calculate enhanced stats including scholarship exploration
            const activityStats = {
                total: logs.length,
                search: logs.filter(log => log.type === 'search').length,
                view_profile: logs.filter(log => log.type === 'view_profile').length,
                view_major: logs.filter(log => log.type === 'view_major').length,
                page_view: logs.filter(log => log.type === 'page_view').length,
                filter: logs.filter(log => log.type === 'filter').length,
                keywords: [...new Set(logs.map(log => log.keyword).filter(Boolean))].length,
                universities_viewed: [...new Set(logs.filter(log => log.type === 'view_profile' && log.targetType === 'university').map(log => log.targetId))].length,
                scholarships_viewed: [...new Set(logs.filter(log => log.type === 'view_profile' && log.targetType === 'scholarship').map(log => log.targetId))].length,
                majors_viewed: [...new Set(logs.filter(log => log.type === 'view_major').map(log => log.majorName))].filter(Boolean).length,
                explore_majors_visits: logs.filter(log => log.type === 'page_view' && log.targetId === 'explore-majors').length,
                explore_scholarships_visits: logs.filter(log => log.type === 'page_view' && log.targetId === 'explore-scholarships').length,
                major_searches: logs.filter(log => log.type === 'search' && log.targetType === 'majors').length,
                scholarship_searches: logs.filter(log => log.type === 'search' && log.targetType === 'scholarship').length
            };
            setStats(activityStats);

            // Test recommendations
            const { getBehaviorBasedRecommendations } = await import('../services/ActivityLogger');
            const rec = await getBehaviorBasedRecommendations(currentUser.uid, 'university');
            setRecommendations(rec);

        } catch (error) {
            console.error('Error fetching activities:', error);
        } finally {
            setLoading(false);
        }
    }, [currentUser, getActivityLogs]);

    useEffect(() => {
        fetchActivities();
    }, [fetchActivities]);

    const getActivityIcon = (type) => {
        switch (type) {
            case 'search': return <FaSearch className="text-blue-500" />;
            case 'view_profile': return <FaEye className="text-green-500" />;
            case 'filter': return <FaFilter className="text-purple-500" />;
            default: return <FaHistory className="text-gray-500" />;
        }
    };

    const getRecommendationStatus = () => {
        if (!stats.total) return { status: 'insufficient', color: 'red', message: 'No activity found' };
        
        const minRequirements = {
            search: 3,
            view_profile: 2,
            view_major: 1,
            explore_majors_visits: 1,
            explore_scholarships_visits: 1,
            filter: 1
        };

        const met = Object.keys(minRequirements).filter(key => (stats[key] || 0) >= minRequirements[key]);
        const total = Object.keys(minRequirements).length;

        if (met.length === total) return { status: 'excellent', color: 'green', message: 'Excellent data for recommendations - all criteria met including major & scholarship exploration!' };
        if (met.length >= total * 0.85) return { status: 'good', color: 'yellow', message: 'Good data for recommendations - strong exploration activity detected' };
        if (met.length >= total * 0.65) return { status: 'fair', color: 'orange', message: 'Fair data for recommendations - consider exploring more majors & scholarships' };
        return { status: 'insufficient', color: 'red', message: 'Insufficient data - try exploring majors, scholarships, and university profiles' };
    };

    const recommendationStatus = getRecommendationStatus();

    return (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <FaBug className="text-red-500 text-xl" />
                    <h3 className="text-lg font-semibold text-gray-900">Activity Debug Panel</h3>
                </div>
                <button
                    onClick={fetchActivities}
                    disabled={loading}
                    className="flex items-center gap-2 px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
                >
                                        <FaSyncAlt className={loading ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </div>

            {/* Enhanced Stats Overview */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 p-3 rounded">
                    <div className="text-sm text-blue-600">Total Activities</div>
                    <div className="text-2xl font-bold text-blue-800">{stats.total || 0}</div>
                </div>
                <div className="bg-green-50 p-3 rounded">
                    <div className="text-sm text-green-600">Profile Views</div>
                    <div className="text-2xl font-bold text-green-800">{stats.view_profile || 0}</div>
                </div>
                <div className="bg-purple-50 p-3 rounded">
                    <div className="text-sm text-purple-600">Major Views</div>
                    <div className="text-2xl font-bold text-purple-800">{stats.view_major || 0}</div>
                </div>
                <div className="bg-yellow-50 p-3 rounded">
                    <div className="text-sm text-yellow-600">Search/Filter</div>
                    <div className="text-2xl font-bold text-yellow-800">{(stats.search || 0) + (stats.filter || 0)}</div>
                </div>
            </div>

            {/* Major & Scholarship Exploration Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-indigo-50 p-3 rounded">
                    <div className="text-sm text-indigo-600">Explore Majors Visits</div>
                    <div className="text-2xl font-bold text-indigo-800">{stats.explore_majors_visits || 0}</div>
                </div>
                <div className="bg-red-50 p-3 rounded">
                    <div className="text-sm text-red-600">Explore Scholarships Visits</div>
                    <div className="text-2xl font-bold text-red-800">{stats.explore_scholarships_visits || 0}</div>
                </div>
                <div className="bg-pink-50 p-3 rounded">
                    <div className="text-sm text-pink-600">Major/Scholarship Searches</div>
                    <div className="text-2xl font-bold text-pink-800">{(stats.major_searches || 0) + (stats.scholarship_searches || 0)}</div>
                </div>
                <div className="bg-teal-50 p-3 rounded">
                    <div className="text-sm text-teal-600">Unique Majors Viewed</div>
                    <div className="text-2xl font-bold text-teal-800">{stats.majors_viewed || 0}</div>
                </div>
            </div>

            {/* Profile Views Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                <div className="bg-green-50 p-3 rounded">
                    <div className="text-sm text-green-600">Universities Viewed</div>
                    <div className="text-2xl font-bold text-green-800">{stats.universities_viewed || 0}</div>
                </div>
                <div className="bg-red-50 p-3 rounded">
                    <div className="text-sm text-red-600">Scholarships Viewed</div>
                    <div className="text-2xl font-bold text-red-800">{stats.scholarships_viewed || 0}</div>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                    <div className="text-sm text-gray-600">Total Profile Views</div>
                    <div className="text-2xl font-bold text-gray-800">{(stats.universities_viewed || 0) + (stats.scholarships_viewed || 0)}</div>
                </div>
            </div>

            {/* Recommendation Status */}
            <div className={`p-4 rounded-lg mb-4 bg-${recommendationStatus.color}-50 border border-${recommendationStatus.color}-200`}>
                <h4 className={`font-semibold text-${recommendationStatus.color}-800 mb-2`}>
                    Recommendation Readiness: {recommendationStatus.status.toUpperCase()}
                </h4>
                <p className={`text-${recommendationStatus.color}-700 mb-3`}>{recommendationStatus.message}</p>
                
                <div className="text-sm space-y-1">
                    <div className={`${stats.search >= 3 ? 'text-green-600' : 'text-red-600'}`}>
                        ✓ Search activities: {stats.search || 0}/3 minimum
                    </div>
                    <div className={`${stats.view_profile >= 2 ? 'text-green-600' : 'text-red-600'}`}>
                        ✓ Profile views: {stats.view_profile || 0}/2 minimum
                    </div>
                    <div className={`${stats.view_major >= 1 ? 'text-green-600' : 'text-red-600'}`}>
                        ✓ Major exploration: {stats.view_major || 0}/1 minimum
                    </div>
                    <div className={`${stats.explore_majors_visits >= 1 ? 'text-green-600' : 'text-red-600'}`}>
                        ✓ Explore Majors visits: {stats.explore_majors_visits || 0}/1 minimum
                    </div>
                    <div className={`${stats.explore_scholarships_visits >= 1 ? 'text-green-600' : 'text-red-600'}`}>
                        ✓ Explore Scholarships visits: {stats.explore_scholarships_visits || 0}/1 minimum
                    </div>
                    <div className={`${stats.filter >= 1 ? 'text-green-600' : 'text-red-600'}`}>
                        ✓ Filter usage: {stats.filter || 0}/1 minimum
                    </div>
                </div>
            </div>

            {/* Current Recommendation */}
            {recommendations && (
                <div className="bg-gray-50 p-4 rounded-lg mb-4">
                    <h4 className="font-semibold text-gray-800 mb-2">Current Recommendation Test</h4>
                    {recommendations.university ? (
                        <div className="text-green-700">
                            ✅ University: {recommendations.university.name} (Score: {recommendations.university.recommendationScore})
                        </div>
                    ) : (
                        <div className="text-red-700">❌ No university recommendation generated</div>
                    )}
                </div>
            )}

            {/* Recent Activities */}
            <div>
                <h4 className="font-semibold text-gray-800 mb-3">Recent Activities (Latest 10)</h4>
                {activities.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <FaHistory className="text-4xl mb-2 mx-auto opacity-50" />
                        <p>No activities found</p>
                        <p className="text-sm mt-2">
                            Try using the website: search in Explore Colleges, view university profiles, use filters
                        </p>
                    </div>
                ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                        {activities.slice(0, 10).map((activity, index) => (
                            <div key={index} className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                                {getActivityIcon(activity.type)}
                                <div className="flex-1">
                                    <div className="font-medium text-sm">{activity.type.replace('_', ' ').toUpperCase()}</div>
                                    <div className="text-xs text-gray-600">
                                        {activity.keyword || activity.targetType || 'N/A'}
                                    </div>
                                </div>
                                <div className="text-xs text-gray-500">
                                    {activity.timestamp?.toDate?.()?.toLocaleTimeString() || 'Unknown time'}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Quick Actions */}
            <div className="mt-4 p-3 bg-blue-50 rounded">
                <h5 className="font-medium text-blue-800 mb-2">Quick Actions to Improve Recommendations:</h5>
                <div className="text-sm text-blue-700 space-y-1">
                    <div>• Search for majors: "computer science", "engineering", "business"</div>
                    <div>• Search for countries: "USA", "Canada", "UK", "Australia"</div>
                    <div>• View 3+ university profiles from different countries</div>
                    <div>• Use country and major filters in Explore Colleges</div>
                    <div>• Bookmark universities you're interested in</div>
                </div>
            </div>
        </div>
    );
};

export default ActivityDebugPanel;
