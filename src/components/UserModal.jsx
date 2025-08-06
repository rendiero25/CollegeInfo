import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { collection, getDocs, doc, getDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import {
    FaTimes,
    FaUser,
    FaEnvelope,
    FaGlobe,
    FaUserTag,
    FaToggleOn,
    FaToggleOff,
    FaFileAlt,
    FaBookmark,
    FaHistory,
    FaCog,
    FaCalendar,
    FaMapMarkerAlt,
    FaCity,
    FaFlag,
    FaSpinner,
    FaChevronLeft,
    FaChevronRight
} from 'react-icons/fa';

const UserModal = ({ isOpen, onClose, user }) => {
    const [activeTab, setActiveTab] = useState('details');
    const [applications, setApplications] = useState([]);
    const [bookmarks, setBookmarks] = useState([]);
    const [activities, setActivities] = useState([]);
    const [_loading, _setLoading] = useState(false);
    
    // Pagination state for activities
    const [activitiesCurrentPage, setActivitiesCurrentPage] = useState(1);
    const ACTIVITIES_PER_PAGE = 20;

    const fetchApplications = useCallback(async () => {
        if (!user?.id) return;
        console.log('Fetching applications for user:', user.id);
        try {
            const applicationsRef = collection(db, 'users', user.id, 'applicationStatus');
            const snapshot = await getDocs(applicationsRef);
            
            const applicationsData = snapshot.docs.map(doc => ({
                id: doc.id,
                universityId: doc.id,
                ...doc.data()
            }));
            
            console.log('Applications found:', applicationsData.length);
            setApplications(applicationsData);
        } catch (err) {
            console.error('Error fetching applications:', err);
            setApplications([]);
        }
    }, [user?.id]);

    const fetchBookmarks = useCallback(async () => {
        if (!user?.id) return;
        console.log('Fetching bookmarks for user:', user.id);
        try {
            // Fetch university bookmarks
            const univBookmarkRef = doc(db, 'users', user.id, 'bookmark', 'bmUniv');
            const univBookmarkDoc = await getDoc(univBookmarkRef);
            
            // Fetch scholarship bookmarks
            const scholBookmarkRef = doc(db, 'users', user.id, 'bookmark', 'bmScho');
            const scholBookmarkDoc = await getDoc(scholBookmarkRef);
            
            const allBookmarks = [];
            
            if (univBookmarkDoc.exists()) {
                const univData = univBookmarkDoc.data();
                if (univData.universities && Array.isArray(univData.universities)) {
                    allBookmarks.push(...univData.universities.map(b => ({ ...b, type: 'university' })));
                }
            }
            
            if (scholBookmarkDoc.exists()) {
                const scholData = scholBookmarkDoc.data();
                if (scholData.scholarships && Array.isArray(scholData.scholarships)) {
                    allBookmarks.push(...scholData.scholarships.map(b => ({ ...b, type: 'scholarship' })));
                }
            }
            
            console.log('Bookmarks found:', allBookmarks.length);
            setBookmarks(allBookmarks);
        } catch (err) {
            console.error('Error fetching bookmarks:', err);
            setBookmarks([]);
        }
    }, [user?.id]);

    const fetchActivities = useCallback(async () => {
        if (!user?.id) return;
        console.log('Fetching activities for user:', user.id);
        try {
            const activitiesRef = collection(db, 'users', user.id, 'activityLogs');
            const activitiesQuery = query(
                activitiesRef,
                orderBy('timestamp', 'desc')
                // Removed limit to fetch all activities for pagination
            );
            const snapshot = await getDocs(activitiesQuery);
            
            const activitiesData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            console.log('Activities found:', activitiesData.length);
            setActivities(activitiesData);
            // Reset to first page when new data is loaded
            setActivitiesCurrentPage(1);
        } catch (err) {
            console.error('Error fetching activities:', err);
            setActivities([]);
        }
    }, [user?.id]);

    // Fetch all data when modal opens to show correct counts immediately
    useEffect(() => {
        if (!isOpen || !user?.id) return;

        console.log('UserModal opened for user:', user.id);
        
        // Reset all data when user changes to prevent showing stale data
        setApplications([]);
        setBookmarks([]);
        setActivities([]);
        setActivitiesCurrentPage(1);

        const fetchAllUserData = async () => {
            _setLoading(true);
            try {
                // Fetch all data at once to show correct tab counts
                await Promise.all([
                    fetchApplications(),
                    fetchBookmarks(),
                    fetchActivities()
                ]);
                console.log('All user data fetched successfully');
            } catch (err) {
                console.error('Error fetching user data:', err);
            } finally {
                _setLoading(false);
            }
        };

        fetchAllUserData();
    }, [isOpen, user?.id, fetchApplications, fetchBookmarks, fetchActivities]);

    if (!isOpen || !user) return null;

    const formatDate = (date) => {
        if (!date) return 'Unknown';

        try {
            const dateObj = date.toDate ? date.toDate() : new Date(date);
            return dateObj.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch {
            return 'Invalid Date';
        }
    };

    const getApplicationStatus = () => {
        return applications;
    };

    const getPreferences = () => {
        return bookmarks;
    };

    const getActivityLogs = () => {
        return activities;
    };

    // Pagination helper functions for activities
    const getPaginatedActivities = () => {
        const startIndex = (activitiesCurrentPage - 1) * ACTIVITIES_PER_PAGE;
        const endIndex = startIndex + ACTIVITIES_PER_PAGE;
        return activities.slice(startIndex, endIndex);
    };

    const getActivitiesTotalPages = () => {
        return Math.ceil(activities.length / ACTIVITIES_PER_PAGE);
    };

    const handleActivitiesPageChange = (newPage) => {
        setActivitiesCurrentPage(newPage);
    };

    const formatFullAddress = () => {
        const address = user.address || {};
        const addressParts = [
            address.district,
            address.city,
            address.province,
            address.country
        ].filter(Boolean);

        return addressParts.length > 0 ? addressParts.join(', ') : 'Address not provided';
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'details': {
                return (
                    <div className="space-y-6">
                        {/* Basic Information */}
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h4 className="font-semibold text-gray-800 mb-3">Basic Information</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex items-center gap-3">
                                    <FaUser className="text-blue-500" />
                                    <div>
                                        <p className="text-sm text-gray-500">Name</p>
                                        <p className="font-medium">{user.name || 'No Name'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <FaEnvelope className="text-blue-500" />
                                    <div>
                                        <p className="text-sm text-gray-500">Email</p>
                                        <p className="font-medium">{user.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <FaUserTag className="text-blue-500" />
                                    <div>
                                        <p className="text-sm text-gray-500">Role</p>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                            user.role === 'student'
                                                ? 'bg-blue-100 text-blue-800'
                                                : 'bg-purple-100 text-purple-800'
                                        }`}>
                                            {user.role === 'student' ? 'Student' : 'Parent'}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    {user.status === 'active' ? <FaToggleOn className="text-green-500" /> : <FaToggleOff className="text-red-500" />}
                                    <div>
                                        <p className="text-sm text-gray-500">Status</p>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                            user.status === 'active'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-red-100 text-red-800'
                                        }`}>
                                            {user.status === 'active' ? 'Active' : 'Banned'}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <FaCalendar className="text-blue-500" />
                                    <div>
                                        <p className="text-sm text-gray-500">Signup Date</p>
                                        <p className="font-medium">{formatDate(user.signupDate || user.createdAt)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Address Information */}
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h4 className="font-semibold text-gray-800 mb-3">Address Information</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex items-center gap-3">
                                    <FaFlag className="text-blue-500" />
                                    <div>
                                        <p className="text-sm text-gray-500">Country</p>
                                        <p className="font-medium">{user.country || 'Not specified'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <FaMapMarkerAlt className="text-blue-500" />
                                    <div>
                                        <p className="text-sm text-gray-500">Province/State</p>
                                        <p className="font-medium">{user.province || 'Not specified'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <FaCity className="text-blue-500" />
                                    <div>
                                        <p className="text-sm text-gray-500">City</p>
                                        <p className="font-medium">{user.city || 'Not specified'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <FaMapMarkerAlt className="text-blue-500" />
                                    <div>
                                        <p className="text-sm text-gray-500">District</p>
                                        <p className="font-medium">{user.district || 'Not specified'}</p>
                                    </div>
                                </div>
                                <div className="col-span-2">
                                    <div className="flex items-start gap-3">
                                        <FaGlobe className="text-blue-500 mt-1" />
                                        <div>
                                            <p className="text-sm text-gray-500">Full Address</p>
                                            <p className="font-medium">{formatFullAddress()}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Statistics */}
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h4 className="font-semibold text-gray-800 mb-3">Statistics</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="text-center p-3 bg-white rounded-lg">
                                    <FaFileAlt className="text-2xl text-blue-500 mx-auto mb-2" />
                                    <p className="text-2xl font-bold text-gray-800">
                                        {getApplicationStatus().length}
                                    </p>
                                    <p className="text-sm text-gray-500">Applications</p>
                                </div>
                                <div className="text-center p-3 bg-white rounded-lg">
                                    <FaBookmark className="text-2xl text-purple-500 mx-auto mb-2" />
                                    <p className="text-2xl font-bold text-gray-800">
                                        {getPreferences().length}
                                    </p>
                                    <p className="text-sm text-gray-500">Bookmarks</p>
                                </div>
                                <div className="text-center p-3 bg-white rounded-lg">
                                    <FaHistory className="text-2xl text-green-500 mx-auto mb-2" />
                                    <p className="text-2xl font-bold text-gray-800">
                                        {getActivityLogs().length}
                                    </p>
                                    <p className="text-sm text-gray-500">Activities</p>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            }

            case 'applications': {
                const applicationsList = getApplicationStatus();
                return (
                    <div className="space-y-4">
                        <h4 className="font-semibold text-gray-800">Application Status</h4>
                        {applicationsList.length === 0 ? (
                            <div className="text-center py-8">
                                <FaFileAlt className="text-4xl text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500">No applications found</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {applicationsList.map((app, index) => (
                                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <h5 className="font-medium text-gray-800">
                                                    {app.universityName || `University ${app.universityId}`}
                                                </h5>
                                                <p className="text-sm text-gray-500">
                                                    University ID: {app.universityId}
                                                </p>
                                            </div>
                                            <span className={`px-2 py-1 text-xs rounded-full ${
                                                app.status === 'accepted' ? 'bg-green-100 text-green-800' :
                                                    app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                        app.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                            'bg-gray-100 text-gray-800'
                                            }`}>
                                                {app.status || 'Unknown'}
                                            </span>
                                        </div>
                                        {app.appliedAt && (
                                            <p className="text-sm text-gray-500">
                                                Applied: {formatDate(app.appliedAt)}
                                            </p>
                                        )}
                                        {app.updatedAt && (
                                            <p className="text-sm text-gray-500">
                                                Updated: {formatDate(app.updatedAt)}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                );
            }

            case 'preferences': {
                const preferencesList = getPreferences();
                return (
                    <div className="space-y-4">
                        <h4 className="font-semibold text-gray-800">Bookmarks & Preferences</h4>
                        {preferencesList.length === 0 ? (
                            <div className="text-center py-8">
                                <FaBookmark className="text-4xl text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500">No bookmarks found</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {preferencesList.map((pref, index) => (
                                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h5 className="font-medium text-gray-800">
                                                    {pref.name || `${pref.type} ${index + 1}`}
                                                </h5>
                                                <p className="text-sm text-gray-500">
                                                    Type: {pref.type === 'university' ? 'University' : 'Scholarship'}
                                                </p>
                                                {pref.country && (
                                                    <p className="text-sm text-gray-500">
                                                        Country: {pref.country}
                                                    </p>
                                                )}
                                                {pref.bookmarkedAt && (
                                                    <p className="text-sm text-gray-500">
                                                        Bookmarked: {formatDate(pref.bookmarkedAt)}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className={`px-2 py-1 text-xs rounded-full ${
                                                    pref.type === 'university' 
                                                        ? 'bg-blue-100 text-blue-800' 
                                                        : 'bg-purple-100 text-purple-800'
                                                }`}>
                                                    {pref.type === 'university' ? 'University' : 'Scholarship'}
                                                </span>
                                                <FaBookmark className="text-purple-500" />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                );
            }

            case 'activities': {
                const activitiesList = getActivityLogs();
                const paginatedActivities = getPaginatedActivities();
                const totalPages = getActivitiesTotalPages();
                const shouldShowPagination = activitiesList.length > ACTIVITIES_PER_PAGE;
                
                return (
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h4 className="font-semibold text-gray-800">Recent Activity Logs</h4>
                            {shouldShowPagination && (
                                <span className="text-sm text-gray-500">
                                    Showing {((activitiesCurrentPage - 1) * ACTIVITIES_PER_PAGE) + 1} - {Math.min(activitiesCurrentPage * ACTIVITIES_PER_PAGE, activitiesList.length)} of {activitiesList.length} activities
                                </span>
                            )}
                        </div>
                        
                        {activitiesList.length === 0 ? (
                            <div className="text-center py-8">
                                <FaHistory className="text-4xl text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500">No activity logs found</p>
                            </div>
                        ) : (
                            <>
                                <div className="space-y-3">
                                    {paginatedActivities.map((activity, index) => (
                                        <div key={activity.id || index} className="border border-gray-200 rounded-lg p-4">
                                            <div className="flex justify-between items-start">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <h5 className="font-medium text-gray-800">
                                                            {activity.type || 'Unknown Activity'}
                                                        </h5>
                                                        {activity.targetType && (
                                                            <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-600">
                                                                {activity.targetType}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-gray-600">
                                                        {activity.description || activity.target || activity.keyword || 'No description'}
                                                    </p>
                                                    {activity.targetId && (
                                                        <p className="text-xs text-gray-500">
                                                            Target ID: {activity.targetId}
                                                        </p>
                                                    )}
                                                    <p className="text-sm text-gray-500 mt-1">
                                                        {formatDate(activity.timestamp)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                
                                {/* Pagination Controls */}
                                {shouldShowPagination && (
                                    <div className="flex justify-center items-center gap-2 mt-6">
                                        <button
                                            onClick={() => handleActivitiesPageChange(activitiesCurrentPage - 1)}
                                            disabled={activitiesCurrentPage === 1}
                                            className="flex items-center gap-1 px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                        >
                                            <FaChevronLeft className="text-xs" />
                                            Previous
                                        </button>
                                        
                                        <div className="flex gap-1">
                                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
                                                <button
                                                    key={pageNum}
                                                    onClick={() => handleActivitiesPageChange(pageNum)}
                                                    className={`px-3 py-2 text-sm rounded-lg transition-colors ${
                                                        pageNum === activitiesCurrentPage
                                                            ? 'bg-blue-500 text-white'
                                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                    }`}
                                                >
                                                    {pageNum}
                                                </button>
                                            ))}
                                        </div>
                                        
                                        <button
                                            onClick={() => handleActivitiesPageChange(activitiesCurrentPage + 1)}
                                            disabled={activitiesCurrentPage === totalPages}
                                            className="flex items-center gap-1 px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                        >
                                            Next
                                            <FaChevronRight className="text-xs" />
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                );
            }

            default:
                return null;
        }
    };

    return createPortal(
        <div className="fixed inset-0 bg-black/80 bg-opacity-80 flex items-center justify-center p-4 z-[9999]">
            <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[95vh] overflow-hidden shadow-2xl transform transition-all duration-300 scale-100">
                {/* Header với background gradient */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-full bg-white bg-opacity-20 flex items-center justify-center">
                                <FaUser className="text-white text-xl" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-white">
                                    {user.name || 'No Name'}
                                </h2>
                                <p className="text-blue-100 text-sm">{user.email}</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-white hover:text-gray-200 transition-colors p-2 hover:bg-white hover:bg-opacity-20 rounded-full"
                        >
                            <FaTimes className="text-xl" />
                        </button>
                    </div>
                </div>

                {/* Content area yang scrollable */}
                <div className="overflow-y-auto max-h-[calc(95vh-5rem)]">
                    {/* Tabs */}
                    <div className="border-b border-gray-200 bg-gray-50 px-6 py-2">
                        <nav className="flex space-x-6">
                            <button
                                onClick={() => setActiveTab('details')}
                                className={`py-3 px-4 rounded-lg font-medium text-sm transition-colors ${
                                    activeTab === 'details'
                                        ? 'bg-blue-500 text-white'
                                        : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                                }`}
                            >
                                <FaUser className="inline mr-2" />
                                Details
                            </button>
                            <button
                                onClick={() => setActiveTab('applications')}
                                className={`py-3 px-4 rounded-lg font-medium text-sm transition-colors ${
                                    activeTab === 'applications'
                                        ? 'bg-blue-500 text-white'
                                        : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                                }`}
                            >
                                <FaFileAlt className="inline mr-2" />
                                Applications ({getApplicationStatus().length})
                            </button>
                            <button
                                onClick={() => setActiveTab('preferences')}
                                className={`py-3 px-4 rounded-lg font-medium text-sm transition-colors ${
                                    activeTab === 'preferences'
                                        ? 'bg-blue-500 text-white'
                                        : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                                }`}
                            >
                                <FaBookmark className="inline mr-2" />
                                Bookmarks ({getPreferences().length})
                            </button>
                            <button
                                onClick={() => setActiveTab('activities')}
                                className={`py-3 px-4 rounded-lg font-medium text-sm transition-colors ${
                                    activeTab === 'activities'
                                        ? 'bg-blue-500 text-white'
                                        : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                                }`}
                            >
                                <FaHistory className="inline mr-2" />
                                Activities ({getActivityLogs().length})
                            </button>
                        </nav>
                    </div>

                    {/* Content */}
                    <div className="p-8">
                        {renderTabContent()}
                        
                        {/* Footer buttons integrated into content */}
                        <div className="flex justify-end gap-3 pt-6 mt-6 border-t">
                            <button
                                onClick={onClose}
                                className="px-6 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 focus:ring-2 focus:ring-gray-400 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default UserModal;
