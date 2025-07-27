import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { doc, getDoc, updateDoc, collection, getDocs, query, orderBy, limit, where, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { createNotification } from '../services/NotificationService';
import { 
    FaUser, 
    FaEnvelope, 
    FaMapMarkerAlt, 
    FaFlag, 
    FaCity, 
    FaGlobe, 
    FaUserTag, 
    FaCalendar, 
    FaToggleOn, 
    FaToggleOff, 
    FaHistory, 
    FaEdit, 
    FaSave, 
    FaTimes,
    FaChevronDown,
    FaChevronUp,
    FaPhone,
    FaBirthdayCake,
    FaCheckCircle,
    FaUsers,
    FaChild,
    FaUniversity,
    FaGraduationCap,
    FaShare,
    FaLink
} from 'react-icons/fa';
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from 'motion/react';
import ChildSelector from '../components/ChildSelector';

const DashboardParent = () => {
    const { currentUser, loading: authLoading } = useAuth();
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const [editData, setEditData] = useState({});
    const [selectedChild, setSelectedChild] = useState(null);
    const [childConnectionStatus, setChildConnectionStatus] = useState(null);
    const [availableChildren, setAvailableChildren] = useState([]);
    const [expandedSections, setExpandedSections] = useState({
        basicInfo: true,
        childSelector: true,
        selectedChild: true
    });
    const [recentActivities, setRecentActivities] = useState([]);
    const [successMessage, setSuccessMessage] = useState('');

    const handleChildSelect = async (child) => {
        setSelectedChild(child);
        // Check connection status
        await checkConnectionStatus(child.uid);
    };

    // Check connection status with selected child
    const checkConnectionStatus = async (childId) => {
        try {
            const connectionsRef = collection(db, 'parent_student_connections');
            const q = query(
                connectionsRef,
                where('parentId', '==', currentUser.uid),
                where('studentId', '==', childId)
            );
            const snapshot = await getDocs(q);
            
            if (!snapshot.empty) {
                const connectionDoc = snapshot.docs[0];
                setChildConnectionStatus(connectionDoc.data().status);
            } else {
                setChildConnectionStatus(null);
            }
        } catch (error) {
            console.error('Error checking connection status:', error);
        }
    };

    // Send connection request to child
    const sendConnectionRequest = async () => {
        if (!selectedChild) return;

        try {
            // Create connection request
            const connectionData = {
                parentId: currentUser.uid,
                parentName: userData.name || userData.email,
                studentId: selectedChild.uid,
                studentName: selectedChild.name || selectedChild.email,
                status: 'pending',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            };

            await addDoc(collection(db, 'parent_student_connections'), connectionData);

            // Send notification to student
            await createNotification(
                selectedChild.uid,
                'parent_request',
                'Parent Connection Request',
                `${userData.name || userData.email} wants to connect with you as your parent to help track your educational progress.`,
                {
                    parentId: currentUser.uid,
                    parentName: userData.name || userData.email
                }
            );

            setChildConnectionStatus('pending');
            alert('Connection request sent to student!');
        } catch (error) {
            console.error('Error sending connection request:', error);
            alert('Failed to send connection request');
        }
    };
    };

    // Load available children (students)
    useEffect(() => {
        const loadAvailableChildren = async () => {
            try {
                const usersRef = collection(db, 'users');
                const q = query(usersRef, where('role', '==', 'student'));
                const snapshot = await getDocs(q);
                
                const children = snapshot.docs.map(doc => ({
                    uid: doc.id,
                    ...doc.data()
                }));
                
                setAvailableChildren(children);
            } catch (error) {
                console.error('Error loading children:', error);
            }
        };

        if (currentUser && !authLoading) {
            loadAvailableChildren();
        }
    }, [currentUser, authLoading]);

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                setLoading(true);
                const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
                
                if (userDoc.exists()) {
                    const data = userDoc.data();
                    setUserData(data);
                    setEditData(data);
                    
                    // Get recent activities (limit 5)
                    const activityLogsRef = collection(db, 'users', currentUser.uid, 'activityLogs');
                    const recentActivitiesQuery = query(
                        activityLogsRef,
                        orderBy('timestamp', 'desc'),
                        limit(5)
                    );
                    const recentActivitiesSnapshot = await getDocs(recentActivitiesQuery);
                    const activities = recentActivitiesSnapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    }));
                    
                    setRecentActivities(activities);
                }
            } catch (error) {
                console.error('Error fetching user data:', error);
            } finally {
                setLoading(false);
            }
        };

        if (currentUser && !authLoading) {
            fetchUserData();
        }
    }, [currentUser, authLoading]);

    const handleSaveProfile = async () => {
        try {
            await updateDoc(doc(db, 'users', currentUser.uid), editData);
            setUserData(editData);
            setEditMode(false);
            setSuccessMessage('Profile updated successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (error) {
            console.error('Error updating profile:', error);
            alert('Error updating profile. Please try again.');
        }
    };

    const handleEdit = () => {
        setEditMode(true);
        setEditData({ ...userData });
    };

    const handleCancel = () => {
        setEditMode(false);
        setEditData({ ...userData });
        setSuccessMessage('');
    };

    const handleSave = async () => {
        try {
            await updateDoc(doc(db, 'users', currentUser.uid), editData);
            setUserData(editData);
            setEditMode(false);
            setSuccessMessage('Profile updated successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (error) {
            console.error('Error updating profile:', error);
            alert('Error updating profile. Please try again.');
        }
    };

    const handleInputChange = (field, value) => {
        if (field.includes('.')) {
            const [parent, child] = field.split('.');
            setEditData(prev => ({
                ...prev,
                [parent]: {
                    ...prev[parent],
                    [child]: value
                }
            }));
        } else {
            setEditData(prev => ({
                ...prev,
                [field]: value
            }));
        }
    };

    const toggleSection = (section) => {
        setExpandedSections(prev => ({
            ...prev,
            [section]: !prev[section]
        }));
    };

    const calculateProfileCompletion = () => {
        if (!userData) return 0;
        
        const fields = [
            userData.name,
            userData.phone,
            userData.dateOfBirth,
            userData.country,
            userData.province,
            userData.city,
            userData.district,
            userData.childrenInfo?.childName,
            userData.childrenInfo?.childAge,
            userData.childrenInfo?.childEducationLevel
        ];
        
        const completedFields = fields.filter(field => field && field.trim() !== '').length;
        return Math.round((completedFields / fields.length) * 100);
    };

    const formatDate = (date) => {
        if (!date) return 'Not specified';
        if (date.toDate) {
            return date.toDate().toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const getApplicationStatus = () => {
        if (!userData?.applicationStatus || typeof userData.applicationStatus !== 'object') {
            return [];
        }
        return Object.entries(userData.applicationStatus).map(([universityId, status]) => ({
            universityId,
            status,
            ...status
        }));
    };

    const getPreferences = () => {
        if (!userData?.preferences || !Array.isArray(userData.preferences)) {
            return [];
        }
        return userData.preferences;
    };

    const formatActivityType = (type) => {
        const typeMap = {
            'view_profile': 'Viewed Profile',
            'apply': 'Application Submitted',
            'bookmark': 'Bookmarked',
            'search': 'Searched',
            'login': 'Logged In',
            'signup': 'Signed Up'
        };
        return typeMap[type] || type;
    };

    const renderProfileTab = () => {
        if (authLoading || loading) {
            return (
                <div className="min-h-screen flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            );
        }

        if (!currentUser) {
            return (
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">Please log in to access your dashboard</h2>
                        <p className="text-gray-600">You need to be logged in to view your profile and manage your data.</p>
                    </div>
                </div>
            );
        }

        const profileCompletion = calculateProfileCompletion();
        
        return (
            <div className="space-y-6">
                {/* Profile Completion Card */}
                <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl shadow-lg p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-xl font-bold mb-2">Profile Completion</h3>
                            <p className="text-purple-100">Complete your profile to better support your child's education</p>
                        </div>
                        <div className="text-right">
                            <div className="text-3xl font-bold">{profileCompletion}%</div>
                            <div className="w-20 bg-purple-300 rounded-full h-2 mt-2">
                                <div 
                                    className="bg-white h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${profileCompletion}%` }}
                                ></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Success Message */}
                {successMessage && (
                    <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg">
                        <div className="flex items-center">
                            <FaCheckCircle className="mr-2" />
                            {successMessage}
                        </div>
                    </div>
                )}

                {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Applications Tracked</p>
                            <p className="text-3xl font-bold text-blue-600">{stats.totalApplications}</p>
                        </div>
                        <FaFileAlt className="w-8 h-8 text-blue-500" />
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Bookmarked Universities</p>
                            <p className="text-3xl font-bold text-purple-600">{stats.totalBookmarks}</p>
                        </div>
                        <FaBookmark className="w-8 h-8 text-purple-500" />
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Total Activities</p>
                            <p className="text-3xl font-bold text-green-600">{stats.totalActivities}</p>
                        </div>
                        <FaHistory className="w-8 h-8 text-green-500" />
                    </div>
                </div>
            </div>

            {/* Basic Information Section */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                        <button
                            onClick={() => toggleSection('basicInfo')}
                            className="flex items-center gap-3"
                        >
                            <h3 className="text-xl font-bold text-gray-800">Basic Information</h3>
                            {expandedSections.basicInfo ? <FaChevronUp /> : <FaChevronDown />}
                        </button>
                        <div className="flex gap-2">
                            {editMode ? (
                                <>
                                    <button
                                        onClick={handleSave}
                                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
                                    >
                                        <FaSave />
                                        Save
                                    </button>
                                    <button
                                        onClick={handleCancel}
                                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
                                    >
                                        <FaTimes />
                                        Cancel
                                    </button>
                                </>
                            ) : (
                                <button
                                    onClick={handleEdit}
                                    className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-medium hover:bg-blue-200 transition-colors"
                                >
                                    <FaEdit />
                                    Edit Profile
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <AnimatePresence>
                    {expandedSections.basicInfo && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                        >
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Name */}
                                <div className="flex items-center gap-3">
                                    <FaUser className="text-purple-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Full Name</label>
                                        {editMode ? (
                                            <input
                                                type="text"
                                                value={editData.name || ''}
                                                onChange={(e) => handleInputChange('name', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.name || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Email */}
                                <div className="flex items-center gap-3">
                                    <FaEnvelope className="text-purple-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Email</label>
                                        <p className="font-medium text-gray-800">{currentUser?.email}</p>
                                        <p className="text-xs text-gray-400">Email cannot be changed</p>
                                    </div>
                                </div>

                                {/* Phone */}
                                <div className="flex items-center gap-3">
                                    <FaPhone className="text-purple-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Phone Number</label>
                                        {editMode ? (
                                            <input
                                                type="tel"
                                                value={editData.phone || ''}
                                                onChange={(e) => handleInputChange('phone', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.phone || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Date of Birth */}
                                <div className="flex items-center gap-3">
                                    <FaBirthdayCake className="text-purple-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Date of Birth</label>
                                        {editMode ? (
                                            <input
                                                type="date"
                                                value={editData.dateOfBirth || ''}
                                                onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.dateOfBirth || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Role */}
                                <div className="flex items-center gap-3">
                                    <FaUserTag className="text-purple-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Role</label>
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                            Parent
                                        </span>
                                    </div>
                                </div>

                                {/* Status */}
                                <div className="flex items-center gap-3">
                                    {userData?.status === 'active' ? <FaToggleOn className="text-green-500 w-5 h-5" /> : <FaToggleOff className="text-red-500 w-5 h-5" />}
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Account Status</label>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                            userData?.status === 'active'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-red-100 text-red-800'
                                        }`}>
                                            {userData?.status === 'active' ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                </div>

                                {/* Signup Date */}
                                <div className="flex items-center gap-3 md:col-span-2">
                                    <FaCalendar className="text-purple-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Member Since</label>
                                        <p className="font-medium text-gray-800">{formatDate(userData?.signupDate || userData?.createdAt)}</p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Children Information Section */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                    <button
                        onClick={() => toggleSection('childrenInfo')}
                        className="flex items-center gap-3"
                    >
                        <FaChild className="text-purple-500 w-6 h-6" />
                        <h3 className="text-xl font-bold text-gray-800">Children Information</h3>
                        {expandedSections.childrenInfo ? <FaChevronUp /> : <FaChevronDown />}
                    </button>
                </div>

                <AnimatePresence>
                    {expandedSections.childrenInfo && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                        >
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Child Name */}
                                <div className="flex items-center gap-3">
                                    <FaChild className="text-purple-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Child's Name</label>
                                        {editMode ? (
                                            <input
                                                type="text"
                                                value={editData.childrenInfo?.childName || ''}
                                                onChange={(e) => handleInputChange('childrenInfo.childName', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.childrenInfo?.childName || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Child Age */}
                                <div className="flex items-center gap-3">
                                    <FaBirthdayCake className="text-purple-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Child's Age</label>
                                        {editMode ? (
                                            <input
                                                type="number"
                                                value={editData.childrenInfo?.childAge || ''}
                                                onChange={(e) => handleInputChange('childrenInfo.childAge', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.childrenInfo?.childAge || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Child Education Level */}
                                <div className="flex items-center gap-3 md:col-span-2">
                                    <FaGraduationCap className="text-purple-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Child's Education Level</label>
                                        {editMode ? (
                                            <select
                                                value={editData.childrenInfo?.childEducationLevel || ''}
                                                onChange={(e) => handleInputChange('childrenInfo.childEducationLevel', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            >
                                                <option value="">Select Education Level</option>
                                                <option value="elementary">Elementary School</option>
                                                <option value="middle">Middle School</option>
                                                <option value="high">High School</option>
                                                <option value="undergraduate">Undergraduate</option>
                                                <option value="graduate">Graduate</option>
                                                <option value="postgraduate">Postgraduate</option>
                                            </select>
                                        ) : (
                                            <p className="font-medium text-gray-800">
                                                {userData?.childrenInfo?.childEducationLevel?.replace(/^\w/, c => c.toUpperCase()) || 'Not specified'}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Save Button for Edit Mode */}
            {editMode && (
                <div className="flex justify-end">
                    <button
                        onClick={handleSaveProfile}
                        className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors"
                    >
                        <FaSave />
                        Save Changes
                    </button>
                </div>
            )}
        </div>
    );

    const renderApplicationsTab = () => {
        const applications = getApplicationStatus();
        
        return (
            <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-lg border border-gray-200">
                    <div className="p-6 border-b border-gray-200">
                        <h3 className="text-xl font-bold text-gray-800">Tracked Applications ({applications.length})</h3>
                        <p className="text-gray-600 mt-1">Applications you're tracking for your child</p>
                    </div>
                    <div className="p-6">
                        {applications.length > 0 ? (
                            <div className="space-y-4">
                                {applications.map((app, index) => (
                                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h4 className="font-semibold text-gray-800">University ID: {app.universityId}</h4>
                                                <p className="text-sm text-gray-600">Applied on: {formatDate(app.appliedDate)}</p>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                                app.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                'bg-yellow-100 text-yellow-800'
                                            }`}>
                                                {app.status || 'Pending'}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <FaFileAlt className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500">No applications found</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    const renderBookmarksTab = () => {
        const bookmarks = getPreferences();
        
        return (
            <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-lg border border-gray-200">
                    <div className="p-6 border-b border-gray-200">
                        <h3 className="text-xl font-bold text-gray-800">Bookmarked Universities ({bookmarks.length})</h3>
                        <p className="text-gray-600 mt-1">Universities you've saved for your child</p>
                    </div>
                    <div className="p-6">
                        {bookmarks.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {bookmarks.map((bookmark, index) => (
                                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                                        <div className="flex items-center gap-3">
                                            <FaUniversity className="text-purple-500 w-5 h-5" />
                                            <div>
                                                <h4 className="font-semibold text-gray-800">{bookmark.name || `University ${bookmark.id}`}</h4>
                                                <p className="text-sm text-gray-600">ID: {bookmark.id || bookmark}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <FaBookmark className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500">No bookmarks found</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    const renderActivityTab = () => {
        return (
            <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-lg border border-gray-200">
                    <div className="p-6 border-b border-gray-200">
                        <h3 className="text-xl font-bold text-gray-800">Recent Activities ({recentActivities.length})</h3>
                    </div>
                    <div className="p-6">
                        {recentActivities.length > 0 ? (
                            <div className="space-y-4">
                                {recentActivities.map((activity, index) => (
                                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <FaHistory className="text-purple-500 w-5 h-5" />
                                                <div>
                                                    <h4 className="font-semibold text-gray-800">{formatActivityType(activity.type)}</h4>
                                                    <p className="text-sm text-gray-600">
                                                        {activity.details || activity.targetId || 'No details available'}
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="text-sm text-gray-500">
                                                {formatDate(activity.timestamp)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <FaHistory className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500">No recent activities found</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="bg-white shadow-sm border-b border-gray-200">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Parent Dashboard</h1>
                            <p className="text-gray-600 mt-1">Support your child's educational journey</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaUsers className="w-8 h-8 text-purple-500" />
                            <div>
                                <p className="font-semibold text-gray-800">{userData?.name || 'Parent'}</p>
                                <p className="text-sm text-gray-600">Parent</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-8">
                {/* Profile Section */}
                {renderProfileTab()}

                {/* Child Selector Section */}
                <div className="mt-8">
                    <ChildSelector 
                        onChildSelect={handleChildSelect}
                        selectedChild={selectedChild}
                        connectionStatus={childConnectionStatus}
                        currentUser={currentUser}
                        onSendRequest={sendConnectionRequest}
                    />
                </div>

                {/* Connected Child Information */}
                {selectedChild && childConnectionStatus === 'approved' && (
                    <div className="mt-8 bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                        <h3 className="text-xl font-bold text-gray-800 mb-4">
                            Connected with {selectedChild.name}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <h4 className="text-lg font-semibold text-gray-700">Child's Universities</h4>
                                <p className="text-gray-600">Universities shared by your child will appear here</p>
                            </div>
                            <div className="space-y-4">
                                <h4 className="text-lg font-semibold text-gray-700">Child's Scholarships</h4>
                                <p className="text-gray-600">Scholarships shared by your child will appear here</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DashboardParent;
