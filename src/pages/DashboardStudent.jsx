import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, collection, getDocs, query, orderBy, limit, serverTimestamp, where } from 'firebase/firestore';
import { db } from '../firebase/config';
import { 
    FaUser, 
    FaEnvelope, 
    FaAt,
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
    FaTag,
    FaHistory,
    FaUserCheck
} from 'react-icons/fa';
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from 'motion/react';
import BehaviorBasedRecommendations from '../components/BehaviorBasedRecommendations';
// Debug components - hidden for production
// import ActivityDebugPanel from '../components/ActivityDebugPanel';
// import BehaviorAnalysisDebug from '../components/BehaviorAnalysisDebug';
// import ScholarshipRecommendationDebug from '../components/ScholarshipRecommendationDebug';
import { useBookmark } from '../hooks/useBookmark';

const DashboardStudent = () => {
    const { currentUser, loading: authLoading } = useAuth();
    const { getAllBookmarks } = useBookmark();
    const navigate = useNavigate();
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const [editData, setEditData] = useState({});
    const [activeTab, setActiveTab] = useState('profile');
    const [expandedSections, setExpandedSections] = useState({
        basicInfo: true,
        grades: true,
        scholarshipGoals: true,
        collegeGoals: true,
        applicationStatus: false,
        preferences: false
    });
    const [stats, setStats] = useState({
        totalApplications: 0,
        totalBookmarks: 0,
        totalUniversityBookmarks: 0,
        totalScholarshipBookmarks: 0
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
    const [bookmarkedUniversities, setBookmarkedUniversities] = useState([]);
    const [bookmarkedMajors, setBookmarkedMajors] = useState([]);
    const [bookmarkedScholarships, setBookmarkedScholarships] = useState([]);
    const [recentActivities, setRecentActivities] = useState([]);
    const [applications, setApplications] = useState([]);
    const [parentRecommendations, setParentRecommendations] = useState({
        universities: [],
        scholarships: []
    });
    const [loadingParentRecommendations, setLoadingParentRecommendations] = useState(false);
    const [gradeData, setGradeData] = useState(null);
    const [parentConnectionRequests, setParentConnectionRequests] = useState([]);
    const [connectedParents, setConnectedParents] = useState([]);
    const [requirements, setRequirements] = useState([]);

    // Tabs configuration
    const tabs = [
        { id: 'profile', label: 'Profile', icon: FaUser },
        { id: 'recommendations', label: 'Recommendations', icon: FaStar },
        { id: 'applications', label: 'My Applications', icon: FaFileAlt },
        { id: 'bookmarks', label: 'Bookmarks', icon: FaBookmark },
        { id: 'fromparents', label: 'From Parents', icon: FaUserCheck }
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
                        emailVerified: userData.emailVerified || false,
                        // Include timestamp fields from database
                        createdAt: userData.createdAt,
                        signupDate: userData.signupDate
                    };

                }
                
                // 2. Fetch collegeGoals from users > userid document (not subcollection)
                // Check if collegeGoals exists in main document first, then check subcollection
                let collegeGoalsData = {};
                
                // First, check main document for collegeGoals (DashboardUser.jsx style)
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    if (userData.collegeGoals) {

                        
                        if (Array.isArray(userData.collegeGoals) && userData.collegeGoals.length > 0) {
                            // If stored as array, take the first element
                            collegeGoalsData = userData.collegeGoals[0];
                        } else if (typeof userData.collegeGoals === 'object' && !Array.isArray(userData.collegeGoals)) {
                            // If stored as object, use directly
                            collegeGoalsData = userData.collegeGoals;
                        }
                    }
                }
                
                // If no data found in main document, check subcollection
                if (!collegeGoalsData.targetCountry && !collegeGoalsData.desiredMajor) {
                    const collegeGoalsRef = collection(db, 'users', currentUser.uid, 'collegeGoals');
                    const collegeGoalsSnapshot = await getDocs(collegeGoalsRef);
                    
                    if (!collegeGoalsSnapshot.empty) {
                        collegeGoalsSnapshot.docs.forEach((doc) => {
                            const docData = doc.data();
                            
                            collegeGoalsData = { 
                                ...collegeGoalsData, 
                                ...docData,
                                desiredMajor: docData.desiredMajor || '',
                                targetCountry: docData.targetCountry || '',
                                desiredRegion: docData.desiredRegion || ''
                            };
                        });
                    }
                }
                
                // Ensure default structure if still empty
                if (!collegeGoalsData.targetCountry && !collegeGoalsData.desiredMajor && !collegeGoalsData.desiredRegion) {
                    collegeGoalsData = {
                        targetCountry: '',
                        desiredMajor: '',
                        desiredRegion: ''
                    };
                }
                
                // 3. Fetch scholarshipGoals from users > userid document (not subcollection)
                // Check if scholarshipGoals exists in main document first, then check subcollection
                let scholarshipGoalsData = {};
                
                // First, check main document for scholarshipGoals (DashboardUser.jsx style)
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    if (userData.scholarshipGoals) {

                        
                        if (Array.isArray(userData.scholarshipGoals) && userData.scholarshipGoals.length > 0) {
                            // If stored as array, take the first element
                            scholarshipGoalsData = userData.scholarshipGoals[0];
                        } else if (typeof userData.scholarshipGoals === 'object' && !Array.isArray(userData.scholarshipGoals)) {
                            // If stored as object, use directly
                            scholarshipGoalsData = userData.scholarshipGoals;
                        }
                    }
                }
                
                // If no data found in main document, check subcollection
                if (!scholarshipGoalsData.country && !scholarshipGoalsData.major) {
                    const scholarshipGoalsRef = collection(db, 'users', currentUser.uid, 'scholarshipGoals');
                    const scholarshipGoalsSnapshot = await getDocs(scholarshipGoalsRef);
                    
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
                        console.log('Final merged scholarshipGoalsData from subcollection:', scholarshipGoalsData);
                    }
                }
                
                // Ensure default structure if still empty
                if (!scholarshipGoalsData.country && !scholarshipGoalsData.major) {
                    scholarshipGoalsData = {
                        country: '',
                        major: '',
                        type: ''
                    };
                    console.log('Using default scholarshipGoalsData:', scholarshipGoalsData);
                }
                
                // 4. Extract grade data from main user document (not separate document)
                let gradesData = null;
                console.log('=== EXTRACTING GRADE DATA FROM USER DOCUMENT ===');
                
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    console.log('Full user data:', userData);
                    console.log('Grade field exists?', !!userData.grade);
                    
                    if (userData.grade) {
                        gradesData = userData.grade;
                        console.log('✅ Grade data found in user document:', gradesData);
                        console.log('Grade data keys:', Object.keys(gradesData));
                        
                        // Extract GPA value if it exists
                        if (gradesData.GPA?.value) {
                            console.log('🎯 GPA value found:', gradesData.GPA.value);
                        }
                    } else {
                        console.log('❌ No grade field found in user document');
                        console.log('� User may not have completed grade section in onboarding');
                    }
                } else {
                    console.log('❌ User document does not exist');
                }
                
                console.log('=== SETTING GRADE DATA ===');
                console.log('Final gradesData to set:', gradesData);
                setGradeData(gradesData);
                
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
                console.log('College Goals data after processing:', collegeGoalsData);
                console.log('College Goals targetCountry:', collegeGoalsData.targetCountry);
                console.log('College Goals desiredMajor:', collegeGoalsData.desiredMajor);
                console.log('Processed College Goals:', collegeGoalsData);
                console.log('=== DEBUG SCHOLARSHIP GOALS ===');
                console.log('Scholarship Goals data after processing:', scholarshipGoalsData);
                console.log('Scholarship Goals country:', scholarshipGoalsData.country);
                console.log('Scholarship Goals major:', scholarshipGoalsData.major);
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
                // Get applications from subcollection
                const applicationsRef = collection(db, 'users', currentUser.uid, 'applicationStatus');
                const applicationsSnapshot = await getDocs(applicationsRef);
                const userApplications = applicationsSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setApplications(userApplications);
                
                const applicationCount = userApplications.length;
                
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
                
                // Get bookmark data first
                const bookmarks = await getAllBookmarks();
                const bookmarkedUniversitiesData = bookmarks.universities || [];
                const bookmarkedMajorsData = bookmarks.majors || [];
                const bookmarkedScholarshipsData = bookmarks.scholarships || [];
                
                setStats({
                    totalApplications: applicationCount,
                    totalBookmarks: bookmarkedUniversitiesData.length + bookmarkedMajorsData.length + bookmarkedScholarshipsData.length,
                    totalUniversityBookmarks: bookmarkedUniversitiesData.length,
                    totalMajorBookmarks: bookmarkedMajorsData.length,
                    totalScholarshipBookmarks: bookmarkedScholarshipsData.length,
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
    }, [currentUser, authLoading, getAllBookmarks]);

    // Load parent recommendations and connected parents
    useEffect(() => {
        const loadParentRecommendations = async () => {
            if (!currentUser) return;
            
            try {
                setLoadingParentRecommendations(true);
                
                console.log('🔍 Loading parent data from parentchildconnection collection...');
                
                // Query parentchildconnection collection for this student
                const connectionsRef = collection(db, 'parentchildconnection');
                const connectionsQuery = query(
                    connectionsRef,
                    where('studentId', '==', currentUser.uid)
                );
                
                const connectionsSnapshot = await getDocs(connectionsQuery);
                console.log('📊 Found parentchildconnection documents:', connectionsSnapshot.size);
                
                const pendingRequests = [];
                const acceptedConnections = [];
                const allUniversities = [];
                const allScholarships = [];
                
                for (const connectionDoc of connectionsSnapshot.docs) {
                    const data = connectionDoc.data();
                    console.log('📄 Processing connection:', {
                        id: connectionDoc.id,
                        parentId: data.parentId,
                        studentId: data.studentId,
                        status: data.status,
                        parentName: data.parentName
                    });
                    
                    // Verify this connection is for the current student
                    if (data.studentId === currentUser.uid) {
                        const connectionData = {
                            id: connectionDoc.id,
                            parentId: data.parentId,
                            parentName: data.parentName,
                            parentEmail: data.parentEmail,
                            parentProfile: data.parentProfile || {},
                            studentId: data.studentId,
                            studentName: data.studentName,
                            studentEmail: data.studentEmail,
                            status: data.status,
                            requestMessage: data.requestMessage,
                            connectionType: data.connectionType,
                            isActive: data.isActive,
                            universitiesSharing: data.universitiesSharing || [],
                            scholarshipsSharing: data.scholarshipsSharing || [],
                            createdAt: data.createdAt,
                            updatedAt: data.updatedAt
                        };
                        
                        if (data.status === 'pending') {
                            pendingRequests.push({
                                ...connectionData,
                                message: data.requestMessage || `${data.parentName} wants to connect with you to support your educational journey.`
                            });
                            console.log('✅ Added pending request from:', data.parentName);
                        } else if (data.status === 'accept' && data.isActive) {
                            acceptedConnections.push(connectionData);
                            console.log('✅ Added accepted connection with:', data.parentName);
                            
                            // Load shared universities
                            if (data.universitiesSharing && data.universitiesSharing.length > 0) {
                                console.log('🏫 Loading shared universities from:', data.parentName);
                                for (const universityId of data.universitiesSharing) {
                                    try {
                                        const universityDoc = await getDoc(doc(db, 'universities', universityId));
                                        if (universityDoc.exists()) {
                                            allUniversities.push({
                                                id: universityId,
                                                parentName: data.parentName,
                                                parentId: data.parentId,
                                                sharedAt: data.updatedAt || data.createdAt,
                                                ...universityDoc.data()
                                            });
                                            console.log('✅ Added university:', universityDoc.data().name);
                                        }
                                    } catch (error) {
                                        console.error('❌ Error loading university:', universityId, error);
                                    }
                                }
                            }
                            
                            // Load shared scholarships
                            if (data.scholarshipsSharing && data.scholarshipsSharing.length > 0) {
                                console.log('🎓 Loading shared scholarships from:', data.parentName);
                                for (const scholarshipId of data.scholarshipsSharing) {
                                    try {
                                        const scholarshipDoc = await getDoc(doc(db, 'scholarships', scholarshipId));
                                        if (scholarshipDoc.exists()) {
                                            allScholarships.push({
                                                id: scholarshipId,
                                                parentName: data.parentName,
                                                parentId: data.parentId,
                                                sharedAt: data.updatedAt || data.createdAt,
                                                ...scholarshipDoc.data()
                                            });
                                            console.log('✅ Added scholarship:', scholarshipDoc.data().name);
                                        }
                                    } catch (error) {
                                        console.error('❌ Error loading scholarship:', scholarshipId, error);
                                    }
                                }
                            }
                        }
                    }
                }
                
                console.log('📋 Summary:', {
                    pendingRequests: pendingRequests.length,
                    acceptedConnections: acceptedConnections.length,
                    universities: allUniversities.length,
                    scholarships: allScholarships.length
                });
                
                // Update state with all loaded data
                setParentConnectionRequests(pendingRequests);
                setConnectedParents(acceptedConnections);
                setParentRecommendations({
                    universities: allUniversities,
                    scholarships: allScholarships
                });
                
            } catch (error) {
                console.error('❌ Error loading parent recommendations from parentchildconnection:', error);
                if (error.code === 'permission-denied') {
                    console.log('🚨 Permission denied accessing parentchildconnection collection');
                    console.log('Please ensure Firebase Security Rules allow read access for authenticated users');
                }
            } finally {
                setLoadingParentRecommendations(false);
            }
        };

        if (currentUser && !authLoading && userData) {
            loadParentRecommendations();
        }
    }, [currentUser, authLoading, userData]);

    // Handle accept connection request
    const handleAcceptConnectionRequest = async (request) => {
        try {
            console.log('🔗 Accepting connection request:', request);
            
            // 1. Update the connection status in parentchildconnection collection
            if (request.id) {
                await updateDoc(doc(db, 'parentchildconnection', request.id), {
                    status: 'accept',
                    acceptedAt: serverTimestamp(),
                    updatedAt: serverTimestamp(),
                    isActive: true
                });
                console.log('✅ Updated parentchildconnection status to accept');
            }

            // Remove from connection requests state
            setParentConnectionRequests(prev => 
                prev.filter(req => req.id !== request.id)
            );

            // Add to connected parents and reload shared data
            const acceptedConnection = {
                ...request,
                status: 'accept',
                isActive: true,
                acceptedAt: new Date()
            };
            
            setConnectedParents(prev => [...prev, acceptedConnection]);

            setSuccessMessage('✅ Connection request accepted successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
            
            console.log('✅ Connection accepted successfully');
        } catch (error) {
            console.error('❌ Error accepting connection request:', error);
            setSuccessMessage('❌ Failed to accept connection request');
            setTimeout(() => setSuccessMessage(''), 3000);
        }
    };

    // Handle reject connection request
    const handleRejectConnectionRequest = async (request) => {
        try {
            console.log('❌ Rejecting connection request:', request);
            
            // 1. Update the connection status in parentchildconnection collection
            if (request.id) {
                await updateDoc(doc(db, 'parentchildconnection', request.id), {
                    status: 'reject',
                    rejectedAt: serverTimestamp(),
                    updatedAt: serverTimestamp(),
                    isActive: false
                });
                console.log('✅ Updated parentchildconnection status to reject');
            }

            // Remove from connection requests state
            setParentConnectionRequests(prev => 
                prev.filter(req => req.id !== request.id)
            );

            setSuccessMessage('Connection request rejected');
            setTimeout(() => setSuccessMessage(''), 3000);
            
            console.log('✅ Connection rejected successfully');
        } catch (error) {
            console.error('❌ Error rejecting connection request:', error);
            setSuccessMessage('❌ Failed to reject connection request');
            setTimeout(() => setSuccessMessage(''), 3000);
        }
    };

    // Load dropdown options
    useEffect(() => {
        const loadDropdownOptions = async () => {
            try {
                // Load countries from metadata
                const countriesDoc = await getDoc(doc(db, 'metadata', 'countries'));
                const countriesData = countriesDoc.exists() ? countriesDoc.data().list || [] : [];
                
                // Filter countries to ensure they are strings
                const countries = countriesData.filter(country => typeof country === 'string');

                // Load requirements from metadata for grades editing
                try {
                    const requirementsDoc = await getDoc(doc(db, 'metadata', 'requirements'));
                    if (requirementsDoc.exists()) {
                        const requirementsData = requirementsDoc.data();
                        setRequirements(requirementsData.list || []);
                    } else {
                        console.log('Requirements document not found');
                        setRequirements([]);
                    }
                } catch (error) {
                    console.error('Error loading requirements:', error);
                    setRequirements([]);
                }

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
                        data.programs.forEach(program => {
                            if (typeof program === 'object' && program.name) {
                                programsSet.add(program.name);
                            } else if (typeof program === 'string') {
                                programsSet.add(program);
                            }
                        });
                    }
                });

                setDropdownOptions({
                    majors: Array.from(majorsSet).sort(),
                    countries: Array.from(new Set(countries)).sort(),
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
                    if (data.country && typeof data.country === 'string') {
                        scholarshipCountriesSet.add(data.country);
                    }
                    if (data.major && typeof data.major === 'string') {
                        scholarshipMajorsSet.add(data.major);
                    }
                    if (data.type && typeof data.type === 'string') {
                        scholarshipTypesSet.add(data.type);
                    }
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
            if (!userData?.collegeGoals && !gradeData) return;

            const { desiredMajor, targetCountry, desiredRegion } = userData?.collegeGoals || {};
            
            // Only fetch recommendations if at least one college goal is filled OR grade data exists
            if (!desiredMajor && !targetCountry && !desiredRegion && !gradeData) {
                setRecommendedUniversities([]);
                return;
            }

            try {
                setLoadingRecommendations(true);
                console.log('Fetching university recommendations based on:', {
                    collegeGoals: userData?.collegeGoals,
                    gradeData: gradeData
                });
                console.log('College Goals details:', {
                    desiredMajor,
                    targetCountry,
                    desiredRegion
                });
                console.log('Grade Data details:', {
                    totalGradeFields: gradeData ? Object.keys(gradeData).length : 0,
                    gradeTypes: gradeData ? Object.keys(gradeData) : [],
                    gradeValues: gradeData ? Object.entries(gradeData).map(([key, value]) => 
                        `${key}: ${value?.value || 'N/A'}`).join(', ') : 'No grades',
                    desiredMajorForMatching: desiredMajor
                });
                
                // Extra debugging
                console.log('Raw userData:', userData);
                console.log('Raw userData.collegeGoals:', userData?.collegeGoals);
                console.log('Raw gradeData:', gradeData);

                const universitiesSnapshot = await getDocs(collection(db, 'universities'));
                const universities = universitiesSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));

                // Define which criteria are filled (not empty)
                const filledCriteria = [];
                if (desiredMajor && desiredMajor.trim() !== '') filledCriteria.push('major');
                if (targetCountry && targetCountry.trim() !== '') filledCriteria.push('country');
                if (desiredRegion && desiredRegion.trim() !== '') filledCriteria.push('region');
                if (gradeData && Object.keys(gradeData).length > 1) filledCriteria.push('academic-record');

                console.log('Filled criteria that will be used for matching:', filledCriteria);

                // Filter universities that match criteria
                const matchedUniversities = universities.filter(uni => {
                    let matchedCriteria = [];
                    let score = 0;
                    let anyCollegeGoalMatch = false; // Track if ANY college goal matches

                    // Check major compatibility
                    if (filledCriteria.includes('major')) {
                        let majorMatch = false;
                        
                        if (uni.majors && Array.isArray(uni.majors)) {
                            majorMatch = uni.majors.some(major => {
                                if (typeof major === 'object' && major.majorName) {
                                    return major.majorName.toLowerCase().includes(desiredMajor.toLowerCase()) ||
                                           desiredMajor.toLowerCase().includes(major.majorName.toLowerCase());
                                }
                                return major.toLowerCase().includes(desiredMajor.toLowerCase()) ||
                                       desiredMajor.toLowerCase().includes(major.toLowerCase());
                            });
                        }
                        
                        if (majorMatch) {
                            score += 40;
                            matchedCriteria.push('Major');
                            anyCollegeGoalMatch = true;
                        }
                    }

                    // Check country compatibility
                    if (filledCriteria.includes('country')) {
                        let countryMatch = false;
                        
                        if (uni.country) {
                            countryMatch = uni.country.toLowerCase().includes(targetCountry.toLowerCase()) ||
                                          targetCountry.toLowerCase().includes(uni.country.toLowerCase());
                        }
                        
                        if (countryMatch) {
                            score += 30;
                            matchedCriteria.push('Country');
                            anyCollegeGoalMatch = true;
                        }
                    }

                    // Check region compatibility
                    if (filledCriteria.includes('region')) {
                        let regionMatch = false;
                        
                        if (uni.region) {
                            regionMatch = uni.region.toLowerCase() === desiredRegion.toLowerCase();
                        }
                        
                        if (regionMatch) {
                            score += 15;
                            matchedCriteria.push('Region');
                            anyCollegeGoalMatch = true;
                        }
                    }

                    // Major-specific grade requirements matching (strict requirement)
                    if (filledCriteria.includes('academic-record') && desiredMajor && uni.majors) {
                        let majorRequirementsMet = false;
                        let metRequirements = [];
                        let majorMatchFound = false;
                        
                        // Find matching major and check its requirements
                        for (const major of uni.majors) {
                            if (typeof major === 'object' && major.majorName && major.majorRequirements) {
                                // Check if this major matches the desired major
                                const majorMatches = major.majorName.toLowerCase().includes(desiredMajor.toLowerCase()) ||
                                                   desiredMajor.toLowerCase().includes(major.majorName.toLowerCase());
                                
                                if (majorMatches) {
                                    majorMatchFound = true;
                                    let allMajorRequirementsMet = true;
                                    
                                    console.log(`🎯 Checking requirements for major: ${major.majorName}`);
                                    console.log('Major requirements:', major.majorRequirements);
                                    
                                    // Check each major-specific requirement
                                    for (const requirement of major.majorRequirements) {
                                        const reqType = requirement.type;
                                        const reqMinScore = parseFloat(requirement.minScore) || 0;
                                        
                                        console.log(`📋 Checking requirement: ${reqType} ≥ ${reqMinScore}`);
                                        
                                        // Check if user has this grade type
                                        if (gradeData[reqType] && gradeData[reqType].value) {
                                            const userScore = parseFloat(gradeData[reqType].value);
                                            console.log(`📊 User score: ${reqType} = ${userScore}`);
                                            
                                            if (userScore >= reqMinScore) {
                                                score += 20; // Higher score for major-specific requirements
                                                metRequirements.push(`${major.majorName} - ${reqType}: ${userScore}≥${reqMinScore}`);
                                                console.log(`✅ Requirement met: ${reqType} ${userScore} ≥ ${reqMinScore}`);
                                            } else {
                                                allMajorRequirementsMet = false;
                                                console.log(`❌ Requirement not met: ${reqType} ${userScore} < ${reqMinScore}`);
                                                break;
                                            }
                                        } else {
                                            allMajorRequirementsMet = false;
                                            console.log(`❌ Missing grade type: ${reqType}`);
                                            break;
                                        }
                                    }
                                    
                                    if (allMajorRequirementsMet) {
                                        majorRequirementsMet = true;
                                        console.log(`✅ All requirements met for major: ${major.majorName}`);
                                        break; // Found a matching major with met requirements
                                    } else {
                                        console.log(`❌ Requirements not met for major: ${major.majorName}`);
                                    }
                                }
                            }
                        }
                        
                        // If we found a matching major but requirements not met, skip university
                        if (majorMatchFound && !majorRequirementsMet) {
                            console.log(`❌ Skipping ${uni.name}: Major-specific requirements not met`);
                            return false;
                        }
                        
                        // If we found a matching major and requirements are met
                        if (majorMatchFound && majorRequirementsMet) {
                            matchedCriteria.push('Major Requirements Met');
                            console.log(`✅ ${uni.name}: Major-specific requirements satisfied`);
                        }
                        
                        // If no matching major found but academic record exists, still consider university
                        if (!majorMatchFound) {
                            console.log(`⚠️ No matching major found in ${uni.name} for desired major: ${desiredMajor}`);
                        }
                        
                        // Store the met requirements details for display
                        uni.metRequirements = metRequirements;
                    }

                    // Determine if university should be included based on matching criteria
                    const collegeGoalCriteria = filledCriteria.filter(c => !['academic-record'].includes(c));
                    const hasCollegeGoals = collegeGoalCriteria.length > 0;
                    const hasGradeData = filledCriteria.includes('academic-record');
                    
                    // New logic: Include university if ANY criteria matches (not ALL)
                    let shouldIncludeUniversity = false;
                    
                    // If we have college goals and at least one matches, include university
                    if (hasCollegeGoals && anyCollegeGoalMatch) {
                        shouldIncludeUniversity = true;
                        console.log(`✅ Including ${uni.name}: College goal(s) matched`);
                    }
                    
                    // If we have grade data and major requirements are met, include university
                    if (hasGradeData && matchedCriteria.includes('Major Requirements Met')) {
                        shouldIncludeUniversity = true;
                        console.log(`✅ Including ${uni.name}: Grade requirements met`);
                    }
                    
                    // If we only have grade data (no college goals) and university has any grade-compatible features
                    if (!hasCollegeGoals && hasGradeData) {
                        shouldIncludeUniversity = true;
                        console.log(`✅ Including ${uni.name}: Grade data available (no college goals specified)`);
                    }
                    
                    // If no criteria filled, don't include
                    if (!hasCollegeGoals && !hasGradeData) {
                        shouldIncludeUniversity = false;
                        console.log(`❌ Skipping ${uni.name}: No criteria specified`);
                    }
                    
                    // Skip university if it doesn't meet any criteria
                    if (!shouldIncludeUniversity) {
                        console.log(`❌ Skipping ${uni.name}: No matching criteria found`);
                        return false;
                    }

                    // Bonus points for high ranking (if ranking exists)
                    if (uni.ranking && uni.ranking <= 100) {
                        score += Math.max(0, 5 - (uni.ranking / 20)); // Max 5 bonus points
                    }

                    // Add properties to university object
                    uni.compatibilityScore = score;
                    uni.matchedCriteria = matchedCriteria;
                    uni.requiredCriteriaCount = filledCriteria.length;
                    uni.matchedCriteriaCount = matchedCriteria.length;
                    
                    return true;
                });

                // Sort by compatibility score and take top 6
                const topRecommendations = matchedUniversities
                    .sort((a, b) => b.compatibilityScore - a.compatibilityScore)
                    .slice(0, 6);

                console.log('All universities:', universities.length);
                console.log('Required criteria count:', filledCriteria.length);
                console.log('Universities matching ANY criteria:', matchedUniversities.length);
                console.log('Top 6 university recommendations:', topRecommendations);
                
                // Enhanced logging for matching results
                console.log('=== UNIVERSITY MATCHING RESULTS ===');
                console.log('Filled criteria:', filledCriteria);
                
                if (matchedUniversities.length > 0) {
                    matchedUniversities.forEach((uni, index) => {
                        console.log(`${index + 1}. ${uni.name}:`, {
                            matchedCriteria: uni.matchedCriteria,
                            compatibilityScore: uni.compatibilityScore,
                            matchedCount: uni.matchedCriteriaCount,
                            totalCriteria: uni.requiredCriteriaCount
                        });
                    });
                }
                
                console.log('Sample university data:', universities[0]); // Log first university structure
                
                // Log some examples of filtered universities
                if (matchedUniversities.length > 0) {
                    console.log('Example of matched university:', {
                        name: matchedUniversities[0].name,
                        country: matchedUniversities[0].country,
                        majors: matchedUniversities[0].majors,
                        programs: matchedUniversities[0].programs,
                        tuitionFee: matchedUniversities[0].tuitionFee,
                        matchedCriteria: matchedUniversities[0].matchedCriteria,
                        compatibilityScore: matchedUniversities[0].compatibilityScore
                    });
                }
                
                setRecommendedUniversities(topRecommendations);
            } catch (error) {
                console.error('Error fetching university recommendations:', error);
                setRecommendedUniversities([]);
            } finally {
                setLoadingRecommendations(false);
            }
        };

        if (userData || gradeData) {
            fetchUniversityRecommendations();
        }
    }, [userData, gradeData]);

    // Fetch scholarship recommendations based on scholarship goals
    useEffect(() => {
        const fetchScholarshipRecommendations = async () => {
            if (!userData?.scholarshipGoals) return;

            const { country, major, type } = userData.scholarshipGoals;
            
            // Only fetch recommendations if at least one scholarship goal is filled
            if (!country && !major && !type) {
                setRecommendedScholarships([]);
                return;
            }

            try {
                setLoadingRecommendations(true);
                console.log('Fetching scholarship recommendations based on:', userData.scholarshipGoals);
                console.log('Scholarship Goals details:', {
                    country,
                    major,
                    type
                });

                const scholarshipsSnapshot = await getDocs(collection(db, 'scholarships'));
                const scholarships = scholarshipsSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));

                // Define which criteria are filled (not empty)
                const filledCriteria = [];
                if (country && country.trim() !== '') filledCriteria.push('country');
                if (major && major.trim() !== '') filledCriteria.push('major');
                if (type && type.trim() !== '') filledCriteria.push('type');

                console.log('Filled criteria that must be matched:', filledCriteria);

                // Filter scholarships that match ALL filled criteria
                const matchedScholarships = scholarships.filter(scholarship => {
                    let matchesAllCriteria = true;
                    let matchedCriteria = [];
                    let score = 0;

                    // Check country compatibility - MUST match if country is filled
                    if (filledCriteria.includes('country')) {
                        let countryMatch = false;
                        
                        if (scholarship.country) {
                            countryMatch = scholarship.country.toLowerCase().includes(country.toLowerCase()) ||
                                          country.toLowerCase().includes(scholarship.country.toLowerCase());
                        }
                        
                        if (countryMatch) {
                            score += 40;
                            matchedCriteria.push('Country');
                        } else {
                            matchesAllCriteria = false;
                        }
                    }

                    // Check major compatibility - MUST match if major is filled
                    if (filledCriteria.includes('major')) {
                        let majorMatch = false;
                        
                        // Check in nested universities > majors structure
                        if (scholarship.universities && Array.isArray(scholarship.universities)) {
                            majorMatch = scholarship.universities.some(uni => {
                                if (uni.majors && Array.isArray(uni.majors)) {
                                    return uni.majors.some(scholarshipMajor => {
                                        return scholarshipMajor.toLowerCase().includes(major.toLowerCase()) ||
                                               major.toLowerCase().includes(scholarshipMajor.toLowerCase());
                                    });
                                }
                                return false;
                            });
                        }
                        
                        // Also check direct major field if exists
                        if (!majorMatch && scholarship.major) {
                            majorMatch = scholarship.major.toLowerCase().includes(major.toLowerCase()) ||
                                        major.toLowerCase().includes(scholarship.major.toLowerCase());
                        }
                        
                        if (majorMatch) {
                            score += 40;
                            matchedCriteria.push('Major');
                        } else {
                            matchesAllCriteria = false;
                        }
                    }

                    // Check type compatibility - MUST match if type is filled
                    if (filledCriteria.includes('type')) {
                        let typeMatch = false;
                        
                        if (scholarship.type) {
                            typeMatch = scholarship.type.toLowerCase().includes(type.toLowerCase()) ||
                                       type.toLowerCase().includes(scholarship.type.toLowerCase());
                        }
                        
                        if (typeMatch) {
                            score += 20;
                            matchedCriteria.push('Type');
                        } else {
                            matchesAllCriteria = false;
                        }
                    }

                    // Only return scholarships that match ALL filled criteria
                    if (matchesAllCriteria) {
                        // Add properties to scholarship object
                        scholarship.compatibilityScore = score;
                        scholarship.matchedCriteria = matchedCriteria;
                        scholarship.requiredCriteriaCount = filledCriteria.length;
                        scholarship.matchedCriteriaCount = matchedCriteria.length;
                        
                        return true;
                    }
                    
                    return false;
                });

                // Sort by compatibility score and take top 6
                const topRecommendations = matchedScholarships
                    .sort((a, b) => b.compatibilityScore - a.compatibilityScore)
                    .slice(0, 6);

                console.log('All scholarships:', scholarships.length);
                console.log('Required criteria count:', filledCriteria.length);
                console.log('Scholarships matching ALL criteria:', matchedScholarships.length);
                console.log('Top 6 scholarship recommendations:', topRecommendations);
                console.log('Sample scholarship data:', scholarships[0]); // Log first scholarship structure
                
                // Log some examples of filtered scholarships
                if (matchedScholarships.length > 0) {
                    console.log('Example of matched scholarship:', {
                        name: matchedScholarships[0].name,
                        country: matchedScholarships[0].country,
                        type: matchedScholarships[0].type,
                        universities: matchedScholarships[0].universities,
                        matchedCriteria: matchedScholarships[0].matchedCriteria,
                        compatibilityScore: matchedScholarships[0].compatibilityScore
                    });
                }

                setRecommendedScholarships(topRecommendations);
            } catch (error) {
                console.error('Error fetching scholarship recommendations:', error);
                setRecommendedScholarships([]);
            } finally {
                setLoadingRecommendations(false);
            }
        };

        if (userData) {
            fetchScholarshipRecommendations();
        }
    }, [userData]);

    // Fetch bookmark data
    useEffect(() => {
        const fetchBookmarkData = async () => {
            if (!currentUser) return;
            
            try {
                console.log('🔖 Fetching bookmark data for user:', currentUser.uid);
                
                const bookmarks = await getAllBookmarks();
                console.log('🔖 Retrieved bookmarks:', bookmarks);
                
                setBookmarkedUniversities(bookmarks.universities || []);
                setBookmarkedMajors(bookmarks.majors || []);
                setBookmarkedScholarships(bookmarks.scholarships || []);
                
                console.log('� Universities bookmarks:', bookmarks.universities || []);
                console.log('🎓 Scholarships bookmarks:', bookmarks.scholarships || []);
                
            } catch (error) {
                console.error('❌ Error fetching bookmark data:', error);
                setBookmarkedUniversities([]);
                setBookmarkedMajors([]);
                setBookmarkedScholarships([]);
            }
        };

        if (currentUser && !authLoading) {
            fetchBookmarkData();
        }
    }, [currentUser, authLoading, getAllBookmarks]);

    // Refresh bookmarks when tab becomes active
    useEffect(() => {
        if (activeTab === 'bookmarks' && currentUser) {
            const refreshBookmarks = async () => {
                try {
                    console.log('🔄 Refreshing bookmarks for active tab');
                    const bookmarks = await getAllBookmarks();
                    setBookmarkedUniversities(bookmarks.universities || []);
                    setBookmarkedMajors(bookmarks.majors || []);
                    setBookmarkedScholarships(bookmarks.scholarships || []);
                } catch (error) {
                    console.error('❌ Error refreshing bookmarks:', error);
                }
            };
            
            refreshBookmarks();
        }
    }, [activeTab, currentUser, getAllBookmarks]);

    // Update stats when bookmark data changes
    useEffect(() => {
        setStats(prevStats => ({
            ...prevStats,
            totalBookmarks: bookmarkedUniversities.length + bookmarkedMajors.length + bookmarkedScholarships.length,
            totalUniversityBookmarks: bookmarkedUniversities.length,
            totalMajorBookmarks: bookmarkedMajors.length,
            totalScholarshipBookmarks: bookmarkedScholarships.length
        }));
    }, [bookmarkedUniversities, bookmarkedMajors, bookmarkedScholarships]);

    // Helper function to create safe edit data structure
    const createSafeEditData = () => ({
        name: userData?.name || '',
        email: userData?.email || '',
        phone: userData?.phone || '',
        dateOfBirth: userData?.dateOfBirth || '',
        // Use both flat and nested structure for compatibility
        country: userData?.country || userData?.address?.country || '',
        province: userData?.province || userData?.address?.province || '',
        city: userData?.city || userData?.address?.city || '',
        district: userData?.district || userData?.address?.district || '',
        major: userData?.major || '',
        address: {
            street: userData?.address?.street || '',
            city: userData?.city || userData?.address?.city || '',
            state: userData?.address?.state || '',
            country: userData?.country || userData?.address?.country || '',
            province: userData?.province || userData?.address?.province || '',
            district: userData?.district || userData?.address?.district || ''
        },
        collegeGoals: {
            targetCountry: userData?.collegeGoals?.targetCountry || '',
            desiredMajor: userData?.collegeGoals?.desiredMajor || '',
            desiredRegion: userData?.collegeGoals?.desiredRegion || ''
        },
        scholarshipGoals: {
            country: userData?.scholarshipGoals?.country || '',
            major: userData?.scholarshipGoals?.major || '',
            type: userData?.scholarshipGoals?.type || ''
        },
        grade: gradeData || {}
    });

    const handleEdit = () => {
        setEditMode(true);
        setEditData(createSafeEditData());
    };

    const handleCancel = () => {
        setEditMode(false);
        setEditData(createSafeEditData());
        setSuccessMessage('');
    };

    const handleGradeChange = (requirementType, subType, value) => {
        setEditData(prev => ({
            ...prev,
            grade: {
                ...prev.grade,
                [requirementType]: {
                    ...prev.grade?.[requirementType],
                    [subType]: value
                }
            }
        }));
    };

    const handleSave = async () => {
        try {
            console.log('=== SAVING USER DATA ===');
            console.log('editData before save:', editData);
            
            // Prepare the data to save, ensuring proper structure compatible with DashboardUser.jsx
            const updatedData = {
                name: editData.name || '',
                phone: editData.phone || '',
                dateOfBirth: editData.dateOfBirth || '',
                role: editData.role || 'student',
                status: editData.status || 'active',
                // Ensure address object exists and has proper structure
                address: {
                    country: editData.address?.country || editData.country || '',
                    province: editData.address?.province || editData.province || '',
                    city: editData.address?.city || editData.city || '',
                    district: editData.address?.district || editData.district || ''
                },
                // Also set flat structure for backwards compatibility
                country: editData.address?.country || editData.country || '',
                province: editData.address?.province || editData.province || '',
                city: editData.address?.city || editData.city || '',
                district: editData.address?.district || editData.district || '',
                // Store collegeGoals as array of objects to match DashboardUser.jsx structure
                collegeGoals: [{
                    targetCountry: editData.collegeGoals?.targetCountry || '',
                    desiredMajor: editData.collegeGoals?.desiredMajor || '',
                    desiredRegion: editData.collegeGoals?.desiredRegion || ''
                }],
                // Store scholarshipGoals as array of objects to match DashboardUser.jsx structure
                scholarshipGoals: [{
                    country: editData.scholarshipGoals?.country || '',
                    major: editData.scholarshipGoals?.major || '',
                    type: editData.scholarshipGoals?.type || ''
                }],
                // Save grade data
                grade: editData.grade || {},
                updatedAt: new Date()
            };
            
            console.log('Saving data to Firestore:', updatedData);
            
            // Save to main users document (compatible with DashboardUser.jsx)
            await updateDoc(doc(db, 'users', currentUser.uid), updatedData);
            
            // Update gradeData state with the saved grade data
            setGradeData(editData.grade || {});
            
            // Update local state with merged data, extracting objects for display
            const mergedData = { 
                ...userData, 
                ...updatedData,
                // Extract objects from arrays for display purposes
                collegeGoals: updatedData.collegeGoals[0],
                scholarshipGoals: updatedData.scholarshipGoals[0]
            };
            
            console.log('Merged data for state update:', mergedData);
            
            setUserData(mergedData);
            setEditData(mergedData);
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
        return applications || [];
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
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {Array.from({ length: 4 }).map((_, index) => (
                            <div key={index} className="bg-white rounded-xl p-6 animate-pulse">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-8 h-8 bg-gray-200 rounded"></div>
                                    <div className="h-6 bg-gray-200 rounded w-1/3"></div>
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
                            {/* Recommendations card */}
                            <div className="bg-white rounded-xl p-6 animate-pulse">
                                <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {Array.from({ length: 4 }).map((_, index) => (
                                        <div key={index} className="border border-gray-200 rounded-lg p-4">
                                            <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                                            <div className="h-4 bg-gray-200 rounded w-1/2 mb-3"></div>
                                            <div className="flex gap-2 mb-3">
                                                <div className="h-6 bg-gray-200 rounded-full w-16"></div>
                                                <div className="h-6 bg-gray-200 rounded-full w-20"></div>
                                            </div>
                                            <div className="h-3 bg-gray-200 rounded w-full"></div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            
                            {/* Bookmarks card */}
                            <div className="bg-white rounded-xl p-6 animate-pulse">
                                <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
                                <div className="space-y-4">
                                    {Array.from({ length: 3 }).map((_, index) => (
                                        <div key={index} className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg">
                                            <div className="w-16 h-16 bg-gray-200 rounded"></div>
                                            <div className="flex-1">
                                                <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                                                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                                                <div className="h-3 bg-gray-200 rounded w-full"></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Right column */}
                        <div className="space-y-6">
                            {/* Recent activity card */}
                            <div className="bg-white rounded-xl p-6 animate-pulse">
                                <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
                                <div className="space-y-4">
                                    {Array.from({ length: 5 }).map((_, index) => (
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

    const renderProfileTab = () => (
        <div className="space-y-6">
            {/* Profile Completion Card */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-xl font-bold mb-2">Profile Completion</h3>
                        <p className="text-white">Complete your profile to get better recommendations</p>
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

            {/* Behavior-Based Recommendations */}
            
            {/* Activity Debug Panel - Development Only */}
            {/* Debug panels - Hidden for production use */}
            {/* <ActivityDebugPanel /> */}
            {/* <BehaviorAnalysisDebug /> */}
            {/* <ScholarshipRecommendationDebug /> */}
            
            {/* Behavior-based Recommendations */}
            <BehaviorBasedRecommendations />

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
                <div className="bg-white rounded-xl p-6 border border-gray2nd">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Total Applications</p>
                            <p className="text-3xl font-bold text-secondary">{stats.totalApplications}</p>
                        </div>
                        <FaFileAlt className="w-8 h-8 text-secondary" />
                    </div>
                </div>
                <div className="bg-white rounded-xl p-6 border border-gray2nd">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Bookmarked Universities</p>
                            <p className="text-3xl font-bold text-seconday">{stats.totalUniversityBookmarks}</p>
                        </div>
                        <FaUniversity className="w-8 h-8 text-seconday" />
                    </div>
                </div>
                <div className="bg-white rounded-xl p-6 border border-gray2nd">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Bookmarked Scholarships</p>
                            <p className="text-3xl font-bold text-secondary">{stats.totalScholarshipBookmarks}</p>
                        </div>
                        <FaGraduationCap className="w-8 h-8 text-secondary" />
                    </div>
                </div>
            </div>

            {/* Basic Information Section */}
            <div className="bg-white rounded-xl -lg border border-gray2nd">
                <div className="p-6 border-b border-gray2nd">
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
                                        className="flex items-center cursor-pointer gap-2 px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
                                    >
                                        <FaSave />
                                        Save
                                    </button>
                                    <button
                                        onClick={handleCancel}
                                        className="flex items-center cursor-pointer gap-2 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
                                    >
                                        <FaTimes />
                                        Cancel
                                    </button>
                                </>
                            ) : (
                                <button
                                    onClick={handleEdit}
                                    className="flex items-center cursor-pointer gap-2 px-4 py-2 bg-blue-100 text-secondary rounded-lg font-medium hover:bg-blue-200 transition-colors"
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
                            <div className="w-full p-6 grid grid-cols-1 md:grid-cols-5 gap-6">
                                {/* Name */}
                                <div className="flex items-center gap-3">
                                    <FaUser className="text-secondary w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Full Name</label>
                                        {editMode ? (
                                            <input
                                                type="text"
                                                value={editData.name || ''}
                                                onChange={(e) => handleInputChange('name', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray2nd rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.name || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Email */}
                                <div className="flex items-center gap-3">
                                    <FaEnvelope className="text-secondary w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Email</label>
                                        <p className="font-medium text-gray-800">{currentUser?.email}</p>
                                        <p className="text-xs text-gray-400">Email cannot be changed</p>
                                    </div>
                                </div>

                                {/* Phone */}
                                <div className="flex items-center gap-3">
                                    <FaPhone className="text-secondary w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Phone Number</label>
                                        {editMode ? (
                                            <input
                                                type="tel"
                                                value={editData.phone || ''}
                                                onChange={(e) => handleInputChange('phone', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray2nd rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.phone || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Date of Birth */}
                                <div className="flex items-center gap-3">
                                    <FaBirthdayCake className="text-secondary w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Date of Birth</label>
                                        {editMode ? (
                                            <input
                                                type="date"
                                                value={editData.dateOfBirth || ''}
                                                onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray2nd rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.dateOfBirth || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Country */}
                                <div className="flex items-center gap-3">
                                    <FaFlag className="text-secondary w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Country</label>
                                        {editMode ? (
                                            <select
                                                value={editData.address?.country || editData.country || ''}
                                                onChange={(e) => {
                                                    const value = e.target.value;
                                                    setEditData(prev => ({
                                                        ...prev,
                                                        country: value,
                                                        address: {
                                                            ...prev.address,
                                                            country: value
                                                        }
                                                    }));
                                                }}
                                                className="w-full mt-1 px-3 py-2 border border-gray2nd rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">Select Country</option>
                                                {dropdownOptions.countries.map((country, index) => (
                                                    <option key={`basic-country-${country}-${index}`} value={country}>{country}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.country || userData?.address?.country || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Province */}
                                <div className="flex items-center gap-3">
                                    <FaMapMarkerAlt className="text-secondary w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Province/State</label>
                                        {editMode ? (
                                            <input
                                                type="text"
                                                value={editData.address?.province || editData.province || ''}
                                                onChange={(e) => {
                                                    const value = e.target.value;
                                                    setEditData(prev => ({
                                                        ...prev,
                                                        province: value,
                                                        address: {
                                                            ...prev.address,
                                                            province: value
                                                        }
                                                    }));
                                                }}
                                                className="w-full mt-1 px-3 py-2 border border-gray2nd rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.province || userData?.address?.province || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* City */}
                                <div className="flex items-center gap-3">
                                    <FaCity className="text-secondary w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">City</label>
                                        {editMode ? (
                                            <input
                                                type="text"
                                                value={editData.address?.city || editData.city || ''}
                                                onChange={(e) => {
                                                    const value = e.target.value;
                                                    setEditData(prev => ({
                                                        ...prev,
                                                        city: value,
                                                        address: {
                                                            ...prev.address,
                                                            city: value
                                                        }
                                                    }));
                                                }}
                                                className="w-full mt-1 px-3 py-2 border border-gray2nd rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.city || userData?.address?.city || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* District */}
                                <div className="flex items-center gap-3">
                                    <FaMapMarkerAlt className="text-secondary w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">District</label>
                                        {editMode ? (
                                            <input
                                                type="text"
                                                value={editData.address?.district || editData.district || ''}
                                                onChange={(e) => {
                                                    const value = e.target.value;
                                                    setEditData(prev => ({
                                                        ...prev,
                                                        district: value,
                                                        address: {
                                                            ...prev.address,
                                                            district: value
                                                        }
                                                    }));
                                                }}
                                                className="w-full mt-1 px-3 py-2 border border-gray2nd rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.district || userData?.address?.district || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Role */}
                                <div className="flex items-center gap-3">
                                    <FaUserTag className="text-secondary w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500 pr-2">Role</label>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                            userData?.role === 'student'
                                                ? 'bg-blue-100 text-secondary'
                                                : 'bg-purple-100 text-secondary'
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
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Grades Section */}
            <div className="bg-white rounded-xl border border-gray2nd">
                <div className="p-6 border-b border-gray2nd">
                    <button
                        onClick={() => setExpandedSections(prev => ({...prev, grades: !prev.grades}))}
                        className="w-full flex items-center justify-between text-left"
                    >
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-lg flex items-center justify-center">
                                <svg className="w-8 h-8 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                                </svg>
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">Grades</h2>
                            </div>
                        </div>
                        <svg 
                            className={`w-5 h-5 text-gray-400 transform transition-transform duration-200 ${
                                expandedSections.grades ? 'rotate-180' : ''
                            }`}
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>
                </div>
                
                <AnimatePresence>
                    {expandedSections.grades && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                        >
                            <div className="p-6">
                                {editMode ? (
                                    /* Edit Mode - Grade Requirements Form */
                                    <div className="space-y-6">
                                        <div className="mb-4">
                                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Edit Grade Information</h3>
                                            <p className="text-sm text-gray-600">Update your academic performance records</p>
                                        </div>
                                        
                                        {requirements.length > 0 ? (
                                            <div className="space-y-6">
                                                {requirements.map((requirement, reqIndex) => (
                                                    <div key={reqIndex} className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                                                        <h4 className="text-lg font-medium text-gray-800 mb-4">
                                                            {typeof requirement === 'object' ? requirement.name : requirement}
                                                        </h4>
                                                        
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                            {/* Main requirement input */}
                                                            <div>
                                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                    {typeof requirement === 'object' ? requirement.name : requirement}
                                                                </label>
                                                                <input
                                                                    type="text"
                                                                    value={editData.grade?.[typeof requirement === 'object' ? requirement.name : requirement]?.value || ''}
                                                                    onChange={(e) => handleGradeChange(
                                                                        typeof requirement === 'object' ? requirement.name : requirement, 
                                                                        'value', 
                                                                        e.target.value
                                                                    )}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                                    placeholder={`Enter your ${(typeof requirement === 'object' ? requirement.name : requirement).toLowerCase()}`}
                                                                />
                                                            </div>
                                                            
                                                            {/* Sub-items inputs */}
                                                            {requirement.subItems && requirement.subItems.map((subItem, subIndex) => (
                                                                <div key={subIndex}>
                                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                        {typeof subItem === 'object' ? subItem.name : subItem}
                                                                    </label>
                                                                    <input
                                                                        type="text"
                                                                        value={editData.grade?.[typeof requirement === 'object' ? requirement.name : requirement]?.[typeof subItem === 'object' ? subItem.name : subItem] || ''}
                                                                        onChange={(e) => handleGradeChange(
                                                                            typeof requirement === 'object' ? requirement.name : requirement, 
                                                                            typeof subItem === 'object' ? subItem.name : subItem, 
                                                                            e.target.value
                                                                        )}
                                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                                        placeholder={`Enter ${(typeof subItem === 'object' ? subItem.name : subItem).toLowerCase()}`}
                                                                    />
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center py-8 text-gray-500">
                                                <p>No grade requirements available. Please check metadata/requirements in Firestore.</p>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    /* View Mode - Display Grade Data */
                                    gradeData ? (
                                        <div className="space-y-4">
                                            {/* GPA Display */}
                                            {gradeData.GPA?.value && (
                                                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center space-x-3">
                                                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                                                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                </svg>
                                                            </div>
                                                            <div>
                                                                <h3 className="text-lg font-semibold text-gray-900">Overall GPA</h3>
                                                                <p className="text-sm text-gray-600">Your cumulative grade point average</p>
                                                            </div>
                                                        </div>
                                                        <div className="text-3xl font-bold text-blue-600">
                                                            {gradeData.GPA.value}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                            
                                            {/* Other Grade Information */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                {Object.entries(gradeData).map(([key, value]) => {
                                                    // Skip GPA field as it's displayed separately
                                                    if (key === 'GPA' || !value || typeof value !== 'object') return null;
                                                    
                                                    return (
                                                        <div key={`grade-info-${key}`} className="bg-gray-50 py-2 px-4 rounded-lg border">
                                                            <h4 className="font-medium text-gray-900 mb-3">
                                                                {key}
                                                            </h4>
                                                            <div className="space-y-2">
                                                                {Object.entries(value).map(([subKey, subValue]) => (
                                                                    <div key={`${key}-${subKey}`} className="flex justify-between">
                                                                        <span className="text-sm text-gray-600 capitalize">{subKey}:</span>
                                                                        <span className="text-xl font-bold text-secondary">{String(subValue)}</span>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center py-8">
                                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 7h.01M9 12h.01M15 12h.01M9 16h.01M15 16h.01" />
                                                </svg>
                                            </div>
                                            <h3 className="text-lg font-medium text-gray-900 mb-2">No Grades Available</h3>
                                            <p className="text-gray-600">Your academic grades will appear here once added to your profile.</p>
                                        </div>
                                    )
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* College Goals Section */}
            <div className="bg-white rounded-xl border border-gray2nd">
                <div className="p-6 border-b border-gray2nd">
                    <button
                        onClick={() => toggleSection('collegeGoals')}
                        className="flex items-center gap-3"
                    >
                        <FaBullseye className="text-secondary w-6 h-6" />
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
                            <div className="w-full p-6 grid grid-cols-1 md:grid-cols-5 gap-6">
                                {/* Target Country */}
                                <div className="flex items-center gap-3">
                                    <FaGlobe className="text-secondary w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Target Country</label>
                                        {editMode ? (
                                            <select
                                                value={editData.collegeGoals?.targetCountry || ''}
                                                onChange={(e) => handleInputChange('collegeGoals.targetCountry', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray2nd rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">Select Country</option>
                                                {dropdownOptions.countries.map((country, index) => (
                                                    <option key={`target-country-${country}-${index}`} value={country}>{country}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.collegeGoals?.targetCountry || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Desired Major */}
                                <div className="flex items-center gap-3">
                                    <FaGraduationCap className="text-secondary w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Desired Major</label>
                                        {editMode ? (
                                            <select
                                                value={editData.collegeGoals?.desiredMajor || ''}
                                                onChange={(e) => handleInputChange('collegeGoals.desiredMajor', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray2nd rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">Select Major</option>
                                                {dropdownOptions.majors.map((major, index) => (
                                                    <option key={`desired-major-${major}-${index}`} value={major}>{major}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.collegeGoals?.desiredMajor || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Desired Region */}
                                <div className="flex items-center gap-3">
                                    <FaMapMarkerAlt className="text-secondary w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Desired Region</label>
                                        {editMode ? (
                                            <select
                                                value={editData.collegeGoals?.desiredRegion || ''}
                                                onChange={(e) => handleInputChange('collegeGoals.desiredRegion', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray2nd rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">Select Region</option>
                                                <option value="Asia">Asia</option>
                                                <option value="Africa">Africa</option>
                                                <option value="North America">North America</option>
                                                <option value="South America">South America</option>
                                                <option value="Europe">Europe</option>
                                                <option value="Oceania">Oceania</option>
                                            </select>
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.collegeGoals?.desiredRegion || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Scholarship Goals Section */}
            <div className="bg-white rounded-xl -lg border border-gray2nd">
                <div className="p-6 border-b border-gray2nd">
                    <button
                        onClick={() => toggleSection('scholarshipGoals')}
                        className="flex items-center gap-3"
                    >
                        <FaScholarship className="text-secondary w-6 h-6" />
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
                            <div className="w-full p-6 grid grid-cols-1 md:grid-cols-5 gap-6">
                                {/* Country for Scholarship */}
                                <div className="flex items-center gap-3">
                                    <FaGlobe className="text-secondary w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Country</label>
                                        {editMode ? (
                                            <select
                                                value={editData.scholarshipGoals?.country || ''}
                                                onChange={(e) => handleInputChange('scholarshipGoals.country', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray2nd rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            >
                                                <option value="">Select Country</option>
                                                {scholarshipOptions.countries.map((country, index) => (
                                                    <option key={`scholarship-country-${country}-${index}`} value={country}>{country}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.scholarshipGoals?.country || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Major for Scholarship */}
                                <div className="flex items-center gap-3">
                                    <FaGraduationCap className="text-secondary w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Major</label>
                                        {editMode ? (
                                            <select
                                                value={editData.scholarshipGoals?.major || ''}
                                                onChange={(e) => handleInputChange('scholarshipGoals.major', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray2nd rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            >
                                                <option value="">Select Major</option>
                                                {scholarshipOptions.majors.map((major, index) => (
                                                    <option key={`scholarship-major-${major}-${index}`} value={major}>{major}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData?.scholarshipGoals?.major || 'Not specified'}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Type for Scholarship */}
                                <div className="flex items-center gap-3">
                                    <FaTag className="text-secondary w-5 h-5" />
                                    <div className="flex-1">
                                        <label className="text-sm text-gray-500">Type</label>
                                        {editMode ? (
                                            <select
                                                value={editData.scholarshipGoals?.type || ''}
                                                onChange={(e) => handleInputChange('scholarshipGoals.type', e.target.value)}
                                                className="w-full mt-1 px-3 py-2 border border-gray2nd rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            >
                                                <option value="">Select Type</option>
                                                {scholarshipOptions.types.map((type, index) => (
                                                    <option key={`scholarship-type-${type}-${index}`} value={type}>{type}</option>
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
                <div className="bg-white rounded-xl border border-gray2nd">
                    <div className="p-6 border-b border-gray2nd">
                        <div className="flex items-center gap-3">
                            <FaFileAlt className="text-secondary w-6 h-6" />
                            <h3 className="text-xl font-bold text-gray-800">My Applications ({applications.length})</h3>
                        </div>
                        <p className="text-gray-600 mt-1">Track your university application status</p>
                    </div>
                    <div className="p-6">
                        {applications.length > 0 ? (
                            <div className="space-y-4">
                                {applications.map((app, index) => (
                                    <div key={index} className="border border-gray2nd rounded-lg p-6 hover:shadow-md transition-shadow">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-start gap-4 flex-1">
                                                <div className="relative">
                                                    {app.universityImage ? (
                                                        <>
                                                            <img 
                                                                src={app.universityImage} 
                                                                alt={app.universityName}
                                                                className="w-16 h-16 rounded-lg object-cover border border-gray2nd"
                                                                onError={(e) => {
                                                                    e.target.style.display = 'none';
                                                                    e.target.nextElementSibling.style.display = 'flex';
                                                                }}
                                                            />
                                                            <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center" style={{display: 'none'}}>
                                                                <FaUniversity className="text-secondary w-6 h-6" />
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                                                            <FaUniversity className="text-secondary w-6 h-6" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex-1">
                                                    <h4 className="font-bold text-lg text-gray-800 mb-1">
                                                        {app.universityName || `University ${app.universityId}`}
                                                    </h4>
                                                    {app.universityCountry && (
                                                        <p className="text-sm text-gray-600 mb-2 flex items-center gap-1">
                                                            <FaFlag className="w-3 h-3" />
                                                            {app.universityCountry}
                                                        </p>
                                                    )}
                                                    <div className="space-y-1">
                                                        <p className="text-sm text-gray-600 flex items-center gap-2">
                                                            <FaCalendar className="w-4 h-4" />
                                                            Applied on: {formatDate(app.appliedAt)}
                                                        </p>
                                                        <p className="text-xs text-gray-500">
                                                            Application ID: {app.universityId}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-col justify-between items-center h-auto gap-2">
                                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                                    app.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                    app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                    app.status === 'applied' ? 'bg-blue-100 text-secondary' :
                                                    'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                    {app.status === 'applied' ? 'Applied' : (app.status || 'Pending')}
                                                </span>

                                                <button
                                                    onClick={() => navigate(`/university/${app.universityId}`)}
                                                    className="text-secondary hover:text-secondary cursor-pointer text-sm font-medium flex items-center gap-1"
                                                >
                                                    View Details
                                                    <FaExternalLinkAlt className="w-3 h-3" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <div className="p-4 bg-gray-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-4">
                                    <FaFileAlt className="w-12 h-12 text-gray-400" />
                                </div>
                                <h4 className="text-lg font-medium text-gray-800 mb-2">No Applications Yet</h4>
                                <p className="text-gray-500 mb-4">Start exploring universities and apply to your favorites!</p>
                                <button 
                                    onClick={() => navigate('/explore-colleges')}
                                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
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
        return (
            <div className="space-y-6">
                {/* Bookmarked Universities */}
                <div className="bg-white rounded-xl border border-gray2nd">
                    <div className="p-6 border-b border-gray2nd">
                        <div className="flex items-center gap-3">
                            <FaUniversity className="text-secondary w-6 h-6" />
                            <h3 className="text-xl font-bold text-gray-800">Bookmarked Universities ({bookmarkedUniversities.length})</h3>
                        </div>
                    </div>
                    <div className="p-6">
                        {bookmarkedUniversities.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {bookmarkedUniversities.map((university, index) => (
                                    <div key={index} className="border border-gray2nd rounded-lg p-4 hover:shadow-md transition-shadow">
                                        <div className="flex items-center gap-3 mb-3">
                                            <FaUniversity className="text-secondary w-5 h-5" />
                                            <div className="flex-1">
                                                <h4 className="font-semibold text-gray-800">{university.name}</h4>
                                                <p className="text-sm text-gray-600">{university.country}</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => window.open(`/university/${university.id}`,'_blank')}
                                            className="w-full px-4 py-2 bg-blue-100 text-secondary cursor-pointer rounded-lg hover:bg-blue-200 transition-colors text-sm font-medium"
                                        >
                                            View Details
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <FaUniversity className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500 mb-2">No universities bookmarked yet</p>
                                <p className="text-gray-400 text-sm mb-4">Bookmark universities you're interested in to save them here</p>
                                <button 
                                    onClick={() => navigate('/explore-colleges')}
                                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    Explore Universities
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Bookmarked Majors */}
                <div className="bg-white rounded-xl border border-gray2nd">
                    <div className="p-6 border-b border-gray2nd">
                        <div className="flex items-center gap-3">
                            <FaGraduationCap className="text-secondary w-6 h-6" />
                            <h3 className="text-xl font-bold text-gray-800">Bookmarked Majors ({bookmarkedMajors.length})</h3>
                        </div>
                    </div>
                    <div className="p-6">
                        {bookmarkedMajors.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {bookmarkedMajors.map((major, index) => (
                                    <div key={index} className="border border-gray2nd rounded-lg p-4 hover:shadow-md transition-shadow">
                                        <div className="flex items-center gap-3 mb-3">
                                            <FaGraduationCap className="text-secondary w-5 h-5" />
                                            <div className="flex-1">
                                                <h4 className="font-semibold text-gray-800">{major.majorName}</h4>
                                                <p className="text-sm text-gray-600">{major.universityName}</p>
                                                <p className="text-xs text-gray-500">{major.country}</p>
                                                {major.majorCategory && (
                                                    <span className="inline-block mt-1 px-2 py-1 bg-purple-100 text-secondary text-xs rounded-full">
                                                        {major.majorCategory}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => window.open(`/major/${major.universityId}/${encodeURIComponent(major.majorName)}`, '_blank')}
                                            className="w-full px-4 py-2 bg-purple-100 text-secondary cursor-pointer rounded-lg hover:bg-purple-200 transition-colors text-sm font-medium"
                                        >
                                            View Details
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <FaGraduationCap className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500 mb-2">No majors bookmarked yet</p>
                                <p className="text-gray-400 text-sm mb-4">Bookmark majors you're interested in to save them here</p>
                                <button 
                                    onClick={() => navigate('/explore-majors')}
                                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                                >
                                    Explore Majors
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Bookmarked Scholarships */}
                <div className="bg-white rounded-xl border border-gray2nd">
                    <div className="p-6 border-b border-gray2nd">
                        <div className="flex items-center gap-3">
                            <FaScholarship className="text-secondary w-6 h-6" />
                            <h3 className="text-xl font-bold text-gray-800">Bookmarked Scholarships ({bookmarkedScholarships.length})</h3>
                        </div>
                    </div>
                    <div className="p-6">
                        {bookmarkedScholarships.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {bookmarkedScholarships.map((scholarship, index) => (
                                    <div key={index} className="border border-gray2nd rounded-lg p-4 hover:shadow-md transition-shadow">
                                        <div className="flex items-center gap-3 mb-3">
                                            <FaScholarship className="text-secondary w-5 h-5" />
                                            <div className="flex-1">
                                                <h4 className="font-semibold text-gray-800">{scholarship.name}</h4>
                                                <p className="text-sm text-gray-600">{scholarship.country}</p>
                                                <span className="inline-block mt-1 px-2 py-1 bg-purple-100 text-secondary text-xs rounded-full">
                                                    {scholarship.type}
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => navigate(`/scholarship/${scholarship.id}`)}
                                            className="w-full px-4 py-2 bg-purple-100 text-secondary cursor-pointer rounded-lg hover:bg-purple-200 transition-colors text-sm font-medium"
                                        >
                                            View Details
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <FaScholarship className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500 mb-2">No scholarships bookmarked yet</p>
                                <p className="text-gray-400 text-sm mb-4">Bookmark scholarships you're interested in to save them here</p>
                                <button 
                                    onClick={() => navigate('/explore-scholarships')}
                                    className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                                >
                                    Explore Scholarships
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
                <div className="bg-white rounded-xl border border-gray2nd">
                    <div className="p-6 border-b border-gray2nd">
                        <div className="flex items-center gap-3">
                            <FaUniversity className="text-secondary w-6 h-6" />
                            <h3 className="text-xl font-bold text-gray-800">Recommended Universities for You</h3>
                        </div>
                        <p className="text-gray-600 mt-1">
                            Based on your college goals and academic performance - showing universities that match your specified criteria
                        </p>
                        {(userData?.collegeGoals || gradeData) && (
                            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                <div className="flex flex-wrap gap-2 text-sm">
                                    <span className="font-medium text-secondary">Active Filters:</span>
                                    {userData?.collegeGoals?.targetCountry && (
                                        <span className="bg-blue-100 text-secondary px-2 py-1 rounded-full text-xs">
                                            📍 {userData.collegeGoals.targetCountry}
                                        </span>
                                    )}
                                    {userData?.collegeGoals?.desiredMajor && (
                                        <span className="bg-blue-100 text-secondary px-2 py-1 rounded-full text-xs">
                                            🎓 {userData.collegeGoals.desiredMajor}
                                        </span>
                                    )}
                                    {gradeData && Object.keys(gradeData).length > 1 && (
                                        <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs">
                                            📝 Academic Records Available
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="p-6">
                        {loadingRecommendations ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {Array.from({ length: 6 }).map((_, index) => (
                                    <div key={index} className="border border-gray2nd rounded-lg p-4 animate-pulse">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex-1">
                                                <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                                                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                            </div>
                                            <div className="flex flex-col items-end gap-1">
                                                <div className="h-6 bg-gray-200 rounded-full w-12"></div>
                                                <div className="h-6 bg-gray-200 rounded-full w-16"></div>
                                            </div>
                                        </div>
                                        <div className="space-y-2 mb-3">
                                            <div className="h-4 bg-gray-200 rounded w-full"></div>
                                            <div className="h-4 bg-gray-200 rounded w-4/5"></div>
                                        </div>
                                        <div className="flex gap-2 mb-3">
                                            <div className="h-6 bg-gray-200 rounded-full w-16"></div>
                                            <div className="h-6 bg-gray-200 rounded-full w-20"></div>
                                        </div>
                                        <div className="h-10 bg-gray-200 rounded"></div>
                                    </div>
                                ))}
                            </div>
                        ) : recommendedUniversities.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {recommendedUniversities.map((university, index) => (
                                    <div key={index} className="border border-gray2nd rounded-lg p-4 hover:shadow-md transition-shadow">
                                        <div className="flex items-start justify-between mb-3">
                                            <div>
                                                <h4 className="font-semibold text-gray-800">{university.name}</h4>
                                                <p className="text-sm text-gray-600">{university.country}</p>
                                            </div>
                                            <div className="flex flex-col items-end gap-1">
                                                <div className="flex items-center gap-1 bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs">
                                                    <FaStar className="w-3 h-3" />
                                                    #{university.ranking}
                                                </div>
                                                <div className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                                                    {university.compatibilityScore}% match
                                                </div>
                                                <div className="bg-emerald-100 text-emerald-800 px-2 py-1 rounded-full text-xs font-semibold">
                                                    ✓ ALL Criteria Met
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-sm text-gray-600 mb-3">
                                            <div className="flex items-center gap-1 mb-1">
                                                <FaDollarSign className="w-3 h-3" />
                                                {formatCurrency(university.tuitionFee)} / year
                                            </div>
                                            {university.matchedCriteria && university.matchedCriteria.length > 0 && (
                                                <div className="flex flex-wrap gap-1 mt-2">
                                                    {university.matchedCriteria.map((criteria, idx) => {
                                                        // Check if this is a major requirement match and show detailed requirements
                                                        if (criteria === 'Major Requirements Met' && university.metRequirements && university.metRequirements.length > 0) {
                                                            return (
                                                                <div key={`major-req-${idx}`} className="w-full">
                                                                    <div className="bg-green-50 border border-green-200 rounded-lg p-2 mb-1">
                                                                        <div className="text-xs font-medium text-green-800 mb-1">
                                                                            ✅ Major Requirements Met:
                                                                        </div>
                                                                        <div className="flex flex-wrap gap-1">
                                                                            {university.metRequirements.map((reqDetail, reqIdx) => {
                                                                                // Extract major name and test details for better display
                                                                                // Format: "Computer Science - SAT: 1520≥1500"
                                                                                const parts = reqDetail.split(' - ');
                                                                                let majorName = '';
                                                                                let testDetail = reqDetail;
                                                                                
                                                                                if (parts.length > 1) {
                                                                                    majorName = parts[0];
                                                                                    testDetail = parts[1];
                                                                                }
                                                                                
                                                                                const [testType, scoreDetail] = testDetail.split(': ');
                                                                                let testIcon = '📊'; // Default icon
                                                                                let bgColor = 'bg-green-100';
                                                                                let textColor = 'text-green-700';
                                                                                
                                                                                // Set different icons and colors for different test types
                                                                                if (testType.toLowerCase().includes('ielts') || testType.toLowerCase().includes('toefl')) {
                                                                                    testIcon = '🗣️'; // Speaking/Language icon
                                                                                    bgColor = 'bg-blue-100';
                                                                                    textColor = 'text-blue-700';
                                                                                } else if (testType.toLowerCase().includes('sat') || testType.toLowerCase().includes('act')) {
                                                                                    testIcon = '🎓'; // Academic icon
                                                                                    bgColor = 'bg-purple-100';
                                                                                    textColor = 'text-purple-700';
                                                                                } else if (testType.toLowerCase().includes('gre') || testType.toLowerCase().includes('gmat')) {
                                                                                    testIcon = '🔬'; // Graduate icon
                                                                                    bgColor = 'bg-indigo-100';
                                                                                    textColor = 'text-indigo-700';
                                                                                } else if (testType.toLowerCase().includes('gpa')) {
                                                                                    testIcon = '📈'; // GPA icon
                                                                                    bgColor = 'bg-emerald-100';
                                                                                    textColor = 'text-emerald-700';
                                                                                }
                                                                                
                                                                                return (
                                                                                    <span key={`req-${reqIdx}`} className={`${bgColor} ${textColor} px-2 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1`}>
                                                                                        <span>{testIcon}</span>
                                                                                        <span className="font-semibold">{testType}:</span>
                                                                                        <span>{scoreDetail}</span>
                                                                                        {majorName && (
                                                                                            <span className="text-xs opacity-75">({majorName})</span>
                                                                                        )}
                                                                                    </span>
                                                                                );
                                                                            })}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            );
                                                        }
                                                        // Regular criteria (Major, Country, Region)
                                                        else {
                                                            return (
                                                                <span key={idx} className="bg-blue-100 text-secondary px-2 py-1 rounded-full text-xs">
                                                                    ✓ {criteria}
                                                                </span>
                                                            );
                                                        }
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => navigate(`/university/${university.id}`)}
                                                className="flex-1 px-3 py-2 bg-blue-100 text-secondary cursor-pointer rounded-lg hover:bg-blue-200 transition-colors text-sm"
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
                                <p className="text-gray-500 mb-2">No universities match your criteria</p>
                                <p className="text-gray-400 text-sm mb-4">Try adjusting your college goals or add more academic information to see better recommendations</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Recommended Scholarships */}
                <div className="bg-white rounded-xl border border-gray2nd">
                    <div className="p-6 border-b border-gray2nd">
                        <div className="flex items-center gap-3">
                            <FaScholarship className="text-secondary w-6 h-6" />
                            <h3 className="text-xl font-bold text-gray-800">Recommended Scholarships for You</h3>
                        </div>
                        <p className="text-gray-600 mt-1">Based on your scholarship goals and academic profile</p>
                    </div>
                    <div className="p-6">
                        {recommendedScholarships.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {recommendedScholarships.map((scholarship, index) => (
                                    <div key={index} className="border border-gray2nd rounded-lg p-4 hover:shadow-md transition-shadow">
                                        <div className="flex items-start justify-between mb-3">
                                            <div>
                                                <h4 className="font-semibold text-gray-800">{scholarship.name}</h4>
                                                <p className="text-sm text-gray-600">{scholarship.country}</p>
                                            </div>
                                            <div className="bg-purple-100 text-secondary px-2 py-1 rounded-full text-xs">
                                                {scholarship.type}
                                            </div>
                                        </div>
                                        
                                        {/* Compatibility Score */}
                                        {scholarship.compatibilityScore && (
                                            <div className="mb-2">
                                                <div className="flex items-center gap-2">
                                                    <FaStar className="w-3 h-3 text-yellow-500" />
                                                    <span className="text-xs text-gray-600">
                                                        {scholarship.compatibilityScore}% match
                                                    </span>
                                                </div>
                                            </div>
                                        )}

                                        {/* Matched Criteria */}
                                        {scholarship.matchedCriteria && scholarship.matchedCriteria.length > 0 && (
                                            <div className="mb-3">
                                                <div className="flex flex-wrap gap-1">
                                                    {scholarship.matchedCriteria.map((criteria, idx) => (
                                                        <span key={idx} className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                                                            ✓ {criteria}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        <div className="text-sm text-gray-600 mb-3">
                                            {scholarship.description && (
                                                <p className="line-clamp-2 mb-2">{scholarship.description}</p>
                                            )}
                                            {scholarship.amount && (
                                                <p>Amount: {formatCurrency(scholarship.amount)}</p>
                                            )}
                                        </div>
                                        
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => navigate(`/scholarship/${scholarship.id}`)}
                                                className="flex-1 px-3 py-2 bg-purple-100 text-secondary cursor-pointer rounded-lg hover:bg-purple-200 transition-colors text-sm"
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
                                <p className="text-gray-500 mb-2">No scholarship recommendations found</p>
                                <p className="text-gray-400 text-sm">
                                    {!userData?.scholarshipGoals?.country && !userData?.scholarshipGoals?.major && !userData?.scholarshipGoals?.type 
                                        ? "Complete your scholarship goals to get personalized recommendations"
                                        : "No scholarships match ALL your criteria. Try adjusting your scholarship goals for more options."
                                    }
                                </p>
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
                <div className="bg-white rounded-xl border border-gray2nd">
                    <div className="p-6 border-b border-gray2nd">
                        <h3 className="text-xl font-bold text-gray-800">Recent Activities ({recentActivities.length})</h3>
                    </div>
                    <div className="p-6">
                        {recentActivities.length > 0 ? (
                            <div className="space-y-4">
                                {recentActivities.map((activity, index) => (
                                    <div key={index} className="border border-gray2nd rounded-lg p-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <FaHistory className="text-secondary w-5 h-5" />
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

    const renderParentRecommendationsTab = () => {
        if (loadingParentRecommendations) {
            return (
                <div className="flex justify-center items-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            );
        }

        const { universities, scholarships } = parentRecommendations;
        const hasRecommendations = universities.length > 0 || scholarships.length > 0;
        const hasConnectionRequests = parentConnectionRequests.length > 0;
        const hasConnectedParents = connectedParents.length > 0;

        if (!hasRecommendations && !hasConnectionRequests && !hasConnectedParents) {
            return (
                <div className="text-center py-12">
                    <FaGraduationCap className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-2">No parent connections or recommendations yet</p>
                    <p className="text-gray-400 text-sm">Your parents can connect with you and share universities and scholarships</p>
                </div>
            );
        }

        return (
            <div className="space-y-8">
                {/* Parent Connection Requests */}
                {hasConnectionRequests && (
                    <div className="bg-white rounded-xl border border-gray2nd">
                        <div className="p-6 border-b border-gray2nd">
                            <h3 className="text-xl font-bold text-gray-800">Parent Connection Requests ({parentConnectionRequests.length})</h3>
                            <p className="text-gray-600 mt-1">Parents who want to connect with you</p>
                        </div>
                        <div className="p-6">
                            <div className="space-y-4">
                                {parentConnectionRequests.map((request) => (
                                    <div key={request.id} className="border border-gray-200 rounded-lg p-4 bg-yellow-50">
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <FaUser className="text-purple-500 w-5 h-5" />
                                                    <h4 className="font-semibold text-gray-800">{request.parentName}</h4>
                                                </div>
                                                <p className="text-sm text-gray-600 mb-3">{request.message}</p>
                                                <p className="text-xs text-gray-500">
                                                    {request.createdAt ? formatDate(request.createdAt) : 'Recently'}
                                                </p>
                                            </div>
                                            <div className="flex gap-2 ml-4">
                                                <button
                                                    onClick={() => handleAcceptConnectionRequest(request)}
                                                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                                                >
                                                    Accept
                                                </button>
                                                <button
                                                    onClick={() => handleRejectConnectionRequest(request)}
                                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                                                >
                                                    Reject
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Connected Parents */}
                {hasConnectedParents && (
                    <div className="bg-white rounded-xl border border-gray2nd">
                        <div className="p-6 border-b border-gray2nd">
                            <h3 className="text-xl font-bold text-gray-800">Connected Parents ({connectedParents.length})</h3>
                            <p className="text-gray-600 mt-1">Parents who are connected with you</p>
                        </div>
                        <div className="p-6">
                            <div className="grid gap-4">
                                {connectedParents.map((parent) => (
                                    <div key={parent.connectionId || parent.parentId} className="border border-gray-200 rounded-lg p-4 bg-green-50">
                                        <div className="flex items-center gap-3">
                                            <FaUserCheck className="text-green-600 w-5 h-5" />
                                            <div className="flex-1">
                                                <h4 className="font-semibold text-gray-800">{parent.parentName}</h4>
                                                {parent.parentEmail && (
                                                    <p className="text-sm text-gray-600">{parent.parentEmail}</p>
                                                )}
                                                <p className="text-sm text-gray-600">
                                                    Status: <span className="text-green-600 font-medium capitalize">{parent.status}</span>
                                                </p>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    Connected on {parent.connectedAt ? formatDate(parent.connectedAt) : 'Recently'}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                    Connected
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Universities from Parents */}
                {universities.length > 0 && (
                    <div className="bg-white rounded-xl border border-gray2nd">
                        <div className="p-6 border-b border-gray2nd">
                            <h3 className="text-xl font-bold text-gray-800">Universities from Parents ({universities.length})</h3>
                            <p className="text-gray-600 mt-1">Universities shared by your connected parents</p>
                        </div>
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {universities.map((university) => (
                                    <div key={university.id} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                                        <div className="p-4">
                                            <div className="flex items-start justify-between mb-3">
                                                <h4 
                                                    className="font-bold text-gray-800 cursor-pointer hover:text-blue-600 transition-colors"
                                                    onClick={() => navigate(`/university/${university.id}`)}
                                                >
                                                    {university.name}
                                                </h4>
                                                <button
                                                    onClick={() => navigate(`/university/${university.id}`)}
                                                    className="text-blue-600 hover:text-blue-800"
                                                >
                                                    <FaExternalLinkAlt className="w-4 h-4" />
                                                </button>
                                            </div>
                                            <div className="flex items-center gap-2 text-gray-600 mb-2">
                                                <FaMapMarkerAlt className="w-4 h-4" />
                                                <span className="text-sm">{university.country}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-gray-600 mb-3">
                                                <FaUser className="w-4 h-4" />
                                                <span className="text-sm">Shared by {university.parentName}</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-gray-500">
                                                    {university.sharedAt ? formatDate(university.sharedAt) : 'Recently'}
                                                </span>
                                                <div className="flex gap-2">
                                                    <button 
                                                        onClick={() => navigate(`/university/${university.id}`)}
                                                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200"
                                                    >
                                                        View Details
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Scholarships from Parents */}
                {scholarships.length > 0 && (
                    <div className="bg-white rounded-xl border border-gray2nd">
                        <div className="p-6 border-b border-gray2nd">
                            <h3 className="text-xl font-bold text-gray-800">Scholarships from Parents ({scholarships.length})</h3>
                            <p className="text-gray-600 mt-1">Scholarships shared by your connected parents</p>
                        </div>
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {scholarships.map((scholarship) => (
                                    <div key={scholarship.id} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                                        <div className="p-4">
                                            <div className="flex items-start justify-between mb-3">
                                                <h4 
                                                    className="font-bold text-gray-800 cursor-pointer hover:text-blue-600 transition-colors"
                                                    onClick={() => navigate(`/scholarship/${scholarship.id}`)}
                                                >
                                                    {scholarship.name}
                                                </h4>
                                                <button
                                                    onClick={() => navigate(`/scholarship/${scholarship.id}`)}
                                                    className="text-blue-600 hover:text-blue-800"
                                                >
                                                    <FaExternalLinkAlt className="w-4 h-4" />
                                                </button>
                                            </div>
                                            {scholarship.amount && (
                                                <div className="flex items-center gap-2 text-green-600 mb-2">
                                                    <FaDollarSign className="w-4 h-4" />
                                                    <span className="text-sm font-medium">{scholarship.amount}</span>
                                                </div>
                                            )}
                                            <div className="flex items-center gap-2 text-gray-600 mb-3">
                                                <FaUser className="w-4 h-4" />
                                                <span className="text-sm">Shared by {scholarship.parentName}</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-gray-500">
                                                    {scholarship.sharedAt ? formatDate(scholarship.sharedAt) : 'Recently'}
                                                </span>
                                                <div className="flex gap-2">
                                                    <button 
                                                        onClick={() => navigate(`/scholarship/${scholarship.id}`)}
                                                        className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm hover:bg-green-200"
                                                    >
                                                        View Details
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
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
            case 'fromparents':
                return renderParentRecommendationsTab();
            case 'activity':
                return renderActivityTab();
            default:
                return renderProfileTab();
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            
            <div className="bg-white border-b border-gray2nd">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-black">Student Dashboard</h1>
                            <p className="text-gray-600 mt-1">Manage your profile and track your educational journey</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaUser className="w-8 h-8 text-secondary" />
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
                <div className="bg-white rounded-xl border border-gray2nd mb-8">
                    <div className="flex overflow-x-auto">
                        {tabs.map((tab) => {
                            const IconComponent = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-3 px-6 py-4 font-medium transition-colors whitespace-nowrap cursor-pointer ${
                                        activeTab === tab.id
                                            ? 'text-secondary border-b-2 border-blue-600 bg-blue-50'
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
