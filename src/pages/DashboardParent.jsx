import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, collection, getDocs, query, orderBy, where, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { createNotification } from '../services/NotificationService';
import { useBookmark } from '../hooks/useBookmark';
import { 
    FaUser, 
    FaEnvelope, 
    FaMapMarkerAlt, 
    FaFlag, 
    FaCity, 
    FaUserTag, 
    FaCalendar, 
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
    FaHistory,
    FaFileAlt,
    FaBookmark,
    FaUniversity
} from 'react-icons/fa';
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from 'motion/react';

const DashboardParent = () => {
    const { currentUser, loading: authLoading } = useAuth();
    const { getAllBookmarks } = useBookmark();
    const navigate = useNavigate();
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const [editData, setEditData] = useState({});
    const [expandedSections, setExpandedSections] = useState({
        basicInfo: true,
        childConnection: true
    });
    const [successMessage, setSuccessMessage] = useState('');
    
    // Tab system state
    const [activeTab, setActiveTab] = useState('profile');
    
    // Applications and Bookmarks data
    const [applications, setApplications] = useState([]);
    const [bookmarks, setBookmarks] = useState([]);
    const [loadingApplications, setLoadingApplications] = useState(false);
    const [loadingBookmarks, setLoadingBookmarks] = useState(false);
    
    // Child connection states
    const [students, setStudents] = useState([]);
    const [selectedChild, setSelectedChild] = useState(null);
    const [connectionStatus, setConnectionStatus] = useState(null);
    const [loadingStudents, setLoadingStudents] = useState(false);
    const [sendingRequest, setSendingRequest] = useState(false);
    const [connectedChildren, setConnectedChildren] = useState([]);
    const [loadingConnectedChildren, setLoadingConnectedChildren] = useState(false);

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

    // Load all students from users collection
    const loadStudents = useCallback(async () => {
        if (!currentUser?.uid) return;
        
        try {
            setLoadingStudents(true);
            console.log('🔍 Loading students from users collection...');
            
            // Query users collection for students
            const usersRef = collection(db, 'users');
            const studentsQuery = query(
                usersRef,
                where('role', '==', 'student')
            );
            const studentsSnapshot = await getDocs(studentsQuery);
            
            const studentsList = studentsSnapshot.docs.map(doc => ({
                id: doc.id,
                uid: doc.id,
                ...doc.data()
            }));
            
            console.log('📋 Students loaded:', studentsList.length);
            setStudents(studentsList);
            
        } catch (error) {
            console.error('❌ Error loading students:', error);
        } finally {
            setLoadingStudents(false);
        }
    }, [currentUser?.uid]);

    // Load connected children from parentchildconnection collection
    const loadConnectedChildren = useCallback(async () => {
        if (!currentUser?.uid) return;
        
        try {
            setLoadingConnectedChildren(true);
            console.log('🔍 Loading connected children from parentchildconnection collection...');
            
            // Query parentchildconnection collection for accepted connections
            const connectionsRef = collection(db, 'parentchildconnection');
            const connectionsQuery = query(
                connectionsRef,
                where('parentId', '==', currentUser.uid),
                where('status', '==', 'accept'),
                where('isActive', '==', true)
            );
            const connectionsSnapshot = await getDocs(connectionsQuery);
            
            const connectedChildrenData = [];
            
            // For each connection, get the full student data
            for (const connectionDoc of connectionsSnapshot.docs) {
                const connectionData = connectionDoc.data();
                console.log('📄 Processing connection:', {
                    id: connectionDoc.id,
                    studentId: connectionData.studentId,
                    studentName: connectionData.studentName,
                    status: connectionData.status
                });
                
                try {
                    // Get full student details from users collection
                    const studentDoc = await getDoc(doc(db, 'users', connectionData.studentId));
                    
                    if (studentDoc.exists()) {
                        const studentData = studentDoc.data();
                        connectedChildrenData.push({
                            id: connectionData.studentId,
                            uid: connectionData.studentId,
                            ...studentData,
                            connectionInfo: {
                                connectionId: connectionDoc.id,
                                status: connectionData.status,
                                connectedAt: connectionData.createdAt || connectionData.acceptedAt,
                                isActive: connectionData.isActive,
                                universitiesSharing: connectionData.universitiesSharing || [],
                                scholarshipsSharing: connectionData.scholarshipsSharing || []
                            }
                        });
                        console.log('✅ Added connected child:', studentData.name || connectionData.studentName);
                    } else {
                        // If student document doesn't exist, use connection data
                        connectedChildrenData.push({
                            id: connectionData.studentId,
                            uid: connectionData.studentId,
                            name: connectionData.studentName,
                            email: connectionData.studentEmail,
                            connectionInfo: {
                                connectionId: connectionDoc.id,
                                status: connectionData.status,
                                connectedAt: connectionData.createdAt || connectionData.acceptedAt,
                                isActive: connectionData.isActive,
                                universitiesSharing: connectionData.universitiesSharing || [],
                                scholarshipsSharing: connectionData.scholarshipsSharing || []
                            }
                        });
                        console.log('⚠️ Student document not found, using connection data only');
                    }
                } catch (error) {
                    console.error('❌ Error loading student details for:', connectionData.studentId, error);
                }
            }
            
            console.log('📋 Connected children loaded:', connectedChildrenData.length);
            setConnectedChildren(connectedChildrenData);
            
        } catch (error) {
            console.error('❌ Error loading connected children:', error);
        } finally {
            setLoadingConnectedChildren(false);
        }
    }, [currentUser?.uid]);

    // Check connection status with selected child
    const checkConnectionStatus = useCallback(async (childId) => {
        if (!currentUser?.uid || !childId) {
            setConnectionStatus(null);
            return;
        }

        try {
            console.log('🔍 Checking connection status for child:', childId);
            
            // Query parentchildconnection collection
            const connectionsRef = collection(db, 'parentchildconnection');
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
                setConnectionStatus(status);
            } else {
                console.log('ℹ️ No connection found');
                setConnectionStatus(null);
            }
            
        } catch (error) {
            console.error('❌ Error checking connection status:', error);
            setConnectionStatus(null);
        }
    }, [currentUser?.uid]);

    // Handle child selection
    const handleChildSelect = useCallback((childId) => {
        const child = students.find(s => s.id === childId || s.uid === childId);
        if (child) {
            console.log('👶 Child selected:', child.name || child.email);
            setSelectedChild(child);
            checkConnectionStatus(childId);
        }
    }, [students, checkConnectionStatus]);

    // Send connection request
    const sendConnectionRequest = useCallback(async () => {
        console.log('🚀 sendConnectionRequest called!');
        console.log('📊 Current state:', {
            selectedChild: selectedChild?.name || selectedChild?.email,
            currentUser: currentUser?.uid,
            userData: userData?.name || userData?.email
        });

        if (!selectedChild || !currentUser?.uid || !userData) {
            console.warn('❌ Cannot send request: missing data', {
                selectedChild: !!selectedChild,
                currentUser: !!currentUser?.uid,
                userData: !!userData
            });
            return;
        }

        try {
            setSendingRequest(true);
            console.log('🔄 Sending connection request...');
            
            // Helper function to clean undefined values
            const cleanData = (obj) => {
                const cleaned = {};
                Object.keys(obj).forEach(key => {
                    const value = obj[key];
                    if (value !== undefined && value !== null) {
                        if (typeof value === 'object' && !Array.isArray(value) && value.constructor === Object) {
                            const cleanedNested = cleanData(value);
                            if (Object.keys(cleanedNested).length > 0) {
                                cleaned[key] = cleanedNested;
                            }
                        } else {
                            cleaned[key] = value;
                        }
                    }
                });
                return cleaned;
            };

            // Create connection data with default values to avoid undefined
            const connectionData = {
                parentId: currentUser.uid,
                parentName: userData?.name || userData?.fullName || userData?.email || 'Parent',
                parentEmail: userData?.email || currentUser?.email || '',
                parentPhone: userData?.phone || '',
                parentProfile: cleanData({
                    name: userData?.name || userData?.fullName || '',
                    email: userData?.email || '',
                    phone: userData?.phone || '',
                    address: userData?.address || '',
                    dateOfBirth: userData?.dateOfBirth || '',
                    profilePicture: userData?.profilePicture || ''
                }),
                studentId: selectedChild?.id || selectedChild?.uid || '',
                studentName: selectedChild?.name || selectedChild?.fullName || selectedChild?.email || 'Student',
                studentEmail: selectedChild?.email || '',
                status: 'pending',
                requestMessage: `${userData?.name || 'A parent'} wants to connect with you to support your educational journey and share university/scholarship recommendations.`,
                connectionType: 'parent_student',
                isActive: false,
                universitiesSharing: [],
                scholarshipsSharing: [],
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            };

            console.log('📊 Connection data preview:', {
                parentId: connectionData.parentId,
                studentId: connectionData.studentId,
                status: connectionData.status,
                hasParentProfile: !!connectionData.parentProfile,
                parentProfileKeys: Object.keys(connectionData.parentProfile || {})
            });

            console.log('💾 About to save connection data:', connectionData);

            // Validate required fields before saving
            if (!connectionData.parentId || !connectionData.studentId) {
                throw new Error('Missing required parentId or studentId');
            }

            // Save to parentchildconnection collection
            const docRef = await addDoc(collection(db, 'parentchildconnection'), connectionData);
            console.log('✅ Connection record created with ID:', docRef.id);

            console.log('📤 Sending notification to student...');
            // Send notification to student
            await createNotification(
                selectedChild.id || selectedChild.uid,
                'connection_request',
                'Parent Connection Request',
                connectionData.requestMessage,
                {
                    parentId: currentUser.uid,
                    parentName: connectionData.parentName,
                    connectionId: docRef.id
                }
            );
            console.log('✅ Notification sent successfully');

            setConnectionStatus('pending');
            setSuccessMessage('Connection request sent successfully!');
            setTimeout(() => setSuccessMessage(''), 5000);
            
            console.log('🎉 COMPLETE: Connection request process finished successfully');
            
        } catch (error) {
            console.error('❌ Error sending connection request:', error);
            console.error('❌ Error details:', {
                message: error.message,
                code: error.code,
                stack: error.stack
            });
            setSuccessMessage('Error sending connection request. Please try again.');
            setTimeout(() => setSuccessMessage(''), 5000);
        } finally {
            setSendingRequest(false);
        }
    }, [selectedChild, currentUser?.uid, currentUser?.email, userData]);

    // Load students when component mounts
    useEffect(() => {
        loadStudents();
        loadConnectedChildren();
    }, [loadStudents, loadConnectedChildren]);

    // Load applications data
    const loadApplications = useCallback(async () => {
        if (!currentUser?.uid) return;
        
        try {
            setLoadingApplications(true);
            console.log('🔍 Loading applications...');
            
            const applicationsRef = collection(db, 'users', currentUser.uid, 'applications');
            const applicationsQuery = query(applicationsRef, orderBy('submittedAt', 'desc'));
            const snapshot = await getDocs(applicationsQuery);
            
            const applicationsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            setApplications(applicationsData);
            console.log('✅ Applications loaded:', applicationsData.length);
        } catch (error) {
            console.error('❌ Error loading applications:', error);
        } finally {
            setLoadingApplications(false);
        }
    }, [currentUser?.uid]);

    // Load bookmarks data
    const loadBookmarks = useCallback(async () => {
        if (!currentUser?.uid) return;
        
        try {
            setLoadingBookmarks(true);
            console.log('🔍 Loading bookmarks...');
            
            // Use the same method as DashboardStudent
            const bookmarks = await getAllBookmarks();
            const bookmarkedUniversitiesData = bookmarks.universities || [];
            
            setBookmarks(bookmarkedUniversitiesData);
            console.log('✅ Bookmarks loaded:', bookmarkedUniversitiesData.length);
        } catch (error) {
            console.error('❌ Error loading bookmarks:', error);
        } finally {
            setLoadingBookmarks(false);
        }
    }, [currentUser?.uid, getAllBookmarks]);

    // Load applications and bookmarks when component mounts or tab changes
    useEffect(() => {
        if (activeTab === 'applications') {
            loadApplications();
        } else if (activeTab === 'bookmarks') {
            loadBookmarks();
        }
    }, [activeTab, loadApplications, loadBookmarks]);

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

    if (authLoading || loading) {
        return (
            <div className="min-h-screen bg-gray-50 p-4">
                <div className="max-w-7xl mx-auto space-y-6">
                    {/* Header skeleton */}
                    <div className="animate-pulse">
                        <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                    </div>

                    {/* Profile completion card skeleton */}
                    <div className="bg-white rounded-xl p-6 animate-pulse">
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <div className="h-6 bg-gray-200 rounded w-1/3 mb-2"></div>
                                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                            </div>
                            <div className="w-20 h-20 bg-gray-200 rounded-full"></div>
                        </div>
                        <div className="mt-4 h-3 bg-gray-200 rounded-full"></div>
                    </div>

                    {/* Stats cards skeleton */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {Array.from({ length: 3 }).map((_, index) => (
                            <div key={index} className="bg-white rounded-xl p-6 animate-pulse">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-8 h-8 bg-gray-200 rounded"></div>
                                    <div className="h-8 bg-gray-200 rounded w-12"></div>
                                </div>
                                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                            </div>
                        ))}
                    </div>

                    {/* Main content skeleton */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Left column */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Profile card */}
                            <div className="bg-white rounded-xl p-6 animate-pulse">
                                <div className="h-6 bg-gray-200 rounded w-1/4 mb-6"></div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {Array.from({ length: 6 }).map((_, index) => (
                                        <div key={index} className="flex items-center gap-3">
                                            <div className="w-5 h-5 bg-gray-200 rounded"></div>
                                            <div className="flex-1">
                                                <div className="h-4 bg-gray-200 rounded w-1/3 mb-1"></div>
                                                <div className="h-5 bg-gray-200 rounded w-full"></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            
                            {/* Child connection card */}
                            <div className="bg-white rounded-xl p-6 animate-pulse">
                                <div className="h-6 bg-gray-200 rounded w-1/3 mb-6"></div>
                                <div className="space-y-4">
                                    <div className="h-12 bg-gray-200 rounded"></div>
                                    <div className="h-64 bg-gray-200 rounded"></div>
                                </div>
                            </div>
                        </div>

                        {/* Right column */}
                        <div className="space-y-6">
                            {/* Connected children card */}
                            <div className="bg-white rounded-xl p-6 animate-pulse">
                                <div className="h-6 bg-gray-200 rounded w-1/2 mb-6"></div>
                                <div className="space-y-4">
                                    {Array.from({ length: 2 }).map((_, index) => (
                                        <div key={index} className="border border-gray-200 rounded-lg p-4">
                                            <div className="flex items-center gap-3 mb-3">
                                                <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                                                <div className="flex-1">
                                                    <div className="h-5 bg-gray-200 rounded w-3/4 mb-1"></div>
                                                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                                </div>
                                            </div>
                                            <div className="h-6 bg-gray-200 rounded-full w-20"></div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Recent activity card */}
                            <div className="bg-white rounded-xl p-6 animate-pulse">
                                <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
                                <div className="space-y-4">
                                    {Array.from({ length: 4 }).map((_, index) => (
                                        <div key={index} className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                                            <div className="flex-1">
                                                <div className="h-4 bg-gray-200 rounded w-full mb-1"></div>
                                                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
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
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Parent Dashboard</h1>
                            <p className="text-gray-600 mt-1">Support your child's educational journey</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaUsers className="w-8 h-8 text-secondary" />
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
                <div className="bg-gradient-to-r from-purple-500 to-blue-900 rounded-xl p-6 text-white mb-8">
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

                {/* Tab Navigation */}
                <div className="bg-white rounded-xl border border-gray-200 mb-8">
                    <div className="border-b border-gray-200">
                        <nav className="flex space-x-8 px-6">
                            <button
                                onClick={() => setActiveTab('profile')}
                                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                                    activeTab === 'profile'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                <div className="flex items-center cursor-pointer gap-2">
                                    <FaUser className="w-4 h-4" />
                                    Profil
                                </div>
                            </button>
                            <button
                                onClick={() => setActiveTab('applications')}
                                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                                    activeTab === 'applications'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                <div className="flex items-center cursor-pointer gap-2">
                                    <FaFileAlt className="w-4 h-4" />
                                    Applications Tracked
                                </div>
                            </button>
                            <button
                                onClick={() => setActiveTab('bookmarks')}
                                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                                    activeTab === 'bookmarks'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                <div className="flex items-center gap-2 cursor-pointer">
                                    <FaUniversity className="w-4 h-4" />
                                    Bookmarked Universities
                                </div>
                            </button>
                        </nav>
                    </div>

                    {/* Tab Content */}
                    <div className="p-6">
                        {activeTab === 'profile' && (
                            <div>
                                {/* Profile Tab Content - Basic Information */}
                                <div className="bg-gray-50 rounded-xl border border-gray-200 mb-8">
                                    <div className="p-6 border-b border-gray-200">
                                        <div className="flex items-center justify-between gap-8">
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
                                            <FaUser className="text-secondary w-5 h-5" />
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
                                            <FaEnvelope className="text-secondary w-5 h-5" />
                                            <div className="flex-1">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                                <p className="font-medium text-gray-800">{userData?.email || 'Not specified'}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <FaPhone className="text-secondary w-5 h-5" />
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
                                            <FaBirthdayCake className="text-secondary w-5 h-5" />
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
                                            <FaMapMarkerAlt className="text-secondary w-5 h-5" />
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
                                            <FaCity className="text-secondary w-5 h-5" />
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
                                            <FaFlag className="text-secondary w-5 h-5" />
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
                                            <FaChild className="text-secondary w-5 h-5" />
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

                {/* Connected Children Section */}
                <div className="bg-white rounded-xl border border-gray-200 mb-8">
                    <div className="p-4 sm:p-6 border-b border-gray-200">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
                            <div className="flex items-center gap-3 w-full sm:w-auto">
                                <FaUsers className="text-green-500 w-5 h-5 sm:w-6 sm:h-6" />
                                <h3 className="text-lg sm:text-xl font-bold text-gray-800">
                                    Connected Children ({connectedChildren.length})
                                </h3>
                            </div>
                            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                                <button
                                    onClick={loadConnectedChildren}
                                    disabled={loadingConnectedChildren}
                                    className="flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <svg className={`w-3 h-3 sm:w-4 sm:h-4 ${loadingConnectedChildren ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                    <span className="hidden sm:inline">{loadingConnectedChildren ? 'Loading...' : 'Refresh'}</span>
                                    <span className="sm:hidden">{loadingConnectedChildren ? '...' : 'Refresh'}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                    
                                            <div className="p-4 sm:p-6">
                        {loadingConnectedChildren ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                                {Array.from({ length: 3 }).map((_, index) => (
                                    <div key={index} className="bg-gradient-to-br from-green-50 to-blue-50 rounded-lg border border-green-200 p-4 sm:p-6 animate-pulse">
                                        <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
                                            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-200 rounded-full"></div>
                                            <div className="flex-1">
                                                <div className="h-4 sm:h-5 bg-gray-200 rounded w-3/4 mb-1 sm:mb-2"></div>
                                                <div className="h-3 sm:h-4 bg-gray-200 rounded w-1/2"></div>
                                            </div>
                                            <div className="h-5 sm:h-6 bg-gray-200 rounded-full w-16 sm:w-20"></div>
                                        </div>
                                        <div className="space-y-1 sm:space-y-2 mb-3 sm:mb-4">
                                            <div className="h-3 sm:h-4 bg-gray-200 rounded w-full"></div>
                                            <div className="h-3 sm:h-4 bg-gray-200 rounded w-4/5"></div>
                                        </div>
                                        <div className="flex flex-wrap gap-1 sm:gap-2 mb-3 sm:mb-4">
                                            <div className="h-5 sm:h-6 bg-gray-200 rounded-full w-12 sm:w-16"></div>
                                            <div className="h-5 sm:h-6 bg-gray-200 rounded-full w-16 sm:w-20"></div>
                                        </div>
                                        <div className="h-8 sm:h-10 bg-gray-200 rounded"></div>
                                    </div>
                                ))}
                            </div>
                        ) : connectedChildren.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                                {connectedChildren.map((child) => (
                                    <div key={child.id} className="bg-gradient-to-br from-green-50 to-blue-50 rounded-lg border border-green-200 p-4 sm:p-6 hover:shadow-md transition-shadow">
                                        <div className="flex items-start sm:items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
                                            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                                                <FaUser className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-base sm:text-lg font-semibold text-gray-800 truncate">
                                                    {child.name || child.fullName || 'Student'}
                                                </h4>
                                                <p className="text-gray-600 text-xs sm:text-sm truncate">{child.email}</p>
                                            </div>
                                            <div className="flex-shrink-0">
                                                <span className="inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                    <FaCheckCircle className="mr-1 w-3 h-3" />
                                                    <span className="hidden sm:inline">Connected</span>
                                                    <span className="sm:hidden">✓</span>
                                                </span>
                                            </div>
                                        </div>

                                        <div className="space-y-1.5 sm:space-y-2 mb-3 sm:mb-4">
                                            {child.phone && (
                                                <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
                                                    <FaPhone className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                                                    <span className="truncate">{child.phone}</span>
                                                </div>
                                            )}
                                            {child.dateOfBirth && (
                                                <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
                                                    <FaBirthdayCake className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                                                    <span className="truncate">{child.dateOfBirth}</span>
                                                </div>
                                            )}
                                            {child.address?.city && (
                                                <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
                                                    <FaMapMarkerAlt className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                                                    <span className="truncate">{child.address.city}</span>
                                                </div>
                                            )}
                                            {child.major && (
                                                <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
                                                    <FaUserTag className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                                                    <span className="truncate">{child.major}</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="pt-3 sm:pt-4 border-t border-green-200">
                                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
                                                <span className="text-xs sm:text-sm text-gray-500 order-2 sm:order-1">
                                                    <span className="hidden sm:inline">Connected: </span>
                                                    {child.connectionInfo?.connectedAt ? 
                                                        new Date(child.connectionInfo.connectedAt.seconds * 1000).toLocaleDateString() : 
                                                        'Recently'
                                                    }
                                                </span>
                                                <div className="flex flex-wrap gap-1 order-1 sm:order-2">
                                                    {child.connectionInfo?.universitiesSharing?.length > 0 && (
                                                        <span className="inline-flex items-center px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                                                            {child.connectionInfo.universitiesSharing.length} <span className="hidden sm:inline ml-1">Unis</span>
                                                        </span>
                                                    )}
                                                    {child.connectionInfo?.scholarshipsSharing?.length > 0 && (
                                                        <span className="inline-flex items-center px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs bg-purple-100 text-secondary">
                                                            {child.connectionInfo.scholarshipsSharing.length} <span className="hidden sm:inline ml-1">Scholarships</span>
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-6 sm:py-8">
                                <FaUsers className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
                                <h4 className="text-base sm:text-lg font-medium text-gray-600 mb-2">No Connected Children Yet</h4>
                                <p className="text-sm sm:text-base text-gray-500 mb-3 sm:mb-4 px-4 sm:px-0">
                                    You haven't connected with any students yet. Send connection requests to students below to start supporting their educational journey.
                                </p>
                                <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-xs sm:text-sm text-blue-600 px-4 sm:px-0">
                                    <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                                    </svg>
                                    <span className="text-center">Use the Child Connection section below to send requests</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Child Connection Section */}
                <div className="bg-white rounded-xl border border-gray-200 mb-8">
                    <div className="p-4 sm:p-6 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <button
                                onClick={() => toggleSection('childConnection')}
                                className="flex items-center gap-2 sm:gap-3"
                            >
                                <h3 className="text-lg sm:text-xl font-bold text-gray-800">Child Connection</h3>
                                {expandedSections.childConnection ? <FaChevronUp className="w-4 h-4 sm:w-5 sm:h-5" /> : <FaChevronDown className="w-4 h-4 sm:w-5 sm:h-5" />}
                            </button>
                        </div>
                    </div>

                    <AnimatePresence>
                        {expandedSections.childConnection && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="p-4 sm:p-6"
                            >
                                {/* Student Selection Dropdown */}
                                <div className="mb-4 sm:mb-6">
                                    <div className="flex items-center gap-2 sm:gap-3 mb-3">
                                        <FaChild className="text-secondary w-4 h-4 sm:w-5 sm:h-5" />
                                        <h4 className="text-base sm:text-lg font-semibold text-gray-700">Select Child to Connect</h4>
                                    </div>
                                    <div className="relative">
                                        <select
                                            value={selectedChild?.id || selectedChild?.uid || ''}
                                            onChange={(e) => handleChildSelect(e.target.value)}
                                            disabled={loadingStudents}
                                            className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white text-gray-700 text-sm sm:text-base"
                                        >
                                            <option value="">
                                                {loadingStudents ? 'Loading students...' : '-- Select a student --'}
                                            </option>
                                            {students.map((student) => (
                                                <option key={student.id || student.uid} value={student.id || student.uid}>
                                                    {student.name || student.fullName || student.email} 
                                                    {student.email && ` - ${student.email}`}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* Selected Child Profile */}
                                {selectedChild && (
                                    <div className="bg-gray-50 rounded-lg p-4 sm:p-6 mb-4 sm:mb-6">
                                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-4">
                                            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                                                <FaUser className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h5 className="text-lg sm:text-xl font-semibold text-gray-800 truncate">
                                                    {selectedChild.name || selectedChild.fullName || 'Student'}
                                                </h5>
                                                <p className="text-sm sm:text-base text-gray-600 truncate">{selectedChild.email}</p>
                                            </div>
                                            <div className="w-full sm:w-auto flex justify-end">
                                                {connectionStatus === 'pending' && (
                                                    <span className="inline-flex items-center px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium bg-yellow-100 text-yellow-800">
                                                        Pending
                                                    </span>
                                                )}
                                                {connectionStatus === 'accept' && (
                                                    <span className="inline-flex items-center px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium bg-green-100 text-green-800">
                                                        <FaCheckCircle className="mr-1 w-3 h-3 sm:w-4 sm:h-4" />
                                                        <span className="hidden sm:inline">Connected</span>
                                                        <span className="sm:hidden">✓</span>
                                                    </span>
                                                )}
                                                {connectionStatus === 'reject' && (
                                                    <span className="inline-flex items-center px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium bg-red-100 text-red-800">
                                                        Rejected
                                                    </span>
                                                )}
                                                {!connectionStatus && (
                                                    <span className="inline-flex items-center px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium bg-gray-100 text-gray-800">
                                                        <span className="hidden sm:inline">Not Connected</span>
                                                        <span className="sm:hidden">No Connection</span>
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Student Details */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
                                            {selectedChild.phone && (
                                                <div className="flex items-center gap-2">
                                                    <FaPhone className="text-gray-400 w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                                                    <span className="text-sm sm:text-base text-gray-600 truncate">{selectedChild.phone}</span>
                                                </div>
                                            )}
                                            {selectedChild.dateOfBirth && (
                                                <div className="flex items-center gap-2">
                                                    <FaBirthdayCake className="text-gray-400 w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                                                    <span className="text-sm sm:text-base text-gray-600 truncate">{selectedChild.dateOfBirth}</span>
                                                </div>
                                            )}
                                            {selectedChild.address?.city && (
                                                <div className="flex items-center gap-2">
                                                    <FaMapMarkerAlt className="text-gray-400 w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                                                    <span className="text-sm sm:text-base text-gray-600 truncate">{selectedChild.address.city}</span>
                                                </div>
                                            )}
                                            {selectedChild.major && (
                                                <div className="flex items-center gap-2">
                                                    <FaUserTag className="text-gray-400 w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                                                    <span className="text-sm sm:text-base text-gray-600 truncate">{selectedChild.major}</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Send Request Button */}
                                        {!connectionStatus && (
                                            <div className="pt-3 sm:pt-4 border-t border-gray-200">
                                                <button
                                                    onClick={sendConnectionRequest}
                                                    disabled={sendingRequest}
                                                    className="w-full bg-purple-600 text-white py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm sm:text-base"
                                                >
                                                    {sendingRequest ? (
                                                        <>
                                                            <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-b-2 border-white"></div>
                                                            <span className="hidden sm:inline">Sending Request...</span>
                                                            <span className="sm:hidden">Sending...</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <FaUsers className="w-3 h-3 sm:w-4 sm:h-4" />
                                                            <span className="hidden sm:inline">Send Connection Request</span>
                                                            <span className="sm:hidden">Send Request</span>
                                                        </>
                                                    )}
                                                </button>
                                                <p className="text-xs sm:text-sm text-gray-500 mt-2 text-center px-2 sm:px-0">
                                                    The student will receive a notification to accept or reject your connection request.
                                                </p>
                                            </div>
                                        )}

                                        {connectionStatus === 'pending' && (
                                            <div className="pt-3 sm:pt-4 border-t border-gray-200">
                                                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 sm:p-4">
                                                    <div className="flex items-start sm:items-center gap-2">
                                                        <FaCalendar className="text-yellow-600 w-4 h-4 flex-shrink-0 mt-0.5 sm:mt-0" />
                                                        <p className="text-yellow-800 font-medium text-sm sm:text-base">
                                                            Connection request sent! Waiting for student's response.
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {connectionStatus === 'accept' && (
                                            <div className="pt-3 sm:pt-4 border-t border-gray-200">
                                                <div className="bg-green-50 border border-green-200 rounded-lg p-3 sm:p-4">
                                                    <div className="flex items-start sm:items-center gap-2">
                                                        <FaCheckCircle className="text-green-600 w-4 h-4 flex-shrink-0 mt-0.5 sm:mt-0" />
                                                        <p className="text-green-800 font-medium text-sm sm:text-base">
                                                            Connected! You can now share universities and scholarships with this student.
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {connectionStatus === 'reject' && (
                                            <div className="pt-3 sm:pt-4 border-t border-gray-200">
                                                <div className="bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4">
                                                    <div className="flex items-start sm:items-center gap-2">
                                                        <FaTimes className="text-red-600 w-4 h-4 flex-shrink-0 mt-0.5 sm:mt-0" />
                                                        <p className="text-red-800 font-medium text-sm sm:text-base">
                                                            Connection request was rejected by the student.
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* No Student Selected State */}
                                {!selectedChild && !loadingStudents && students.length > 0 && (
                                    <div className="text-center py-6 sm:py-8">
                                        <FaChild className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
                                        <h4 className="text-base sm:text-lg font-medium text-gray-600 mb-2">Select a Student</h4>
                                        <p className="text-sm sm:text-base text-gray-500 px-4 sm:px-0">Choose a student from the dropdown above to send a connection request.</p>
                                    </div>
                                )}

                                {/* No Students Available State */}
                                {!loadingStudents && students.length === 0 && (
                                    <div className="text-center py-6 sm:py-8">
                                        <FaChild className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
                                        <h4 className="text-base sm:text-lg font-medium text-gray-600 mb-2">No Students Available</h4>
                                        <p className="text-sm sm:text-base text-gray-500 px-4 sm:px-0">There are no students registered in the system yet.</p>
                                    </div>
                                )}

                                {/* Loading State */}
                                {loadingStudents && (
                                    <div className="space-y-3 sm:space-y-4 py-3 sm:py-4">
                                        {Array.from({ length: 3 }).map((_, index) => (
                                            <div key={index} className="border border-gray-200 rounded-lg p-3 sm:p-4 animate-pulse">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-200 rounded-full"></div>
                                                    <div className="flex-1">
                                                        <div className="h-4 sm:h-5 bg-gray-200 rounded w-3/4 mb-1 sm:mb-2"></div>
                                                        <div className="h-3 sm:h-4 bg-gray-200 rounded w-1/2"></div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
                                {/* End of Profile Tab - Connected Children Section */}
                            </div>
                        )}

                        {activeTab === 'applications' && (
                            <div>
                                {/* Applications Tab Content */}
                                {loadingApplications ? (
                                    <div className="space-y-4">
                                        {Array.from({ length: 3 }).map((_, index) => (
                                            <div key={index} className="bg-gray-50 rounded-lg p-6 animate-pulse">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <div className="h-5 bg-gray-200 rounded w-1/2 mb-2"></div>
                                                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                                                        <div className="flex gap-2">
                                                            <div className="h-6 bg-gray-200 rounded w-20"></div>
                                                            <div className="h-6 bg-gray-200 rounded w-24"></div>
                                                        </div>
                                                    </div>
                                                    <div className="h-8 bg-gray-200 rounded w-16"></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : applications.length > 0 ? (
                                    <div className="space-y-4">
                                        {applications.map((application) => (
                                            <div key={application.id} className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200 p-6">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <h4 className="text-lg font-semibold text-gray-800 mb-2">
                                                            {application.universityName || 'University Name'}
                                                        </h4>
                                                        <p className="text-gray-600 mb-2">
                                                            {application.program || 'Program not specified'}
                                                        </p>
                                                        <div className="flex items-center gap-4 text-sm text-gray-500">
                                                            <span>Applied: {application.submittedAt?.toDate?.()?.toLocaleDateString() || 'Date not available'}</span>
                                                            <span>Status: {application.status || 'Pending'}</span>
                                                        </div>
                                                        <div className="flex gap-2 mt-3">
                                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                                application.status === 'accepted' ? 'bg-green-100 text-green-800' :
                                                                application.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                                'bg-yellow-100 text-yellow-800'
                                                            }`}>
                                                                {application.status || 'Pending'}
                                                            </span>
                                                            {application.priority && (
                                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                                    {application.priority} Priority
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="ml-4">
                                                        <FaFileAlt className="w-8 h-8 text-blue-500" />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-12">
                                        <FaFileAlt className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                        <h3 className="text-lg font-medium text-gray-600 mb-2">No Applications Tracked</h3>
                                        <p className="text-gray-500">Your child's college applications will appear here when they start applying.</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'bookmarks' && (
                            <div>
                                {/* Bookmarks Tab Content */}
                                {loadingBookmarks ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {Array.from({ length: 6 }).map((_, index) => (
                                            <div key={index} className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse">
                                                <div className="flex items-center gap-3 mb-4">
                                                    <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                                                    <div className="flex-1">
                                                        <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                                                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                                                    <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : bookmarks.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {bookmarks.map((university, index) => (
                                            <div 
                                                key={index} 
                                                onClick={() => navigate(`/university/${university.id}`)}
                                                className="bg-white rounded-lg border border-gray-200 hover:shadow-lg hover:border-blue-300 transition-all cursor-pointer p-6"
                                            >
                                                <div className="flex items-center gap-3 mb-4">
                                                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                                        <FaUniversity className="w-6 h-6 text-blue-600" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <h4 className="font-semibold text-gray-800 truncate hover:text-blue-600 transition-colors">
                                                            {university.name || 'University Name'}
                                                        </h4>
                                                        <p className="text-sm text-gray-600 truncate">
                                                            {university.country || 'Location not specified'}
                                                        </p>
                                                    </div>
                                                </div>
                                                
                                                <div className="space-y-2 text-sm text-gray-600">
                                                    <p><span className="font-medium">Type:</span> {university.type || 'Not specified'}</p>
                                                    <p><span className="font-medium">Ranking:</span> {university.ranking || 'Not ranked'}</p>
                                                    {university.location && (
                                                        <p><span className="font-medium">Location:</span> {university.location}</p>
                                                    )}
                                                </div>
                                                
                                                <div className="flex gap-2 mt-4">
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                        <FaBookmark className="w-3 h-3 mr-1" />
                                                        Bookmarked
                                                    </span>
                                                    {university.type && (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                            {university.type}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-12">
                                        <FaUniversity className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                        <h3 className="text-lg font-medium text-gray-600 mb-2">No Universities Bookmarked</h3>
                                        <p className="text-gray-500">Universities bookmarked by your child will appear here.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardParent;
