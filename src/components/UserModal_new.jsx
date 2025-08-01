import { useState, useEffect } from 'react';
import { collection, getDocs, doc, getDoc, query, orderBy, limit } from 'firebase/firestore';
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
    FaSpinner
} from 'react-icons/fa';

const UserModal = ({ isOpen, onClose, user }) => {
    const [activeTab, setActiveTab] = useState('details');
    const [applications, setApplications] = useState([]);
    const [bookmarks, setBookmarks] = useState([]);
    const [activities, setActivities] = useState([]);
    const [_loading, _setLoading] = useState(false);

    // Fetch data from subcollections when modal opens or user changes
    useEffect(() => {
        if (!isOpen || !user?.id) return;

        const fetchUserData = async () => {
            _setLoading(true);
            try {
                // Fetch based on active tab to optimize performance
                if (activeTab === 'applications') {
                    await fetchApplications();
                } else if (activeTab === 'preferences') {
                    await fetchBookmarks();
                } else if (activeTab === 'activities') {
                    await fetchActivities();
                }
            } catch (err) {
                console.error('Error fetching user data:', err);
            } finally {
                _setLoading(false);
            }
        };

        fetchUserData();
    }, [isOpen, user?.id, activeTab]);

    if (!isOpen || !user) return null;

    const fetchApplications = async () => {
        try {
            const applicationsRef = collection(db, 'users', user.id, 'applicationStatus');
            const snapshot = await getDocs(applicationsRef);
            
            const applicationsData = snapshot.docs.map(doc => ({
                id: doc.id,
                universityId: doc.id,
                ...doc.data()
            }));
            
            setApplications(applicationsData);
        } catch (err) {
            console.error('Error fetching applications:', err);
            setApplications([]);
        }
    };

    const fetchBookmarks = async () => {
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
            
            setBookmarks(allBookmarks);
        } catch (err) {
            console.error('Error fetching bookmarks:', err);
            setBookmarks([]);
        }
    };

    const fetchActivities = async () => {
        try {
            const activitiesRef = collection(db, 'users', user.id, 'activityLogs');
            const activitiesQuery = query(
                activitiesRef,
                orderBy('timestamp', 'desc'),
                limit(20)
            );
            const snapshot = await getDocs(activitiesQuery);
            
            const activitiesData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            setActivities(activitiesData);
        } catch (err) {
            console.error('Error fetching activities:', err);
            setActivities([]);
        }
    };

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
        } catch (err) {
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
                return (
                    <div className="space-y-4">
                        <h4 className="font-semibold text-gray-800">Recent Activity Logs</h4>
                        {activitiesList.length === 0 ? (
                            <div className="text-center py-8">
                                <FaHistory className="text-4xl text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500">No activity logs found</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {activitiesList.map((activity, index) => (
                                    <div key={index} className="border border-gray-200 rounded-lg p-4">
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
                        )}
                    </div>
                );
            }

            default:
                return null;
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-full bg-blue-500 flex items-center justify-center">
                            <FaUser className="text-white text-lg" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-800">
                                {user.name || 'No Name'}
                            </h3>
                            <p className="text-gray-600">{user.email}</p>
                            <p className="text-sm text-gray-500">{formatFullAddress()}</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <FaTimes className="text-xl" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200">
                    <nav className="flex space-x-8 px-6">
                        <button
                            onClick={() => setActiveTab('details')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                activeTab === 'details'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <FaUser className="inline mr-2" />
                            Details
                        </button>
                        <button
                            onClick={() => setActiveTab('applications')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                activeTab === 'applications'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <FaFileAlt className="inline mr-2" />
                            Applications ({getApplicationStatus().length})
                        </button>
                        <button
                            onClick={() => setActiveTab('preferences')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                activeTab === 'preferences'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <FaBookmark className="inline mr-2" />
                            Bookmarks ({getPreferences().length})
                        </button>
                        <button
                            onClick={() => setActiveTab('activities')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                activeTab === 'activities'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <FaHistory className="inline mr-2" />
                            Activities ({getActivityLogs().length})
                        </button>
                    </nav>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                    {renderTabContent()}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                    <div className="flex justify-end">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserModal;
