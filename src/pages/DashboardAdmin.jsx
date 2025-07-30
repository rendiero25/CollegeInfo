import { useState, useEffect } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { FaUniversity, FaGraduationCap, FaUsers, FaFileAlt, FaBookmark, FaCog, FaSearch, FaEye, FaDatabase, FaChevronLeft, FaChevronRight, FaComments } from 'react-icons/fa';
import {FaUser} from "react-icons/fa6";
import ManageUniversities from '../components/ManageUniversities';
import ManageScholarships from '../components/ManageScholarships';
import ManageUsers from '../components/ManageUsers';
import ManageMetadata from '../components/ManageMetadata';
import ManageChats from '../components/ManageChats';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const DashboardAdmin = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [stats, setStats] = useState({
        totalUniversities: 0,
        totalScholarships: 0,
        totalUsers: 0,
        totalApplications: 0,
        totalBookmarks: 0
    });

    const [popularSearches, setPopularSearches] = useState([]);
    const [topViewedCampuses, setTopViewedCampuses] = useState([]);
    const [recentActivities, setRecentActivities] = useState([]);
    const [allActivities, setAllActivities] = useState([]); // Store all activities for pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [chartsLoading, setChartsLoading] = useState(false);
    const [activitiesLoading, setActivitiesLoading] = useState(false);

    const ITEMS_PER_PAGE = 10;

    // Navigation buttons data
    const navigationButtons = [
        {
            id: 'overview',
            title: 'Overview',
            path: '/dashboard-admin',
            icon: FaEye,
            component: 'overview'
        },
        {
            id: 'manage-universities',
            title: 'Manage Universities',
            path: '/admin/universities',
            icon: FaUniversity,
            component: 'manage-universities'
        },
        {
            id: 'manage-scholarships',
            title: 'Manage Scholarships',
            path: '/admin/scholarships',
            icon: FaGraduationCap,
            component: 'manage-scholarships'
        },
        {
            id: 'manage-users',
            title: 'Manage Users',
            path: '/admin/users',
            icon: FaUsers,
            component: 'manage-users'
        },
        {
            id: 'manage-chats',
            title: 'Manage Chats',
            path: '/admin/chats',
            icon: FaComments,
            component: 'manage-chats'
        },
        {
            id: 'metadata-management',
            title: 'Metadata Management',
            path: '/admin/metadata',
            icon: FaDatabase,
            component: 'metadata-management'
        }
    ];

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                // Load only statistics first - fastest to load
                await loadStatistics();
                setLoading(false);
                
                // Load chart data and activities only if on overview tab and with delay
                if (activeTab === 'overview') {
                    // Use a longer delay to allow UI to render first
                    setTimeout(() => {
                        setChartsLoading(true);
                        loadChartData().finally(() => setChartsLoading(false));
                    }, 1000);
                    setTimeout(() => {
                        setActivitiesLoading(true);
                        loadRecentActivities().finally(() => setActivitiesLoading(false));
                    }, 2000);
                }
            } catch (error) {
                console.error('Error loading initial data:', error);
                setLoading(false);
            }
        };
        
        // Only load data when switching to overview tab or initial load
        if (activeTab === 'overview') {
            loadData();
        } else {
            setLoading(false);
        }
    }, [activeTab]);

    // Update displayed activities when page changes
    useEffect(() => {
        const updateDisplayedActivities = () => {
            const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
            const endIndex = startIndex + ITEMS_PER_PAGE;
            setRecentActivities(allActivities.slice(startIndex, endIndex));
        };
        updateDisplayedActivities();
    }, [allActivities, currentPage]);

    const loadStatistics = async () => {
        try {
            // Use parallel requests for better performance
            const [universitiesSnapshot, scholarshipsSnapshot, usersSnapshot] = await Promise.all([
                getDocs(collection(db, 'universities')),
                getDocs(collection(db, 'scholarships')),
                getDocs(collection(db, 'users'))
            ]);

            const totalUniversities = universitiesSnapshot.size;
            const totalScholarships = scholarshipsSnapshot.size;
            const totalUsers = usersSnapshot.size;

            // Fast approximation for large datasets
            let totalApplications = 0;
            let totalBookmarks = 0;
            
            // Use smaller sample for better performance
            const sampleSize = Math.min(10, usersSnapshot.size);

            for (let i = 0; i < sampleSize; i++) {
                const userDoc = usersSnapshot.docs[i];
                const userData = userDoc.data();

                // Count applications (nested in applicationStatus)
                if (userData.applicationStatus && typeof userData.applicationStatus === 'object') {
                    totalApplications += Object.keys(userData.applicationStatus).length;
                }

                // Count bookmarks (nested in preferences)
                if (userData.preferences && Array.isArray(userData.preferences)) {
                    totalBookmarks += userData.preferences.length;
                }
            }

            // Extrapolate if we sampled (with reasonable limits)
            if (sampleSize < usersSnapshot.size && sampleSize > 0) {
                const ratio = Math.min(usersSnapshot.size / sampleSize, 20); // Cap extrapolation
                totalApplications = Math.round(totalApplications * ratio);
                totalBookmarks = Math.round(totalBookmarks * ratio);
            }

            setStats({
                totalUniversities,
                totalScholarships,
                totalUsers,
                totalApplications,
                totalBookmarks
            });

        } catch (error) {
            console.error('Error loading statistics:', error);
            // Keep default values (0) if error occurs
        }
    };

    const loadChartData = async () => {
        try {
            // Get all users to access their activityLogs
            const usersCollection = collection(db, 'users');
            const usersSnapshot = await getDocs(usersCollection);

            const popularTargets = {};
            const universityViews = {};
            let processedActivities = 0;

            // Process only a small sample of users for better performance
            const maxUsersToProcess = Math.min(8, usersSnapshot.size); // Reduced from 15 to 8
            
            for (let i = 0; i < maxUsersToProcess; i++) {
                const userDoc = usersSnapshot.docs[i];
                const userId = userDoc.id;

                try {
                    // Get activityLogs subcollection for each user
                    const userActivityLogsCollection = collection(db, 'users', userId, 'activityLogs');
                    const userActivityLogsSnapshot = await getDocs(userActivityLogsCollection);

                    for (const activityDoc of userActivityLogsSnapshot.docs) {
                        // Limit processing for performance - reduced from 30 to 15
                        if (processedActivities >= 15) break;
                        
                        const activity = activityDoc.data();
                        processedActivities++;

                        // Count popular targets (universities and scholarships) based on targetId
                        if (activity.targetId && (activity.type === 'view_profile' || activity.type === 'apply' || activity.type === 'bookmark')) {
                            popularTargets[activity.targetId] = (popularTargets[activity.targetId] || 0) + 1;
                        }

                        // Count university views (keep existing logic)
                        if (activity.type === 'view_profile' && activity.targetId) {
                            universityViews[activity.targetId] = (universityViews[activity.targetId] || 0) + 1;
                        }
                    }
                    
                    // Break if we've processed enough activities
                    if (processedActivities >= 15) break;
                } catch (error) {
                    console.error(`Error loading activity logs for user ${userId}:`, error);
                    // Continue with next user even if this one fails
                }
            }

            // Create a batch of unique target IDs to fetch (limit to top entries)
            const topTargetIds = new Set([
                ...Object.keys(popularTargets).slice(0, 8), // Reduced from 10 to 8
                ...Object.keys(universityViews).slice(0, 8)  // Reduced from 10 to 8
            ]);

            // Batch fetch only the universities and scholarships we need
            const universitiesMap = new Map();
            const scholarshipsMap = new Map();

            // Batch fetch universities and scholarships in parallel
            if (topTargetIds.size > 0) {
                const [universitiesSnapshot, scholarshipsSnapshot] = await Promise.all([
                    getDocs(collection(db, 'universities')),
                    getDocs(collection(db, 'scholarships'))
                ]);
                
                // Only process the ones we need
                universitiesSnapshot.docs.forEach(doc => {
                    if (topTargetIds.has(doc.id)) {
                        universitiesMap.set(doc.id, doc.data().name || `University ${doc.id}`);
                    }
                });

                scholarshipsSnapshot.docs.forEach(doc => {
                    if (topTargetIds.has(doc.id)) {
                        scholarshipsMap.set(doc.id, doc.data().name || `Scholarship ${doc.id}`);
                    }
                });
            }

            // Process popular searches using cached data
            const popularSearchesArray = Object.entries(popularTargets)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([targetId, count]) => {
                    if (universitiesMap.has(targetId)) {
                        return {
                            keyword: universitiesMap.get(targetId),
                            count,
                            type: 'University'
                        };
                    } else if (scholarshipsMap.has(targetId)) {
                        return {
                            keyword: scholarshipsMap.get(targetId),
                            count,
                            type: 'Scholarship'
                        };
                    } else {
                        return {
                            keyword: `Unknown Target ${targetId}`,
                            count,
                            type: 'Unknown'
                        };
                    }
                });

            setPopularSearches(popularSearchesArray);

            // Process top viewed campuses using cached data
            const topViewedArray = Object.entries(universityViews)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([universityId, views]) => {
                    const universityName = universitiesMap.get(universityId) || `University ${universityId}`;
                    return { university: universityName, views };
                });

            setTopViewedCampuses(topViewedArray);

        } catch (error) {
            console.error('Error loading chart data:', error);
            // Keep empty arrays if error occurs
        }
    };

    const loadRecentActivities = async () => {
        try {
            // Get all users to access their activityLogs
            const usersCollection = collection(db, 'users');
            const usersSnapshot = await getDocs(usersCollection);

            const activities = [];
            const universityIds = new Set(); // Missing variable declaration
            const tempActivities = []; // Missing variable declaration
            let processedActivities = 0;
            const maxActivitiesToShow = 20; // Reduced from 30 to 20 for better performance
            const maxUsersForActivities = Math.min(6, usersSnapshot.size); // Reduced from 10 to 6

            // First pass: collect activities and university IDs from sample users
            for (let i = 0; i < maxUsersForActivities; i++) {
                if (processedActivities >= maxActivitiesToShow) break;
                
                const userDoc = usersSnapshot.docs[i];
                const userId = userDoc.id;
                const userData = userDoc.data();
                const userName = userData.name || userData.email || `User ${userId}`;

                try {
                    // Get activityLogs subcollection for each user
                    const userActivityLogsCollection = collection(db, 'users', userId, 'activityLogs');
                    const userActivityLogsSnapshot = await getDocs(userActivityLogsCollection);

                    for (const activityDoc of userActivityLogsSnapshot.docs) {
                        if (processedActivities >= maxActivitiesToShow) break;
                        
                        const activity = activityDoc.data();
                        processedActivities++;

                        // Collect university IDs for batch fetching
                        if (activity.targetId && (activity.type === 'view_profile' || activity.type === 'apply' || activity.type === 'bookmark')) {
                            universityIds.add(activity.targetId);
                        }

                        tempActivities.push({
                            id: `${userId}_${activityDoc.id}`,
                            user: userName,
                            activity: activity,
                            activityTimestamp: activity.timestamp
                        });
                    }
                } catch (error) {
                    console.error(`Error loading activity logs for user ${userId}:`, error);
                    // Continue with next user even if this one fails
                }
            }

            // Batch fetch all universities we need
            const universitiesMap = new Map();
            if (universityIds.size > 0) {
                const universitiesCollection = collection(db, 'universities');
                const universitiesSnapshot = await getDocs(universitiesCollection);
                universitiesSnapshot.docs.forEach(doc => {
                    if (universityIds.has(doc.id)) {
                        universitiesMap.set(doc.id, doc.data().name || `University ${doc.id}`);
                    }
                });
            }

            // Second pass: format activities using cached university data
            for (const tempActivity of tempActivities) {
                const activity = tempActivity.activity;
                
                // Format activity data
                let activityType = 'Unknown';
                let target = 'Unknown';

                switch (activity.type) {
                    case 'search':
                        activityType = 'Searched';
                        target = activity.keyword || 'Unknown keyword';
                        break;
                    case 'view_profile':
                        activityType = 'Viewed University';
                        target = activity.targetId && universitiesMap.has(activity.targetId) 
                            ? universitiesMap.get(activity.targetId)
                            : `University ${activity.targetId || 'Unknown'}`;
                        break;
                    case 'apply':
                        activityType = 'Applied';
                        target = activity.targetId && universitiesMap.has(activity.targetId)
                            ? universitiesMap.get(activity.targetId)
                            : `University ${activity.targetId || 'Unknown'}`;
                        break;
                    case 'bookmark':
                        activityType = 'Bookmarked';
                        target = activity.targetId && universitiesMap.has(activity.targetId)
                            ? universitiesMap.get(activity.targetId)
                            : `University ${activity.targetId || 'Unknown'}`;
                        break;
                    default:
                        activityType = activity.type || 'Unknown';
                        target = activity.target || 'Unknown target';
                }

                // Format timestamp
                let timeString = 'Unknown time';
                if (activity.timestamp) {
                    try {
                        const date = activity.timestamp.toDate ?
                            activity.timestamp.toDate() :
                            new Date(activity.timestamp);
                        const now = Date.now();
                        const diff = now - date.getTime();

                        if (diff < 60000) timeString = 'Just now';
                        else if (diff < 3600000) timeString = `${Math.floor(diff / 60000)} minutes ago`;
                        else if (diff < 86400000) timeString = `${Math.floor(diff / 3600000)} hours ago`;
                        else timeString = `${Math.floor(diff / 86400000)} days ago`;
                    } catch {
                        // Ignore timestamp formatting errors
                    }
                }

                activities.push({
                    id: tempActivity.id,
                    user: tempActivity.user,
                    activity: activityType,
                    target: target,
                    timestamp: timeString,
                    activityTimestamp: tempActivity.activityTimestamp
                });
            }

            // Sort by most recent timestamp
            activities.sort((a, b) => {
                // Sort by actual timestamp if available
                if (a.activityTimestamp && b.activityTimestamp) {
                    const dateA = a.activityTimestamp.toDate ?
                        a.activityTimestamp.toDate() :
                        new Date(a.activityTimestamp);
                    const dateB = b.activityTimestamp.toDate ?
                        b.activityTimestamp.toDate() :
                        new Date(b.activityTimestamp);
                    return dateB.getTime() - dateA.getTime();
                }
                // Fallback to ID comparison
                return b.id.localeCompare(a.id);
            });

            // Store all activities and reset to first page
            setAllActivities(activities);
            setCurrentPage(1);

        } catch (error) {
            console.error('Error loading recent activities:', error);
            // Keep empty array if error occurs
            setAllActivities([]);
        }
    };

    // Pagination functions
    const totalPages = Math.ceil(allActivities.length / ITEMS_PER_PAGE);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    const getPageNumbers = () => {
        const pages = [];
        const maxVisiblePages = 5;

        if (totalPages <= maxVisiblePages) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            let start = Math.max(1, currentPage - 2);
            let end = Math.min(totalPages, start + maxVisiblePages - 1);

            if (end - start < maxVisiblePages - 1) {
                start = Math.max(1, end - maxVisiblePages + 1);
            }

            for (let i = start; i <= end; i++) {
                pages.push(i);
            }
        }

        return pages;
    };

    // Chart data configurations with fallback data
    const popularSearchesData = {
        labels: popularSearches.length > 0 ?
            popularSearches.map(item => item.keyword) :
            ['No Data', 'Available', 'Yet'],
        datasets: [{
            data: popularSearches.length > 0 ?
                popularSearches.map(item => item.count) :
                [1, 1, 1],
            backgroundColor: popularSearches.length > 0 ? [
                '#FF6384',
                '#36A2EB',
                '#FFCE56',
                '#4BC0C0',
                '#9966FF'
            ] : ['#E5E7EB', '#D1D5DB', '#9CA3AF'],
            hoverBackgroundColor: popularSearches.length > 0 ? [
                '#FF6384',
                '#36A2EB',
                '#FFCE56',
                '#4BC0C0',
                '#9966FF'
            ] : ['#E5E7EB', '#D1D5DB', '#9CA3AF']
        }]
    };

    const topViewedCampusesData = {
        labels: topViewedCampuses.length > 0 ?
            topViewedCampuses.map(item => item.university) :
            ['No Data Available'],
        datasets: [{
            label: 'Views',
            data: topViewedCampuses.length > 0 ?
                topViewedCampuses.map(item => item.views) :
                [0],
            backgroundColor: topViewedCampuses.length > 0 ?
                'rgba(54, 162, 235, 0.6)' :
                'rgba(229, 231, 235, 0.6)',
            borderColor: topViewedCampuses.length > 0 ?
                'rgba(54, 162, 235, 1)' :
                'rgba(156, 163, 175, 1)',
            borderWidth: 1
        }]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
            },
            tooltip: {
                callbacks: {
                    label: function(context) {
                        const item = popularSearches[context.dataIndex];
                        if (item && item.type) {
                            return `${item.keyword} (${item.type}): ${item.count} views`;
                        }
                        return `${context.label}: ${context.parsed}`;
                    }
                }
            }
        },
    };

    const handleTabClick = (tabId, path) => {
        setActiveTab(tabId);
        // Update URL without page reload
        window.history.pushState(null, '', path);
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'overview':
                return (
                    <div className="w-full flex flex-col gap-10">
                        {/* Statistics Cards */}
                        <div className="flex flex-wrap justify-start xl:justify-between items-center gap-1">
                            <div className="h-[15.5rem] w-[17rem] bg-gradient-to-br from-secondary via-secondary/90 to-[#000000]/90 p-9 rounded-3xl">
                                <div className="flex flex-col justify-end items-start gap-2 h-full">
                                    <FaUniversity className="text-2xl text-white" />
                                    <p className="text-white text-sm">Total Universities</p>
                                    <p className="text-6xl font-semibold text-white mt-3">
                                        {stats.totalUniversities || 0}
                                    </p>
                                </div>
                            </div>

                            <div className="h-[15.5rem] w-[17rem] bg-gradient-to-br from-secondary via-secondary/90 to-[#000000]/90 p-9 rounded-3xl">
                                <div className="flex flex-col justify-end items-start gap-2 h-full">
                                    <div className="flex flex-col justify-end items-start gap-2 h-full">
                                        <FaGraduationCap className="text-2xl text-white" />
                                        <p className="text-white text-sm">Total Scholarships</p>
                                        <p className="text-6xl font-semibold text-white mt-3">
                                            {stats.totalScholarships || 0}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="h-[15.5rem] w-[17rem] bg-gradient-to-br from-secondary via-secondary/90 to-[#000000]/90 p-9 rounded-3xl">
                                <div className="flex flex-col justify-end items-start gap-2 h-full">
                                    <div className="flex flex-col justify-end items-start gap-2 h-full">
                                        <FaUser className="text-2xl text-white" />
                                        <p className="text-white text-sm">Total Users</p>
                                        <p className="text-6xl font-semibold text-white mt-3">
                                            {stats.totalUsers || 0}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="h-[15.5rem] w-[17rem] bg-gradient-to-br from-secondary via-secondary/90 to-[#000000]/90 p-9 rounded-3xl">
                                <div className="flex flex-col justify-end items-start gap-2 h-full">
                                    <div className="flex flex-col justify-end items-start gap-2 h-full">
                                        <FaFileAlt className="text-2xl text-white" />
                                        <p className="text-white text-sm">Total Applications</p>
                                        <p className="text-6xl font-semibold text-white mt-3">
                                            {stats.totalApplications || 0}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="h-[15.5rem] w-[17rem] bg-gradient-to-br from-secondary via-secondary/90 to-[#000000]/90 p-9 rounded-3xl">
                                <div className="flex flex-col justify-end items-start gap-2 h-full">
                                    <div className="flex flex-col justify-end items-start gap-2 h-full">
                                        <FaBookmark className="text-2xl text-white" />
                                        <p className="text-white text-sm">Total Bookmarks</p>
                                        <p className="text-6xl font-semibold text-white mt-3">
                                            {stats.totalBookmarks || 0}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Charts Section */}
                        <div className="flex flex-col xl:flex-row justify-between items-center gap-6">
                            {/* Popular Searches Chart */}
                            <div className="bg-white p-6 rounded-3xl border border-gray2nd w-full xl:w-full">
                                <h3 className="text-lg font-semibold text-black mb-4">
                                    Popular Searches
                                    {popularSearches.length === 0 && (
                                        <span className="text-sm font-normal text-gray ml-2">(No data yet)</span>
                                    )}
                                </h3>
                                <div className="h-64">
                                    <Pie data={popularSearchesData} options={chartOptions} />
                                </div>
                                {popularSearches.length === 0 ? (
                                    <p className="text-center text-sm text-gray-500 mt-2">
                                        Chart will display university and scholarship interaction data when available
                                    </p>
                                ) : (
                                    <div className="mt-4">
                                        <h4 className="text-sm font-medium text-gray-700 mb-2">Legend:</h4>
                                        <div className="space-y-1">
                                            {popularSearches.map((item, index) => (
                                                <div key={index} className="flex items-center text-xs text-gray-600">
                                                    <div
                                                        className="w-3 h-3 rounded-full mr-2"
                                                        style={{
                                                            backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'][index]
                                                        }}
                                                    ></div>
                                                    <span className="truncate">
                            {item.keyword} ({item.type}) - {item.count} interactions
                        </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Top Viewed Campuses Chart */}
                            <div className="bg-white p-6 rounded-3xl border border-gray2nd w-full xl:w-full">
                                <h3 className="text-lg font-semibold text-black mb-4">
                                    Top 5 Most Viewed Campuses
                                    {topViewedCampuses.length === 0 && (
                                        <span className="text-sm font-normal text-gray ml-2">(No data yet)</span>
                                    )}
                                </h3>
                                <div className="h-64">
                                    <Bar data={topViewedCampusesData} options={chartOptions} />
                                </div>
                                {topViewedCampuses.length === 0 && (
                                    <p className="text-center text-sm text-gray-500 mt-2">
                                        Chart will display university view data when available
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Recent Activity Table */}
                        <div className="bg-white rounded-3xl border border-gray2nd">
                            <div className="p-6 border-b border-gray2nd">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-lg font-semibold text-black">
                                        Recent Activity
                                        {allActivities.length === 0 && (
                                            <span className="text-sm font-normal text-gray ml-2">(No activities yet)</span>
                                        )}
                                        {allActivities.length > 0 && (
                                            <span className="text-sm font-normal text-gray ml-2">
                                                ({allActivities.length} total activities)
                                            </span>
                                        )}
                                    </h3>
                                    {allActivities.length > ITEMS_PER_PAGE && (
                                        <div className="text-sm text-gray-500">
                                            Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, allActivities.length)} of {allActivities.length} activities
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            User
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Activity
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Target
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Time
                                        </th>
                                    </tr>
                                    </thead>
                                    <tbody className="divide-y divide-blue-500">
                                    {recentActivities.length > 0 ? (
                                        recentActivities.map((activity) => (
                                            <tr key={activity.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {activity.user}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                            {activity.activity}
                                                        </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {activity.target}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {activity.timestamp}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-12 text-center">
                                                <div className="flex flex-col items-center justify-center">
                                                    <FaEye className="text-4xl text-gray-300 mb-4" />
                                                    <p className="text-gray-500 text-lg font-medium mb-2">No Recent Activities</p>
                                                    <p className="text-gray-400 text-sm">
                                                        User activities will appear here when they start using the platform
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {allActivities.length > ITEMS_PER_PAGE && (
                                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                                    <div className="flex items-center text-sm text-gray-500">
                                        Page {currentPage} of {totalPages}
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {/* Previous Button */}
                                        <button
                                            onClick={() => handlePageChange(currentPage - 1)}
                                            disabled={currentPage === 1}
                                            className={`px-3 py-2 rounded-lg border ${
                                                currentPage === 1
                                                    ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                                            }`}
                                        >
                                            <FaChevronLeft className="text-sm" />
                                        </button>

                                        {/* Page Numbers */}
                                        {getPageNumbers().map((pageNum) => (
                                            <button
                                                key={pageNum}
                                                onClick={() => handlePageChange(pageNum)}
                                                className={`px-3 py-2 rounded-lg border text-sm ${
                                                    currentPage === pageNum
                                                        ? 'border-blue-500 bg-blue-500 text-white'
                                                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                                                }`}
                                            >
                                                {pageNum}
                                            </button>
                                        ))}

                                        {/* Next Button */}
                                        <button
                                            onClick={() => handlePageChange(currentPage + 1)}
                                            disabled={currentPage === totalPages}
                                            className={`px-3 py-2 rounded-lg border ${
                                                currentPage === totalPages
                                                    ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                                            }`}
                                        >
                                            <FaChevronRight className="text-sm" />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                );
            case 'manage-universities':
                return <ManageUniversities />;

            case 'manage-scholarships':
                return <ManageScholarships />;

            case 'manage-users':
                return <ManageUsers />;

            case 'manage-chats':
                return <ManageChats />;

            case 'recommendation-engine':
                return (
                    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">Recommendation Engine</h2>
                        <p className="text-gray-600">Recommendation engine content will be implemented here.</p>
                    </div>
                );
            case 'metadata-management':
                return <ManageMetadata />

            default:
                return null;
        }
    };

    if (loading) {
        return (
            <div className="container mx-auto">
                <div className="px-6 sm:px-12 lg:px-20 3xl:px-0">
                    <div className="flex justify-center items-center h-96">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
                    </div>
                </div>
            </div>
        );
    }

    return(
        <div className="container mx-auto">
            <div className="px-6 sm:px-12 lg:px-20 3xl:px-0 lg:mt-10 mb-10">
                <div className="flex flex-col justify-between items-center gap-10">
                    <div className="flex flex-col lg:flex-row justify-between items-center xl:items-end gap-10">
                        <div className="flex flex-col justify-between items-start gap-2">
                            <h3 className="text-2xl sm:text-3xl text-black font-bold">Hi Admin! <br/> great to see you back!</h3>
                            <h4 className="text-lg text-black font-normal 2xl:max-w-2xl">
                                Ready to manage and update the latest university and scholarship data?
                                Let's keep the platform fresh and helpful for every student.
                            </h4>
                        </div>

                        {/* Navigation Buttons */}
                        <div className="">
                            <div className="flex flex-wrap justify-start xl:justify-end items-center gap-2 w-auto">
                                {navigationButtons.map((item, index) => (
                                    <button
                                        key={index}
                                        onClick={() => handleTabClick(item.id, item.path)}
                                        className={`${
                                            activeTab === item.id
                                                ? 'bg-primary text-white'
                                                : 'bg-white text-black border-gray2nd hover:bg-gray-50'
                                        } cursor-pointer border-1 py-1 px-4 rounded-full`}
                                    >
                                        {/*<item.icon className="text-xl" />*/}
                                        <span className="text-lg text-center font-semibold">{item.title}</span>
                                    </button>
                                ))}
                            </div>

                        </div>
                    </div>

                    {/* Dynamic Content */}
                    {renderContent()}
                </div>
            </div>
        </div>
    )
}

export default DashboardAdmin;