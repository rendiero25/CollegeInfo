import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, setDoc, collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase/config';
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
    FaFileAlt, 
    FaBookmark, 
    FaHistory, 
    FaEdit, 
    FaSave, 
    FaTimes,
    FaEye,
    FaUniversity,
    FaGraduationCap,
    FaChevronDown,
    FaChevronUp,
    FaPhone,
    FaBirthdayCake,
    FaIdCard,
    FaStar,
    FaDollarSign,
    FaBullhorn,
    FaCheckCircle,
    FaExternalLinkAlt,
    FaSearch,
    FaHeartbeat,
    FaLightbulb,
    FaBullseye,
    FaGraduationCap as FaScholarship,
    FaTag
} from 'react-icons/fa';
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from 'motion/react';

const DashboardStudent = () => {
    const { currentUser, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const [editData, setEditData] = useState({});
    const [activeTab, setActiveTab] = useState('profile');
    const [expandedSections, setExpandedSections] = useState({
        basicInfo: true,
        scholarshipGoals: true,
        collegeGoals: true,
        applicationStatus: false,
        preferences: false,
        activityLogs: false
    });
    const [stats, setStats] = useState({
        totalApplications: 0,
        totalBookmarks: 0,
        totalActivities: 0
    });
    const [successMessage, setSuccessMessage] = useState('');
    const [dropdownOptions, setDropdownOptions] = useState({
        majors: [],
        countries: [],
        programs: [],
        scholarships: []
    });
    const [scholarshipOptions, setScholarshipOptions] = useState({
        countries: [],
        majors: [],
        types: []
    });
    const [recommendedUniversities, setRecommendedUniversities] = useState([]);
    const [recommendedScholarships, setRecommendedScholarships] = useState([]);
    const [loadingRecommendations, setLoadingRecommendations] = useState(false);
    const [recentActivities, setRecentActivities] = useState([]);

    // Tabs configuration
    const tabs = [
        { id: 'profile', label: 'Profile', icon: FaUser },
        { id: 'recommendations', label: 'Recommendations', icon: FaStar },
        { id: 'applications', label: 'My Applications', icon: FaFileAlt },
        { id: 'bookmarks', label: 'Bookmarks', icon: FaBookmark },
        { id: 'activity', label: 'Activity Log', icon: FaHistory }
    ];

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                setLoading(true);
                
                // 1. Fetch basic user information from users > userid document (main document)
                const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
                let basicUserData = {};
                
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    
                    console.log('=== BASIC USER DATA DEBUG ===');
                    console.log('Full userData from Firestore:', userData);
                    console.log('Address object:', userData.address);
                    console.log('Address.country:', userData.address?.country);
                    
                    // Extract basic user data from main document (users > userid)
                    basicUserData = {
                        name: userData.name || '',
                        email: userData.email || '',
                        phone: userData.phone || '',
                        dateOfBirth: userData.dateOfBirth || '',
                        // Extract address data from nested object structure
                        country: userData.address?.country || '',
                        province: userData.address?.province || '',
                        city: userData.address?.city || '',
                        district: userData.address?.district || '',
                        address: userData.address || {},
                        // Include other main document fields
                        applicationStatus: userData.applicationStatus || {},
                        preferences: userData.preferences || [],
                        role: userData.role || 'student',
                        status: userData.status || 'active',
                        uid: userData.uid || currentUser.uid,
                        displayName: userData.displayName || '',
                        photoURL: userData.photoURL || '',
                        emailVerified: userData.emailVerified || false
                    };
                    
                    console.log('Extracted basicUserData:', basicUserData);
                }
                
                // 2. Fetch collegeGoals from users > userid > collegeGoals subcollection
                const collegeGoalsRef = collection(db, 'users', currentUser.uid, 'collegeGoals');
                const collegeGoalsSnapshot = await getDocs(collegeGoalsRef);
                let collegeGoalsData = {};
                
                if (!collegeGoalsSnapshot.empty) {
                    // Get the first document or merge all documents from collegeGoals subcollection
                    console.log('=== COLLEGE GOALS SUBCOLLECTION DEBUG ===');
                    console.log('Number of documents found:', collegeGoalsSnapshot.docs.length);
                    
                    collegeGoalsSnapshot.docs.forEach((doc, index) => {
                        const docData = doc.data();
                        console.log(`Document ${index + 1} ID:`, doc.id);
                        console.log(`Document ${index + 1} data:`, docData);
                        console.log(`Document ${index + 1} keys:`, Object.keys(docData));
                        
                        collegeGoalsData = { 
                            ...collegeGoalsData, 
                            ...docData,
                            budgetRange: docData.budgetRange || '',
                            desiredDegree: docData.desiredDegree || '',
                            desiredMajor: docData.desiredMajor || '',
                            targetCountry: docData.targetCountry || ''
                        };
                    });
                    console.log('Final merged collegeGoalsData:', collegeGoalsData);
                }
                
                // 3. Fetch scholarshipGoals from users > userid > scholarshipGoals subcollection  
                const scholarshipGoalsRef = collection(db, 'users', currentUser.uid, 'scholarshipGoals');
                const scholarshipGoalsSnapshot = await getDocs(scholarshipGoalsRef);
                let scholarshipGoalsData = {};
                
                if (!scholarshipGoalsSnapshot.empty) {
                    // Get the first document or merge all documents from scholarshipGoals subcollection
                    console.log('=== SCHOLARSHIP GOALS SUBCOLLECTION DEBUG ===');
                    console.log('Number of documents found:', scholarshipGoalsSnapshot.docs.length);
                    
                    scholarshipGoalsSnapshot.docs.forEach((doc, index) => {
                        const docData = doc.data();
                        console.log(`Document ${index + 1} ID:`, doc.id);
                        console.log(`Document ${index + 1} data:`, docData);
                        console.log(`Document ${index + 1} keys:`, Object.keys(docData));
                        
                        scholarshipGoalsData = { 
                            ...scholarshipGoalsData, 
                            ...docData,
                            country: docData.country || '',
                            major: docData.major || '',
                            type: docData.type || ''
                        };
                    });
                    console.log('Final merged scholarshipGoalsData:', scholarshipGoalsData);
                }
                
                // Combine all data
                const combinedData = {
                    ...basicUserData,
                    collegeGoals: collegeGoalsData,
                    scholarshipGoals: scholarshipGoalsData
                };
                
                console.log('=== DEBUG FETCHED DATA ===');
                console.log('Raw Firestore userData:', userDoc.data());
                console.log('Extracted basicUserData:', basicUserData);
                console.log('College Goals Data:', collegeGoalsData);
                console.log('Scholarship Goals Data:', scholarshipGoalsData);
                console.log('Final combinedData:', combinedData);
                console.log('=== DEBUG ADDRESS INFO ===');
                console.log('Address object from Firestore:', userDoc.data()?.address);
                console.log('Country from basicUserData:', basicUserData.country);
                console.log('Province from basicUserData:', basicUserData.province);
                console.log('City from basicUserData:', basicUserData.city);
                console.log('=== DEBUG COLLEGE GOALS ===');
                console.log('College Goals snapshot empty:', collegeGoalsSnapshot.empty);
                console.log('College Goals raw data:', !collegeGoalsSnapshot.empty ? collegeGoalsSnapshot.docs.map(doc => doc.data()) : 'No data');
                console.log('Processed College Goals:', collegeGoalsData);
                console.log('=== DEBUG SCHOLARSHIP GOALS ===');
                console.log('Scholarship Goals snapshot empty:', scholarshipGoalsSnapshot.empty);
                console.log('Scholarship Goals raw data:', !scholarshipGoalsSnapshot.empty ? scholarshipGoalsSnapshot.docs.map(doc => doc.data()) : 'No data');
                console.log('Processed Scholarship Goals:', scholarshipGoalsData);
                console.log('=== END DEBUG ===');
                
                setUserData(combinedData);
                setEditData(combinedData);
                
                // Debug logging after setting state
                console.log('=== AFTER STATE UPDATE ===');
                console.log('userData state should now contain:', combinedData);
                console.log('collegeGoals from combinedData:', combinedData.collegeGoals);
                console.log('scholarshipGoals from combinedData:', combinedData.scholarshipGoals);
                
                // Force component re-render to check if state is actually updated
                setTimeout(() => {
                    console.log('=== 1 SECOND AFTER STATE UPDATE ===');
                    console.log('Current userData state should be updated now');
                }, 1000);
                
                // Calculate stats
                const applicationCount = basicUserData.applicationStatus ? Object.keys(basicUserData.applicationStatus).length : 0;
                const bookmarkCount = basicUserData.preferences ? basicUserData.preferences.length : 0;
                
                // Get activity logs count
                const activityLogsRef = collection(db, 'users', currentUser.uid, 'activityLogs');
                const activitySnapshot = await getDocs(activityLogsRef);
                const activityCount = activitySnapshot.size;
                
                // Get recent activities (limit 10)
                const recentActivitiesQuery = query(
                    activityLogsRef,
                    orderBy('timestamp', 'desc'),
                    limit(10)
                );
                const recentActivitiesSnapshot = await getDocs(recentActivitiesQuery);
                const activities = recentActivitiesSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                
                setStats({
                    totalApplications: applicationCount,
                    totalBookmarks: bookmarkCount,
                    totalActivities: activityCount
                });
                setRecentActivities(activities);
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

    // Load dropdown options
    useEffect(() => {
        const loadDropdownOptions = async () => {
            try {
                // Load countries from metadata
                const countriesDoc = await getDoc(doc(db, 'metadata', 'countries'));
                const countries = countriesDoc.exists() ? countriesDoc.data().list || [] : [];

                // Load majors from universities
                const universitiesSnapshot = await getDocs(collection(db, 'universities'));
                const majorsSet = new Set();
                const programsSet = new Set();

                universitiesSnapshot.docs.forEach(doc => {
                    const data = doc.data();
                    if (data.majors && Array.isArray(data.majors)) {
                        data.majors.forEach(major => {
                            if (typeof major === 'object' && major.majorName) {
                                majorsSet.add(major.majorName);
                            } else if (typeof major === 'string') {
                                majorsSet.add(major);
                            }
                        });
                    }
                    if (data.programs && Array.isArray(data.programs)) {
                        data.programs.forEach(program => programsSet.add(program));
                    }
                });

                setDropdownOptions({
                    majors: Array.from(majorsSet).sort(),
                    countries: countries.sort(),
                    programs: Array.from(programsSet).sort(),
                    scholarships: []
                });

                // Load scholarship options
                const scholarshipsSnapshot = await getDocs(collection(db, 'scholarships'));
                const scholarshipCountriesSet = new Set();
                const scholarshipMajorsSet = new Set();
                const scholarshipTypesSet = new Set();

                scholarshipsSnapshot.docs.forEach(doc => {
                    const data = doc.data();
                    if (data.country) scholarshipCountriesSet.add(data.country);
                    if (data.major) scholarshipMajorsSet.add(data.major);
                    if (data.type) scholarshipTypesSet.add(data.type);
                });

                setScholarshipOptions({
                    countries: Array.from(scholarshipCountriesSet).sort(),
                    majors: Array.from(scholarshipMajorsSet).sort(),
                    types: Array.from(scholarshipTypesSet).sort()
                });

            } catch (error) {
                console.error('Error loading dropdown options:', error);
            }
        };

        loadDropdownOptions();
    }, []);

    // Fetch university recommendations based on college goals
    useEffect(() => {
        const fetchUniversityRecommendations = async () => {
            if (!userData?.collegeGoals) return;

            try {
                setLoadingRecommendations(true);
                const universitiesSnapshot = await getDocs(query(collection(db, 'universities'), limit(50)));
                const universities = universitiesSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));

                const filtered = universities.filter(uni => {
                    // Filter by target country
                    if (userData.collegeGoals.targetCountry && 
                        uni.country !== userData.collegeGoals.targetCountry) {
                        return false;
                    }

                    // Filter by desired major
                    if (userData.collegeGoals.desiredMajor) {
                        const hasMajor = uni.majors?.some(major => {
                            if (typeof major === 'object' && major.majorName) {
                                return major.majorName === userData.collegeGoals.desiredMajor;
                            }
                            return major === userData.collegeGoals.desiredMajor;
                        });
                        if (!hasMajor) return false;
                    }

                    // Filter by budget
                    if (userData.collegeGoals.budgetRange && uni.tuitionFee) {
                        const isAffordable = checkBudgetCompatibility(uni.tuitionFee, userData.collegeGoals.budgetRange);
                        if (!isAffordable) return false;
                    }

                    return true;
                });

                setRecommendedUniversities(filtered.slice(0, 6));
            } catch (error) {
                console.error('Error fetching university recommendations:', error);
            } finally {
                setLoadingRecommendations(false);
            }
        };

        if (userData) {
            fetchUniversityRecommendations();
        }
    }, [userData]);

    // Fetch scholarship recommendations based on scholarship goals
    useEffect(() => {
        const fetchScholarshipRecommendations = async () => {
            if (!userData?.scholarshipGoals) return;

            try {
                const scholarshipsSnapshot = await getDocs(query(collection(db, 'scholarships'), limit(50)));
                const scholarships = scholarshipsSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));

                const filtered = scholarships.filter(scholarship => {
                    // Filter by country
                    if (userData.scholarshipGoals.country && 
                        scholarship.country !== userData.scholarshipGoals.country) {
                        return false;
                    }

                    // Filter by major
                    if (userData.scholarshipGoals.major && 
                        scholarship.major !== userData.scholarshipGoals.major) {
                        return false;
                    }

                    // Filter by type
                    if (userData.scholarshipGoals.type && 
                        scholarship.type !== userData.scholarshipGoals.type) {
                        return false;
                    }

                    return true;
                });

                setRecommendedScholarships(filtered.slice(0, 6));
            } catch (error) {
                console.error('Error fetching scholarship recommendations:', error);
            }
        };

        if (userData) {
            fetchScholarshipRecommendations();
        }
    }, [userData]);

    // Helper function to check budget compatibility
    const checkBudgetCompatibility = (tuitionFee, budgetRange) => {
        const fee = parseInt(tuitionFee);
        switch (budgetRange) {
            case 'under-10k':
                return fee < 10000;
            case '10k-25k':
                return fee >= 10000 && fee <= 25000;
            case '25k-50k':
                return fee >= 25000 && fee <= 50000;
            case 'above-50k':
                return fee > 50000;
            default:
                return true;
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
            // Separate the data for different storage locations
            const { collegeGoals, scholarshipGoals, ...basicData } = editData;
            
            // Update basic user information in main users document
            if (basicData && Object.keys(basicData).length > 0) {
                await updateDoc(doc(db, 'users', currentUser.uid), basicData);
            }
            
            // Update collegeGoals in separate document if it exists
            if (collegeGoals && Object.keys(collegeGoals).length > 0) {
                await setDoc(doc(db, 'users', currentUser.uid, 'collegeGoals'), collegeGoals, { merge: true });
            }
            
            // Update scholarshipGoals in separate document if it exists
            if (scholarshipGoals && Object.keys(scholarshipGoals).length > 0) {
                await setDoc(doc(db, 'users', currentUser.uid, 'scholarshipGoals'), scholarshipGoals, { merge: true });
            }
            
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
            userData.collegeGoals?.targetCountry,
            userData.collegeGoals?.desiredMajor,
            userData.collegeGoals?.desiredDegree,
            userData.collegeGoals?.budgetRange,
            userData.scholarshipGoals?.country,
            userData.scholarshipGoals?.major,
            userData.scholarshipGoals?.type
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

    const formatCurrency = (amount) => {
        if (!amount) return 'Not specified';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading your dashboard...</p>
                    <p className="text-sm text-gray-500">Auth Loading: {authLoading ? 'Yes' : 'No'}</p>
                    <p className="text-sm text-gray-500">Data Loading: {loading ? 'Yes' : 'No'}</p>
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

    const renderProfileTab = () => (
        <div className="space-y-6">
            {/* Profile Completion Card */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-xl font-bold mb-2">Profile Completion</h3>
                        <p className="text-blue-100">Complete your profile to get better recommendations</p>
                    </div>
                    <div className="text-right">
                        <div className="text-3xl font-bold">{profileCompletion}%</div>
                        <div className="w-20 bg-blue-300 rounded-full h-2 mt-2">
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
                            <p className="text-sm font-medium text-gray-600">Total Applications</p>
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
                                    <FaUser className="text-blue-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Full Name</label>
                                        {editMode ? (
                                            <input
                                                type="text"
                                                value={editData.name || ''}
                                                onChange={(e) => handleInputChange('name', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.name || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Email */}
                                <div className="flex items-center gap-3">
                                    <FaEnvelope className="text-blue-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Email</label>
                                        <p className="font-medium text-gray-800">{currentUser?.email}</p>
                                        <p className="text-xs text-gray-400">Email cannot be changed</p>
                                    </div>
                                </div>

                                {/* Phone */}
                                <div className="flex items-center gap-3">
                                    <FaPhone className="text-blue-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Phone Number</label>
                                        {editMode ? (
                                            <input
                                                type="tel"
                                                value={editData.phone || ''}
                                                onChange={(e) => handleInputChange('phone', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.phone || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Date of Birth */}
                                <div className="flex items-center gap-3">
                                    <FaBirthdayCake className="text-blue-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Date of Birth</label>
                                        {editMode ? (
                                            <input
                                                type="date"
                                                value={editData.dateOfBirth || ''}
                                                onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.dateOfBirth || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Country */}
                                <div className="flex items-center gap-3">
                                    <FaFlag className="text-blue-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Country</label>
                                        {editMode ? (
                                            <select
                                                value={editData.country || ''}
                                                onChange={(e) => handleInputChange('country', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">Select Country</option>
                                                {dropdownOptions.countries.map(country => (
                                                    <option key={country} value={country}>{country}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.country || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Province */}
                                <div className="flex items-center gap-3">
                                    <FaMapMarkerAlt className="text-blue-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Province/State</label>
                                        {editMode ? (
                                            <input
                                                type="text"
                                                value={editData.province || ''}
                                                onChange={(e) => handleInputChange('province', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.province || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* City */}
                                <div className="flex items-center gap-3">
                                    <FaCity className="text-blue-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">City</label>
                                        {editMode ? (
                                            <input
                                                type="text"
                                                value={editData.city || ''}
                                                onChange={(e) => handleInputChange('city', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.city || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* District */}
                                <div className="flex items-center gap-3">
                                    <FaMapMarkerAlt className="text-blue-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">District</label>
                                        {editMode ? (
                                            <input
                                                type="text"
                                                value={editData.district || ''}
                                                onChange={(e) => handleInputChange('district', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.district || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Role */}
                                <div className="flex items-center gap-3">
                                    <FaUserTag className="text-blue-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Role</label>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                            userData?.role === 'student'
                                                ? 'bg-blue-100 text-blue-800'
                                                : 'bg-purple-100 text-purple-800'
                                        }`}>
                                            {userData?.role === 'student' ? 'Student' : 'Parent'}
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

                                {/* Member Since */}
                                <div className="flex items-center gap-3 md:col-span-2">
                                    <FaCalendar className="text-blue-500 w-5 h-5" />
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

            {/* College Goals Section */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                    <button
                        onClick={() => toggleSection('collegeGoals')}
                        className="flex items-center gap-3"
                    >
                        <FaBullseye className="text-blue-500 w-6 h-6" />
                        <h3 className="text-xl font-bold text-gray-800">College Goals</h3>
                        {expandedSections.collegeGoals ? <FaChevronUp /> : <FaChevronDown />}
                    </button>
                </div>

                <AnimatePresence>
                    {expandedSections.collegeGoals && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                        >
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Target Country */}
                                <div className="flex items-center gap-3">
                                    <FaGlobe className="text-blue-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Target Country</label>
                                        {editMode ? (
                                            <select
                                                value={editData.collegeGoals?.targetCountry || ''}
                                                onChange={(e) => handleInputChange('collegeGoals.targetCountry', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">Select Country</option>
                                                {dropdownOptions.countries.map(country => (
                                                    <option key={country} value={country}>{country}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.collegeGoals?.targetCountry || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Desired Major */}
                                <div className="flex items-center gap-3">
                                    <FaGraduationCap className="text-blue-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Desired Major</label>
                                        {editMode ? (
                                            <select
                                                value={editData.collegeGoals?.desiredMajor || ''}
                                                onChange={(e) => handleInputChange('collegeGoals.desiredMajor', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">Select Major</option>
                                                {dropdownOptions.majors.map(major => (
                                                    <option key={major} value={major}>{major}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.collegeGoals?.desiredMajor || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Desired Degree */}
                                <div className="flex items-center gap-3">
                                    <FaGraduationCap className="text-blue-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Desired Degree</label>
                                        {editMode ? (
                                            <select
                                                value={editData.collegeGoals?.desiredDegree || ''}
                                                onChange={(e) => handleInputChange('collegeGoals.desiredDegree', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">Select Degree</option>
                                                {dropdownOptions.programs.map(program => (
                                                    <option key={program} value={program}>{program}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.collegeGoals?.desiredDegree || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Budget Range */}
                                <div className="flex items-center gap-3 md:col-span-2">
                                    <FaDollarSign className="text-blue-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Budget Range</label>
                                        {editMode ? (
                                            <select
                                                value={editData.collegeGoals?.budgetRange || ''}
                                                onChange={(e) => handleInputChange('collegeGoals.budgetRange', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">Select Budget Range</option>
                                                <option value="under-10k">Under $10,000</option>
                                                <option value="10k-25k">$10,000 - $25,000</option>
                                                <option value="25k-50k">$25,000 - $50,000</option>
                                                <option value="above-50k">Above $50,000</option>
                                            </select>
                                        ) : (
                                            <p className="font-medium text-gray-800">
                                                {userData?.collegeGoals?.budgetRange ? 
                                                    userData.collegeGoals.budgetRange.replace('-', ' - ').replace('k', ',000').replace('under', 'Under $').replace('above', 'Above $') :
                                                    'Not specified'
                                                }
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Scholarship Goals Section */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                    <button
                        onClick={() => toggleSection('scholarshipGoals')}
                        className="flex items-center gap-3"
                    >
                        <FaScholarship className="text-purple-500 w-6 h-6" />
                        <h3 className="text-xl font-bold text-gray-800">Scholarship Goals</h3>
                        {expandedSections.scholarshipGoals ? <FaChevronUp /> : <FaChevronDown />}
                    </button>
                </div>

                <AnimatePresence>
                    {expandedSections.scholarshipGoals && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                        >
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Country for Scholarship */}
                                <div className="flex items-center gap-3">
                                    <FaGlobe className="text-purple-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Country</label>
                                        {editMode ? (
                                            <select
                                                value={editData.scholarshipGoals?.country || ''}
                                                onChange={(e) => handleInputChange('scholarshipGoals.country', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            >
                                                <option value="">Select Country</option>
                                                {scholarshipOptions.countries.map(country => (
                                                    <option key={country} value={country}>{country}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.scholarshipGoals?.country || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Major for Scholarship */}
                                <div className="flex items-center gap-3">
                                    <FaGraduationCap className="text-purple-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Major</label>
                                        {editMode ? (
                                            <select
                                                value={editData.scholarshipGoals?.major || ''}
                                                onChange={(e) => handleInputChange('scholarshipGoals.major', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            >
                                                <option value="">Select Major</option>
                                                {scholarshipOptions.majors.map(major => (
                                                    <option key={major} value={major}>{major}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.scholarshipGoals?.major || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Type for Scholarship */}
                                <div className="flex items-center gap-3">
                                    <FaTag className="text-purple-500 w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Type</label>
                                        {editMode ? (
                                            <select
                                                value={editData.scholarshipGoals?.type || ''}
                                                onChange={(e) => handleInputChange('scholarshipGoals.type', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            >
                                                <option value="">Select Type</option>
                                                {scholarshipOptions.types.map(type => (
                                                    <option key={type} value={type}>{type}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.scholarshipGoals?.type || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );

    const renderApplicationsTab = () => {
        const applications = getApplicationStatus();
        
        return (
            <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-lg border border-gray-200">
                    <div className="p-6 border-b border-gray-200">
                        <h3 className="text-xl font-bold text-gray-800">My Applications ({applications.length})</h3>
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
                                <button 
                                    onClick={() => navigate('/explore-colleges')}
                                    className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    Explore Universities
                                </button>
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
                    </div>
                    <div className="p-6">
                        {bookmarks.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {bookmarks.map((bookmark, index) => (
                                    <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                                        <div className="flex items-center gap-3">
                                            <FaUniversity className="text-blue-500 w-5 h-5" />
                                            <div>
                                                <h4 className="font-semibold text-gray-800">{bookmark.name || `University ${bookmark.id}`}</h4>
                                                <p className="text-sm text-gray-600">ID: {bookmark.id || bookmark}</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => navigate(`/university/${bookmark.id || bookmark}`)}
                                            className="mt-3 w-full px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm"
                                        >
                                            View Details
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <FaBookmark className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500">No bookmarks found</p>
                                <button 
                                    onClick={() => navigate('/explore-colleges')}
                                    className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                                >
                                    Explore Universities
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    const renderRecommendationsTab = () => {
        return (
            <div className="space-y-6">
                {/* Recommended Universities */}
                <div className="bg-white rounded-xl shadow-lg border border-gray-200">
                    <div className="p-6 border-b border-gray-200">
                        <div className="flex items-center gap-3">
                            <FaUniversity className="text-blue-500 w-6 h-6" />
                            <h3 className="text-xl font-bold text-gray-800">Recommended Universities for You</h3>
                        </div>
                        <p className="text-gray-600 mt-1">Based on your college goals and preferences</p>
                    </div>
                    <div className="p-6">
                        {loadingRecommendations ? (
                            <div className="flex justify-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                            </div>
                        ) : recommendedUniversities.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {recommendedUniversities.map((university, index) => (
                                    <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                                        <div className="flex items-start justify-between mb-3">
                                            <div>
                                                <h4 className="font-semibold text-gray-800">{university.name}</h4>
                                                <p className="text-sm text-gray-600">{university.country}</p>
                                            </div>
                                            <div className="flex items-center gap-1 bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs">
                                                <FaStar className="w-3 h-3" />
                                                #{university.ranking}
                                            </div>
                                        </div>
                                        <div className="text-sm text-gray-600 mb-3">
                                            <div className="flex items-center gap-1 mb-1">
                                                <FaDollarSign className="w-3 h-3" />
                                                {formatCurrency(university.tuitionFee)} / year
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => navigate(`/university/${university.id}`)}
                                                className="flex-1 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm"
                                            >
                                                View Details
                                            </button>
                                            <button className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm">
                                                <FaBookmark className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <FaLightbulb className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500 mb-2">No recommendations yet</p>
                                <p className="text-gray-400 text-sm">Complete your college goals to get personalized recommendations</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Recommended Scholarships */}
                <div className="bg-white rounded-xl shadow-lg border border-gray-200">
                    <div className="p-6 border-b border-gray-200">
                        <div className="flex items-center gap-3">
                            <FaScholarship className="text-purple-500 w-6 h-6" />
                            <h3 className="text-xl font-bold text-gray-800">Recommended Scholarships for You</h3>
                        </div>
                        <p className="text-gray-600 mt-1">Based on your scholarship goals and academic profile</p>
                    </div>
                    <div className="p-6">
                        {recommendedScholarships.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {recommendedScholarships.map((scholarship, index) => (
                                    <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                                        <div className="flex items-start justify-between mb-3">
                                            <div>
                                                <h4 className="font-semibold text-gray-800">{scholarship.name}</h4>
                                                <p className="text-sm text-gray-600">{scholarship.country}</p>
                                            </div>
                                            <div className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs">
                                                {scholarship.type}
                                            </div>
                                        </div>
                                        <div className="text-sm text-gray-600 mb-3">
                                            <p>Major: {scholarship.major}</p>
                                            {scholarship.amount && (
                                                <p>Amount: {formatCurrency(scholarship.amount)}</p>
                                            )}
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => navigate(`/scholarship/${scholarship.id}`)}
                                                className="flex-1 px-3 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors text-sm"
                                            >
                                                View Details
                                            </button>
                                            <button className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm">
                                                <FaBookmark className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <FaLightbulb className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500 mb-2">No scholarship recommendations yet</p>
                                <p className="text-gray-400 text-sm">Complete your scholarship goals to get personalized recommendations</p>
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
                                                <FaHistory className="text-blue-500 w-5 h-5" />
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

    const renderTabContent = () => {
        switch (activeTab) {
            case 'profile':
                return renderProfileTab();
            case 'applications':
                return renderApplicationsTab();
            case 'bookmarks':
                return renderBookmarksTab();
            case 'recommendations':
                return renderRecommendationsTab();
            case 'activity':
                return renderActivityTab();
            default:
                return renderProfileTab();
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Debug Section - Remove this after testing */}
            {userData && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 mx-6 mt-4">
                    <strong>🐛 DEBUG INFO:</strong>
                    <br />
                    <strong>Basic Info Country:</strong> {userData.country || 'EMPTY'}
                    <br />
                    <strong>College Goals Target Country:</strong> {userData.collegeGoals?.targetCountry || 'EMPTY'}
                    <br />
                    <strong>College Goals Desired Major:</strong> {userData.collegeGoals?.desiredMajor || 'EMPTY'}
                    <br />
                    <strong>College Goals Budget Range:</strong> {userData.collegeGoals?.budgetRange || 'EMPTY'}
                    <br />
                    <strong>Scholarship Goals Country:</strong> {userData.scholarshipGoals?.country || 'EMPTY'}
                    <br />
                    <strong>Raw collegeGoals object:</strong> {JSON.stringify(userData.collegeGoals)}
                    <br />
                    <strong>Raw scholarshipGoals object:</strong> {JSON.stringify(userData.scholarshipGoals)}
                </div>
            )}
            
            <div className="bg-white shadow-sm border-b border-gray-200">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
                            <p className="text-gray-600 mt-1">Manage your profile and track your educational journey</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaUser className="w-8 h-8 text-blue-500" />
                            <div>
                                <p className="font-semibold text-gray-800">{userData?.name || 'Student'}</p>
                                <p className="text-sm text-gray-600">{userData?.role || 'Student'}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-8">
                {/* Tab Navigation */}
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 mb-8">
                    <div className="flex overflow-x-auto">
                        {tabs.map((tab) => {
                            const IconComponent = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-3 px-6 py-4 font-medium transition-colors whitespace-nowrap ${
                                        activeTab === tab.id
                                            ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                                            : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                                    }`}
                                >
                                    <IconComponent className="w-5 h-5" />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Tab Content */}
                {renderTabContent()}
            </div>
        </div>
    );
};

export default DashboardStudent;
