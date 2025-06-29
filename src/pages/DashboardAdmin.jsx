import { useState, useEffect } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { FaUniversity, FaGraduationCap, FaUsers, FaFileAlt, FaBookmark, FaCog, FaSearch, FaEye, FaRobot, FaDatabase } from 'react-icons/fa';
import {FaUser} from "react-icons/fa6";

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
    const [loading, setLoading] = useState(true);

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
            id: 'admin-settings',
            title: 'Admin Settings',
            path: '/admin/settings',
            icon: FaCog,
            component: 'admin-settings'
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
            // Get activity logs for chart data
            const activityLogsCollection = collection(db, 'activityLogs');
            const activityLogsSnapshot = await getDocs(activityLogsCollection);

            const searchKeywords = {};
            const universityViews = {};

            activityLogsSnapshot.docs.forEach(doc => {
                const activity = doc.data();

                // Count popular searches
                if (activity.type === 'search' && activity.keyword) {
                    searchKeywords[activity.keyword] = (searchKeywords[activity.keyword] || 0) + 1;
                }

                // Count university views
                if (activity.type === 'view_profile' && activity.universityId) {
                    universityViews[activity.universityId] = (universityViews[activity.universityId] || 0) + 1;
                }
            });

            // Process popular searches
            const popularSearchesArray = Object.entries(searchKeywords)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([keyword, count]) => ({ keyword, count }));

            setPopularSearches(popularSearchesArray);

            // Process top viewed campuses
            const topViewedArray = await Promise.all(
                Object.entries(universityViews)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 5)
                    .map(async ([universityId, views]) => {
                        try {
                            const universityDoc = await getDoc(doc(db, 'universities', universityId));
                            const universityName = universityDoc.exists() ?
                                universityDoc.data().name : `University ${universityId}`;
                            return { university: universityName, views };
                        } catch (error) {
                            console.error(`Error getting university ${universityId}:`, error);
                            return { university: `University ${universityId}`, views };
                        }
                    })
            );

            setTopViewedCampuses(topViewedArray);

        } catch (error) {
            console.error('Error loading chart data:', error);
            // Keep empty arrays if error occurs
        }
    };

    const loadRecentActivities = async () => {
        try {
            const activityLogsCollection = collection(db, 'activityLogs');
            const activityLogsSnapshot = await getDocs(activityLogsCollection);

            const activities = [];

            for (const activityDoc of activityLogsSnapshot.docs) {
                const activity = activityDoc.data();

                // Get user info
                let userName = 'Unknown User';
                if (activity.userId) {
                    try {
                        const userDoc = await getDoc(doc(db, 'users', activity.userId));
                        if (userDoc.exists()) {
                            const userData = userDoc.data();
                            userName = userData.name || userData.email || `User ${activity.userId}`;
                        }
                    } catch (error) {
                        console.error(`Error getting user ${activity.userId}:`, error);
                    }
                }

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
                        target = activity.universityName || `University ${activity.universityId}`;
                        break;
                    case 'apply':
                        activityType = 'Applied';
                        target = activity.universityName || `University ${activity.universityId}`;
                        break;
                    case 'bookmark':
                        activityType = 'Bookmarked';
                        target = activity.universityName || `University ${activity.universityId}`;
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
                    id: activityDoc.id,
                    user: userName,
                    activity: activityType,
                    target: target,
                    timestamp: timeString
                });
            }

            // Sort by most recent and take top 10
            activities.sort((a, b) => {
                // This is a simple sort, you might want to use actual timestamp
                return b.id.localeCompare(a.id);
            });

            setRecentActivities(activities.slice(0, 10));

        } catch (error) {
            console.error('Error loading recent activities:', error);
            // Keep empty array if error occurs
        }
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
                                {popularSearches.length === 0 && (
                                    <p className="text-center text-sm text-gray-500 mt-2">
                                        Chart will display search data when available
                                    </p>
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
                                <h3 className="text-lg font-semibold text-black">
                                    Recent Activity
                                    {recentActivities.length === 0 && (
                                        <span className="text-sm font-normal text-gray ml-2">(No activities yet)</span>
                                    )}
                                </h3>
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
                        </div>
                    </div>
                );
            case 'manage-universities':
                return (
                    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">Manage Universities</h2>
                        <p className="text-gray-600">University management content will be implemented here.</p>
                    </div>
                );
            case 'manage-scholarships':
                return (
                    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">Manage Scholarships</h2>
                        <p className="text-gray-600">Scholarship management content will be implemented here.</p>
                    </div>
                );
            case 'manage-users':
                return (
                    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">Manage Users</h2>
                        <p className="text-gray-600">User management content will be implemented here.</p>
                    </div>
                );
            case 'admin-settings':
                return (
                    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">Admin Settings</h2>
                        <p className="text-gray-600">Admin settings content will be implemented here.</p>
                    </div>
                );
            case 'recommendation-engine':
                return (
                    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">Recommendation Engine</h2>
                        <p className="text-gray-600">Recommendation engine content will be implemented here.</p>
                    </div>
                );
            case 'metadata-management':
                return (
                    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">Metadata Management</h2>
                        <p className="text-gray-600">Metadata management content will be implemented here.</p>
                    </div>
                );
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