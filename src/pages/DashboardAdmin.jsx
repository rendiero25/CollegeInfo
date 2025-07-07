import { useState, useEffect } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { FaUniversity, FaGraduationCap, FaUsers, FaFileAlt, FaBookmark, FaCog, FaSearch, FaEye, FaRobot, FaDatabase, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import {FaUser} from "react-icons/fa6";
import ManageUniversities from '../components/ManageUniversities';
import ManageScholarships from '../components/ManageScholarships';
import ManageUsers from '../components/ManageUsers';
import ManageMetadata from '../components/ManageMetadata';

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
            id: 'recommendation-engine',
            title: 'Recommendation Engine',
            path: '/admin/recommendations',
            icon: FaRobot,
            component: 'recommendation-engine'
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
        loadAllData();
    }, []);

    // Update displayed activities when page changes
    useEffect(() => {
        updateDisplayedActivities();
    }, [allActivities, currentPage]);

    const updateDisplayedActivities = () => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        setRecentActivities(allActivities.slice(startIndex, endIndex));
    };

    const loadAllData = async () => {
        setLoading(true);
        try {
            // Load all data simultaneously
            await Promise.all([
                loadStatistics(),
                loadChartData(),
                loadRecentActivities()
            ]);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadStatistics = async () => {
        try {
            // Get total universities
            const universitiesCollection = collection(db, 'universities');
            const universitiesSnapshot = await getDocs(universitiesCollection);
            const totalUniversities = universitiesSnapshot.size;

            // Get total scholarships
            const scholarshipsCollection = collection(db, 'scholarships');
            const scholarshipsSnapshot = await getDocs(scholarshipsCollection);
            const totalScholarships = scholarshipsSnapshot.size;

            // Get total users
            const usersCollection = collection(db, 'users');
            const usersSnapshot = await getDocs(usersCollection);
            const totalUsers = usersSnapshot.size;

            // Count total applications from users
            let totalApplications = 0;
            let totalBookmarks = 0;

            for (const userDoc of usersSnapshot.docs) {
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
            console.log('Starting loadChartData...');
            // Get all users to access their activityLogs
            const usersCollection = collection(db, 'users');
            const usersSnapshot = await getDocs(usersCollection);

            const popularTargets = {}; // Changed from searchKeywords
            const universityViews = {};

            // Loop through each user to get their activityLogs
            for (const userDoc of usersSnapshot.docs) {
                const userId = userDoc.id;

                try {
                    // Get activityLogs subcollection for each user
                    const userActivityLogsCollection = collection(db, 'users', userId, 'activityLogs');
                    const userActivityLogsSnapshot = await getDocs(userActivityLogsCollection);
                    console.log(`User ${userId} has ${userActivityLogsSnapshot.size} activity logs`);

                    for (const activityDoc of userActivityLogsSnapshot.docs) {
                        const activity = activityDoc.data();
                        console.log('Processing activity:', activity);

                        // Count popular targets (universities and scholarships) based on targetId
                        if (activity.targetId && (activity.type === 'view_profile' || activity.type === 'apply' || activity.type === 'bookmark')) {
                            popularTargets[activity.targetId] = (popularTargets[activity.targetId] || 0) + 1;
                            console.log(`Added count for targetId: ${activity.targetId}`);
                        }

                        // Count university views (keep existing logic)
                        if (activity.type === 'view_profile' && activity.targetId) {
                            console.log('Found view_profile activity with targetId:', activity.targetId);
                            universityViews[activity.targetId] = (universityViews[activity.targetId] || 0) + 1;
                        }
                    }
                } catch (error) {
                    console.error(`Error loading activity logs for user ${userId}:`, error);
                    // Continue with next user even if this one fails
                }
            }

            console.log('Popular targets collected:', popularTargets);

            // Process popular searches (now showing universities and scholarships)
            const popularSearchesArray = await Promise.all(
                Object.entries(popularTargets)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 5)
                    .map(async ([targetId, count]) => {
                        console.log(`Processing targetId: ${targetId} with count: ${count}`);

                        // First try to get from universities collection
                        try {
                            const universityDoc = await getDoc(doc(db, 'universities', targetId));
                            if (universityDoc.exists()) {
                                const universityData = universityDoc.data();
                                console.log(`Found university: ${universityData.name}`);
                                return {
                                    keyword: universityData.name || `University ${targetId}`,
                                    count,
                                    type: 'University'
                                };
                            }
                        } catch (error) {
                            console.error(`Error getting university ${targetId}:`, error);
                        }

                        // If not found in universities, try scholarships collection
                        try {
                            const scholarshipDoc = await getDoc(doc(db, 'scholarships', targetId));
                            if (scholarshipDoc.exists()) {
                                const scholarshipData = scholarshipDoc.data();
                                console.log(`Found scholarship: ${scholarshipData.name}`);
                                return {
                                    keyword: scholarshipData.name || `Scholarship ${targetId}`,
                                    count,
                                    type: 'Scholarship'
                                };
                            }
                        } catch (error) {
                            console.error(`Error getting scholarship ${targetId}:`, error);
                        }

                        // If not found in either collection, return fallback
                        console.log(`Target not found in any collection: ${targetId}`);
                        return {
                            keyword: `Unknown Target ${targetId}`,
                            count,
                            type: 'Unknown'
                        };
                    })
            );

            console.log('Final popularSearchesArray:', popularSearchesArray);
            setPopularSearches(popularSearchesArray);

            // Process top viewed campuses (keep existing logic)
            console.log('Processing top viewed campuses...');
            const topViewedArray = await Promise.all(
                Object.entries(universityViews)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 5)
                    .map(async ([universityId, views]) => {
                        console.log(`Processing university ID: ${universityId} with ${views} views`);
                        try {
                            const universityDoc = await getDoc(doc(db, 'universities', universityId));
                            console.log(`University doc exists: ${universityDoc.exists()}`);

                            if (universityDoc.exists()) {
                                const universityData = universityDoc.data();
                                console.log(`University data:`, universityData);
                                console.log(`University name: ${universityData.name}`);
                            }

                            const universityName = universityDoc.exists() ?
                                universityDoc.data().name : `University ${universityId}`;
                            console.log(`Final university name: ${universityName}`);

                            return { university: universityName, views };
                        } catch (error) {
                            console.error(`Error getting university ${universityId}:`, error);
                            return { university: `University ${universityId}`, views };
                        }
                    })
            );

            console.log('Final topViewedArray:', topViewedArray);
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

            // Loop through each user to get their activityLogs
            for (const userDoc of usersSnapshot.docs) {
                const userId = userDoc.id;
                const userData = userDoc.data();
                const userName = userData.name || userData.email || `User ${userId}`;

                try {
                    // Get activityLogs subcollection for each user
                    const userActivityLogsCollection = collection(db, 'users', userId, 'activityLogs');
                    const userActivityLogsSnapshot = await getDocs(userActivityLogsCollection);

                    for (const activityDoc of userActivityLogsSnapshot.docs) {
                        const activity = activityDoc.data();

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
                                // Get university name from targetId
                                if (activity.targetId) {
                                    try {
                                        const universityDoc = await getDoc(doc(db, 'universities', activity.targetId));
                                        target = universityDoc.exists() ?
                                            universityDoc.data().name :
                                            `University ${activity.targetId}`;
                                    } catch (error) {
                                        target = `University ${activity.targetId}`;
                                    }
                                } else {
                                    target = 'Unknown University';
                                }
                                break;
                            case 'apply':
                                activityType = 'Applied';
                                // Get university name from targetId
                                if (activity.targetId) {
                                    try {
                                        const universityDoc = await getDoc(doc(db, 'universities', activity.targetId));
                                        target = universityDoc.exists() ?
                                            universityDoc.data().name :
                                            `University ${activity.targetId}`;
                                    } catch (error) {
                                        target = `University ${activity.targetId}`;
                                    }
                                } else {
                                    target = 'Unknown University';
                                }
                                break;
                            case 'bookmark':
                                activityType = 'Bookmarked';
                                // Get university name from targetId
                                if (activity.targetId) {
                                    try {
                                        const universityDoc = await getDoc(doc(db, 'universities', activity.targetId));
                                        target = universityDoc.exists() ?
                                            universityDoc.data().name :
                                            `University ${activity.targetId}`;
                                    } catch (error) {
                                        target = `University ${activity.targetId}`;
                                    }
                                } else {
                                    target = 'Unknown University';
                                }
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
                            } catch (error) {
                                console.error('Error formatting timestamp:', error);
                            }
                        }

                        activities.push({
                            id: `${userId}_${activityDoc.id}`,
                            user: userName,
                            activity: activityType,
                            target: target,
                            timestamp: timeString,
                            activityTimestamp: activity.timestamp // Keep original timestamp for sorting
                        });
                    }
                } catch (error) {
                    console.error(`Error loading activity logs for user ${userId}:`, error);
                    // Continue with next user even if this one fails
                }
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