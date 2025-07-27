import React, { useState, useEffect, useCallback } from 'react';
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
    FaLink,
    FaFileAlt,
    FaBookmark
} from 'react-icons/fa';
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
    const [expandedSections, setExpandedSections] = useState({
        basicInfo: true,
        childSelector: true,
        selectedChild: true
    });
    const [recentActivities, setRecentActivities] = useState([]);
    const [successMessage, setSuccessMessage] = useState('');
    const [notification, setNotification] = useState({ show: false, message: '', type: 'info' });

    // Notification handler for ChildSelector
    const showNotification = useCallback((message, type = 'info') => {
        setNotification({ show: true, message, type });
        
        // Auto hide after 5 seconds
        setTimeout(() => {
            setNotification({ show: false, message: '', type: 'info' });
        }, 5000);
    }, []);

    // Simple connection status check without loops
    const checkConnectionStatus = useCallback(async (childId) => {
        // Validate inputs before making query
        if (!currentUser?.uid || !childId) {
            console.warn('Cannot check connection status: missing currentUser or childId');
            setChildConnectionStatus(null);
            return;
        }

        // Use a static property to prevent concurrent calls for same child
        if (checkConnectionStatus._currentCheck === childId) {
            console.log('⏱️ Connection check already in progress for:', childId);
            return;
        }
        
        checkConnectionStatus._currentCheck = childId;

        try {
            console.log('🔍 Checking connection status for child:', childId);
            const connectionsRef = collection(db, 'parent_student_connections');
            const q = query(
                connectionsRef,
                where('parentId', '==', currentUser.uid),
                where('studentId', '==', childId)
            );
            const snapshot = await getDocs(q);
            
            if (!snapshot.empty) {
                const connectionDoc = snapshot.docs[0];
                const status = connectionDoc.data().status;
                console.log('✅ Connection status found:', status);
                setChildConnectionStatus(status);
            } else {
                console.log('ℹ️ No connection found for child');
                setChildConnectionStatus(null);
            }
        } catch (error) {
            console.error('❌ Error checking connection status:', error);
            setChildConnectionStatus(null);
        } finally {
            // Clear check flag
            checkConnectionStatus._currentCheck = null;
        }
    }, [currentUser?.uid]);

    // Handle child selection without loops
    const handleChildSelect = useCallback(async (child) => {
        console.log('👶 Child selection started:', child?.name || child?.email);
        console.log('👶 Raw child data received:', child);
        
        // Validate child data
        if (!child || (!child.uid && !child.id)) {
            console.warn('❌ Invalid child data:', child);
            return;
        }

        // Normalize child data
        const normalizedChild = {
            ...child,
            uid: child.uid || child.id,
            id: child.id || child.uid
        };

        console.log('✅ Child normalized:', normalizedChild);
        console.log('✅ Setting selected child:', normalizedChild.name || normalizedChild.email);
        setSelectedChild(normalizedChild);
        
        // Check connection status with debounce
        if (currentUser?.uid) {
            const childId = normalizedChild.uid || normalizedChild.id;
            if (childId) {
                // Use a small timeout to prevent immediate re-renders
                setTimeout(() => {
                    checkConnectionStatus(childId);
                }, 100);
            } else {
                console.warn('⚠️ No valid child ID found');
                setChildConnectionStatus(null);
            }
        } else {
            console.warn('⚠️ CurrentUser not available');
            setChildConnectionStatus(null);
        }
    }, [currentUser?.uid, checkConnectionStatus]);

    // Send connection request to child
    const sendConnectionRequest = useCallback(async () => {
        if (!selectedChild || !currentUser) {
            showNotification('Error: Please select a child first', 'error');
            return;
        }

        if (!currentUser || !currentUser.uid) {
            console.warn('Cannot send connection request: currentUser not available');
            return;
        }

        if (!userData) {
            console.warn('Cannot send connection request: user data not loaded');
            return;
        }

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
                'connection_request',
                'Parent Connection Request',
                `${userData.name || 'A parent'} wants to connect with you to support your educational journey.`,
                {
                    parentId: currentUser.uid,
                    parentName: userData.name || userData.email
                }
            );

            setChildConnectionStatus('pending');
            setSuccessMessage('Connection request sent successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (error) {
            console.error('Error sending connection request:', error);
            setSuccessMessage('Error sending connection request. Please try again.');
            setTimeout(() => setSuccessMessage(''), 3000);
        }
    }, [selectedChild, currentUser, userData, showNotification]);

    // Fetch user data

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
            userData.email,
            userData.phone,
            userData.dateOfBirth,
            userData.address?.street,
            userData.address?.city,
            userData.address?.state,
            userData.childrenInfo?.childEducationLevel
        ];
        
        const completedFields = fields.filter(field => field && field.toString().trim() !== '').length;
        return Math.round((completedFields / fields.length) * 100);
    };

    const getStats = () => {
        return {
            totalApplications: 0,
            totalBookmarks: 0,
            totalActivities: recentActivities.length
        };
    };

    const stats = getStats();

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
        <div className="min-h-screen bg-gray-50">
            {/* Toast Notification */}
            {notification.show && (
                <div className={`fixed top-20 right-6 z-50 px-6 py-3 rounded-lg shadow-lg flex items-center gap-3 animate-slide-in-right ${
                    notification.type === 'success' 
                        ? 'bg-green-500 text-white' 
                        : notification.type === 'error' 
                        ? 'bg-red-500 text-white' 
                        : 'bg-blue-500 text-white'
                }`}>
                    {notification.type === 'success' && <FaCheckCircle className="w-5 h-5" />}
                    {notification.type === 'error' && <FaTimes className="w-5 h-5" />}
                    {notification.type === 'info' && <FaUsers className="w-5 h-5" />}
                    <span className="font-medium">{notification.message}</span>
                    <button 
                        onClick={() => setNotification({ show: false, message: '', type: 'info' })}
                        className="ml-2 text-white hover:text-gray-200"
                    >
                        <FaTimes className="w-4 h-4" />
                    </button>
                </div>
            )}
            
            {/* Header */}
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
                {/* Profile Completion Card */}
                <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl shadow-lg p-6 text-white mb-8">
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
                    <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg mb-8">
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
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 mb-8">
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
                                            onClick={handleSaveProfile}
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
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="p-6"
                            >
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Basic Info Fields */}
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <FaUser className="text-purple-500 w-5 h-5" />
                                            <div className="flex-1">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                                {editMode ? (
                                                    <input
                                                        type="text"
                                                        value={editData.name || ''}
                                                        onChange={(e) => handleInputChange('name', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                                    />
                                                ) : (
                                                    <p className="font-medium text-gray-800">{userData?.name || 'Not specified'}</p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <FaEnvelope className="text-purple-500 w-5 h-5" />
                                            <div className="flex-1">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                                <p className="font-medium text-gray-800">{userData?.email || 'Not specified'}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <FaPhone className="text-purple-500 w-5 h-5" />
                                            <div className="flex-1">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                                {editMode ? (
                                                    <input
                                                        type="tel"
                                                        value={editData.phone || ''}
                                                        onChange={(e) => handleInputChange('phone', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                                    />
                                                ) : (
                                                    <p className="font-medium text-gray-800">{userData?.phone || 'Not specified'}</p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <FaBirthdayCake className="text-purple-500 w-5 h-5" />
                                            <div className="flex-1">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                                                {editMode ? (
                                                    <input
                                                        type="date"
                                                        value={editData.dateOfBirth || ''}
                                                        onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                                    />
                                                ) : (
                                                    <p className="font-medium text-gray-800">{userData?.dateOfBirth || 'Not specified'}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Address Info */}
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <FaMapMarkerAlt className="text-purple-500 w-5 h-5" />
                                            <div className="flex-1">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
                                                {editMode ? (
                                                    <input
                                                        type="text"
                                                        value={editData.address?.street || ''}
                                                        onChange={(e) => handleInputChange('address.street', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                                    />
                                                ) : (
                                                    <p className="font-medium text-gray-800">{userData?.address?.street || 'Not specified'}</p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <FaCity className="text-purple-500 w-5 h-5" />
                                            <div className="flex-1">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                                                {editMode ? (
                                                    <input
                                                        type="text"
                                                        value={editData.address?.city || ''}
                                                        onChange={(e) => handleInputChange('address.city', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                                    />
                                                ) : (
                                                    <p className="font-medium text-gray-800">{userData?.address?.city || 'Not specified'}</p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <FaFlag className="text-purple-500 w-5 h-5" />
                                            <div className="flex-1">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">State/Province</label>
                                                {editMode ? (
                                                    <input
                                                        type="text"
                                                        value={editData.address?.state || ''}
                                                        onChange={(e) => handleInputChange('address.state', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                                    />
                                                ) : (
                                                    <p className="font-medium text-gray-800">{userData?.address?.state || 'Not specified'}</p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <FaChild className="text-purple-500 w-5 h-5" />
                                            <div className="flex-1">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Child's Education Level</label>
                                                {editMode ? (
                                                    <select
                                                        value={editData.childrenInfo?.childEducationLevel || ''}
                                                        onChange={(e) => handleInputChange('childrenInfo.childEducationLevel', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                                    >
                                                        <option value="">Select Education Level</option>
                                                        <option value="high-school">High School</option>
                                                        <option value="undergraduate">Undergraduate</option>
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
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Child Selector Section */}
                <div className="mb-8">
                    <ChildSelector 
                        onChildSelect={handleChildSelect}
                        selectedChild={selectedChild}
                        connectionStatus={childConnectionStatus}
                        currentUser={currentUser}
                        onSendRequest={sendConnectionRequest}
                        showNotification={showNotification}
                    />
                </div>

                {/* Connected Child Information */}
                {selectedChild && childConnectionStatus === 'approved' && (
                    <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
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
