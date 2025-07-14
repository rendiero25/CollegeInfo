import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, setDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { 
    FaUser, 
    FaEnvelope, 
    FaMapMarkerAlt, 
    FaFlag, 
    FaCity, 
    FaGlobe, 
    FaUserTag, 
    FaToggleOn, 
    FaToggleOff, 
    FaFileAlt, 
    FaBookmark, 
    FaHistory, 
    FaEdit, 
    FaSave, 
    FaTimes,
    FaUniversity,
    FaGraduationCap,
    FaChevronDown,
    FaChevronUp,
    FaPhone,
    FaBirthdayCake,
    FaDollarSign,
    FaAward,
    FaStar,
    FaArrowRight
} from 'react-icons/fa';
import { FiStar, FiMapPin, FiDollarSign } from 'react-icons/fi';
import Banner from '../components/Banner';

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

    // Tabs configuration
    const tabs = [
        { id: 'profile', label: 'Profile', icon: FaUser },
        { id: 'applications', label: 'My Applications', icon: FaFileAlt },
        { id: 'bookmarks', label: 'Bookmarks', icon: FaBookmark },
        { id: 'activity', label: 'Activity Log', icon: FaHistory }
    ];

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                setLoading(true);
                const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
                
                if (userDoc.exists()) {
                    const data = userDoc.data();
                    
                    // Debug: Log data structure from Firestore
                    console.log('User data from Firestore:', data);
                    console.log('Basic Info fields:', {
                        uid: data.uid,
                        email: data.email,
                        displayName: data.displayName,
                        name: data.name,
                        phone: data.phone,
                        dateOfBirth: data.dateOfBirth,
                        photoURL: data.photoURL,
                        emailVerified: data.emailVerified,
                        role: data.role,
                        status: data.status
                    });
                    console.log('Address Info fields:', data.address);
                    
                    // Set user data directly from Firestore with correct field mapping
                    setUserData(data);
                    setEditData(data);
                    
                    // Calculate stats from actual data
                    const applicationCount = data.applicationStatus ? Object.keys(data.applicationStatus).length : 0;
                    const bookmarkCount = data.preferences ? data.preferences.length : 0;
                    
                    setStats({
                        totalApplications: applicationCount,
                        totalBookmarks: bookmarkCount,
                        totalActivities: 0 // Can be calculated from activity logs if available
                    });
                } else {
                    // Create a new user document if it doesn't exist
                    const newUserData = {
                        uid: currentUser.uid,
                        email: currentUser.email,
                        displayName: currentUser.displayName || '',
                        name: '',
                        phone: '',
                        dateOfBirth: '',
                        photoURL: '',
                        emailVerified: currentUser.emailVerified || false,
                        role: 'student',
                        status: 'active',
                        address: {
                            country: '',
                            province: '',
                            city: '',
                            district: ''
                        },
                        collegeGoals: {
                            desiredMajor: '',
                            desiredDegree: '',
                            targetCountry: '',
                            budgetRange: ''
                        },
                        scholarshipGoals: {
                            country: '',
                            major: '',
                            type: ''
                        },
                        applicationStatus: {},
                        preferences: [],
                        providerId: currentUser.providerId || 'email',
                        createdAt: new Date(),
                        updatedAt: new Date()
                    };
                    
                    await setDoc(doc(db, 'users', currentUser.uid), newUserData);
                    setUserData(newUserData);
                    setEditData(newUserData);
                    
                    // Initialize stats for new user
                    setStats({
                        totalApplications: 0,
                        totalBookmarks: 0,
                        totalActivities: 0
                    });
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

    useEffect(() => {
        const fetchDropdownOptions = async () => {
            try {
                console.log('Fetching dropdown options from universities collection...');
                
                // Fetch data from universities collection
                const universitiesSnapshot = await getDocs(collection(db, 'universities'));
                const universities = universitiesSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));

                console.log('Universities data:', universities);
                console.log('Number of universities:', universities.length);

                // Extract unique majors from all universities
                const majorsSet = new Set();
                universities.forEach(uni => {
                    // Handle different possible structures for majors
                    if (uni.majors && Array.isArray(uni.majors)) {
                        uni.majors.forEach(major => {
                            if (typeof major === 'object' && major.majorName) {
                                majorsSet.add(major.majorName);
                            } else if (typeof major === 'object' && major.name) {
                                majorsSet.add(major.name);
                            } else if (typeof major === 'string') {
                                majorsSet.add(major);
                            }
                        });
                    }
                    // Also check for other possible major field names
                    if (uni.programs && Array.isArray(uni.programs)) {
                        uni.programs.forEach(program => {
                            if (typeof program === 'object' && program.major) {
                                majorsSet.add(program.major);
                            }
                        });
                    }
                });

                // Extract unique countries from all universities
                const countriesSet = new Set();
                universities.forEach(uni => {
                    if (uni.country && typeof uni.country === 'string') {
                        countriesSet.add(uni.country);
                    }
                    if (uni.location && typeof uni.location === 'string') {
                        countriesSet.add(uni.location);
                    }
                });

                // Extract unique degree programs from all universities
                const programsSet = new Set();
                universities.forEach(uni => {
                    if (uni.programs && Array.isArray(uni.programs)) {
                        uni.programs.forEach(program => {
                            if (typeof program === 'string') {
                                programsSet.add(program);
                            } else if (typeof program === 'object' && program.name) {
                                programsSet.add(program.name);
                            } else if (typeof program === 'object' && program.degree) {
                                programsSet.add(program.degree);
                            }
                        });
                    }
                    // Also check for degrees field
                    if (uni.degrees && Array.isArray(uni.degrees)) {
                        uni.degrees.forEach(degree => {
                            if (typeof degree === 'string') {
                                programsSet.add(degree);
                            }
                        });
                    }
                });

                // Create budget ranges based on tuition fees if available
                const budgetRanges = [
                    'Under $10,000',
                    '$10,000 - $25,000', 
                    '$25,000 - $50,000',
                    '$50,000 - $75,000',
                    '$75,000 - $100,000',
                    'Over $100,000'
                ];

                console.log('Extracted majors:', Array.from(majorsSet));
                console.log('Extracted countries:', Array.from(countriesSet));
                console.log('Extracted programs:', Array.from(programsSet));

                setDropdownOptions({
                    majors: Array.from(majorsSet).sort(),
                    countries: Array.from(countriesSet).sort(),
                    programs: Array.from(programsSet).sort(),
                    budgetRanges: budgetRanges
                });
            } catch (error) {
                console.error('Error fetching dropdown options from universities:', error);
                // Fallback to static data if universities collection doesn't exist or is empty
                setDropdownOptions({
                    majors: [
                        'Computer Science',
                        'Business Administration', 
                        'Engineering',
                        'Medicine',
                        'Psychology',
                        'Economics',
                        'Biology',
                        'Chemistry',
                        'Physics',
                        'Mathematics',
                        'English Literature',
                        'History',
                        'Political Science',
                        'International Relations',
                        'Marketing',
                        'Finance',
                        'Accounting',
                        'Law',
                        'Nursing',
                        'Architecture'
                    ],
                    countries: [
                        'United States',
                        'United Kingdom',
                        'Canada',
                        'Australia',
                        'Germany',
                        'France',
                        'Netherlands',
                        'Sweden',
                        'Switzerland',
                        'Singapore',
                        'Japan',
                        'South Korea',
                        'New Zealand',
                        'Ireland',
                        'Denmark'
                    ],
                    programs: [
                        'Bachelor\'s Degree',
                        'Master\'s Degree',
                        'PhD',
                        'Associate Degree',
                        'Certificate Program',
                        'Diploma',
                        'Professional Degree'
                    ],
                    budgetRanges: [
                        'Under $10,000',
                        '$10,000 - $25,000', 
                        '$25,000 - $50,000',
                        '$50,000 - $75,000',
                        '$75,000 - $100,000',
                        'Over $100,000'
                    ]
                });
            }
        };

        fetchDropdownOptions();
    }, []);

    useEffect(() => {
        const fetchScholarshipOptions = async () => {
            try {
                console.log('Fetching scholarship options from scholarships collection...');
                
                // Fetch data from scholarships collection
                const scholarshipsSnapshot = await getDocs(collection(db, 'scholarships'));
                const scholarships = scholarshipsSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));

                console.log('Scholarships data:', scholarships);
                console.log('Number of scholarships:', scholarships.length);
                
                // Debug: Log the structure of the first scholarship
                if (scholarships.length > 0) {
                    console.log('First scholarship structure:', scholarships[0]);
                    if (scholarships[0].universities) {
                        console.log('Universities in first scholarship:', scholarships[0].universities);
                        if (scholarships[0].universities[0] && scholarships[0].universities[0].majors) {
                            console.log('Majors in first university:', scholarships[0].universities[0].majors);
                        }
                    }
                }

                // Extract unique countries from all scholarships
                const countriesSet = new Set();
                scholarships.forEach(scholarship => {
                    if (scholarship.country && typeof scholarship.country === 'string') {
                        countriesSet.add(scholarship.country);
                    }
                    if (scholarship.targetCountry && typeof scholarship.targetCountry === 'string') {
                        countriesSet.add(scholarship.targetCountry);
                    }
                });

                // Extract unique majors from all scholarships
                const majorsSet = new Set();
                scholarships.forEach(scholarship => {
                    // Check the nested structure: scholarships > scholarshipsid > universities > majors
                    if (scholarship.universities && Array.isArray(scholarship.universities)) {
                        scholarship.universities.forEach(university => {
                            if (university.majors && Array.isArray(university.majors)) {
                                university.majors.forEach(major => {
                                    if (typeof major === 'string') {
                                        majorsSet.add(major);
                                    } else if (typeof major === 'object' && major.name) {
                                        majorsSet.add(major.name);
                                    } else if (typeof major === 'object' && major.majorName) {
                                        majorsSet.add(major.majorName);
                                    }
                                });
                            }
                        });
                    }
                    // Also check for direct major fields (fallback)
                    if (scholarship.majors && Array.isArray(scholarship.majors)) {
                        scholarship.majors.forEach(major => {
                            if (typeof major === 'string') {
                                majorsSet.add(major);
                            }
                        });
                    }
                    if (scholarship.major && typeof scholarship.major === 'string') {
                        majorsSet.add(scholarship.major);
                    }
                    if (scholarship.fieldOfStudy && typeof scholarship.fieldOfStudy === 'string') {
                        majorsSet.add(scholarship.fieldOfStudy);
                    }
                });

                // Extract unique types from all scholarships
                const typesSet = new Set();
                scholarships.forEach(scholarship => {
                    if (scholarship.type && typeof scholarship.type === 'string') {
                        typesSet.add(scholarship.type);
                    }
                    if (scholarship.scholarshipType && typeof scholarship.scholarshipType === 'string') {
                        typesSet.add(scholarship.scholarshipType);
                    }
                });

                console.log('Extracted scholarship countries:', Array.from(countriesSet));
                console.log('Extracted scholarship majors:', Array.from(majorsSet));
                console.log('Extracted scholarship types:', Array.from(typesSet));

                setScholarshipOptions({
                    countries: Array.from(countriesSet).sort(),
                    majors: Array.from(majorsSet).sort(),
                    types: Array.from(typesSet).sort()
                });
            } catch (error) {
                console.error('Error fetching scholarship options from scholarships:', error);
                // Fallback to static data if scholarships collection doesn't exist or is empty
                setScholarshipOptions({
                    countries: [
                        'United States',
                        'United Kingdom',
                        'Canada',
                        'Australia',
                        'Germany',
                        'France',
                        'Netherlands',
                        'Sweden',
                        'Switzerland',
                        'Singapore',
                        'Japan',
                        'South Korea',
                        'New Zealand',
                        'Ireland',
                        'Denmark'
                    ],
                    majors: [
                        'Computer Science',
                        'Engineering',
                        'Business Administration',
                        'Medicine',
                        'Law',
                        'Economics',
                        'Psychology',
                        'Biology',
                        'Chemistry',
                        'Physics',
                        'Mathematics',
                        'Environmental Science',
                        'International Relations',
                        'Public Health',
                        'Education'
                    ],
                    types: [
                        'Full Scholarship',
                        'Partial Scholarship',
                        'Merit-Based',
                        'Need-Based',
                        'Athletic Scholarship',
                        'Academic Excellence',
                        'Research Grant',
                        'Undergraduate',
                        'Graduate',
                        'Doctoral'
                    ]
                });
            }
        };

        fetchScholarshipOptions();
    }, []);

    // Fetch university recommendations based on college goals
    useEffect(() => {
        const fetchRecommendations = async () => {
            if (!userData || !userData.collegeGoals) return;

            const { desiredMajor, targetCountry, desiredDegree, budgetRange } = userData.collegeGoals;
            
            // Only fetch recommendations if at least one college goal is filled
            if (!desiredMajor && !targetCountry && !desiredDegree && !budgetRange) {
                setRecommendedUniversities([]);
                return;
            }

            try {
                setLoadingRecommendations(true);
                console.log('Fetching university recommendations based on:', userData.collegeGoals);

                const universitiesSnapshot = await getDocs(collection(db, 'universities'));
                const universities = universitiesSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));

                // Calculate compatibility score for each university
                const scoredUniversities = universities.map(uni => {
                    let score = 0;
                    let matchedCriteria = [];

                    // Check major compatibility (40% weight)
                    if (desiredMajor && uni.majors && Array.isArray(uni.majors)) {
                        const hasMajor = uni.majors.some(major => {
                            if (typeof major === 'object' && major.majorName) {
                                return major.majorName.toLowerCase().includes(desiredMajor.toLowerCase()) ||
                                       desiredMajor.toLowerCase().includes(major.majorName.toLowerCase());
                            } else if (typeof major === 'string') {
                                return major.toLowerCase().includes(desiredMajor.toLowerCase()) ||
                                       desiredMajor.toLowerCase().includes(major.toLowerCase());
                            }
                            return false;
                        });
                        if (hasMajor) {
                            score += 40;
                            matchedCriteria.push('Major');
                        }
                    }

                    // Check country compatibility (30% weight)
                    if (targetCountry && uni.country) {
                        if (uni.country.toLowerCase().includes(targetCountry.toLowerCase()) ||
                            targetCountry.toLowerCase().includes(uni.country.toLowerCase())) {
                            score += 30;
                            matchedCriteria.push('Country');
                        }
                    }

                    // Check program compatibility (20% weight)
                    if (desiredDegree && uni.programs && Array.isArray(uni.programs)) {
                        const hasProgram = uni.programs.some(program => {
                            if (typeof program === 'string') {
                                return program.toLowerCase().includes(desiredDegree.toLowerCase()) ||
                                       desiredDegree.toLowerCase().includes(program.toLowerCase());
                            }
                            return false;
                        });
                        if (hasProgram) {
                            score += 20;
                            matchedCriteria.push('Program');
                        }
                    }

                    // Check budget compatibility (10% weight)
                    if (budgetRange && uni.tuitionFee) {
                        const isInBudget = checkBudgetCompatibility(uni.tuitionFee, budgetRange);
                        if (isInBudget) {
                            score += 10;
                            matchedCriteria.push('Budget');
                        }
                    }

                    // Bonus points for high ranking (if ranking exists)
                    if (uni.ranking && uni.ranking <= 100) {
                        score += Math.max(0, 5 - (uni.ranking / 20)); // Max 5 bonus points
                    }

                    return {
                        ...uni,
                        compatibilityScore: score,
                        matchedCriteria
                    };
                });

                // Sort by compatibility score and take top 3
                const topRecommendations = scoredUniversities
                    .filter(uni => uni.compatibilityScore > 0) // Only include universities with some compatibility
                    .sort((a, b) => b.compatibilityScore - a.compatibilityScore)
                    .slice(0, 3);

                console.log('Top 3 recommendations:', topRecommendations);
                setRecommendedUniversities(topRecommendations);
            } catch (error) {
                console.error('Error fetching recommendations:', error);
                setRecommendedUniversities([]);
            } finally {
                setLoadingRecommendations(false);
            }
        };

        fetchRecommendations();
    }, [userData]);

    // Fetch scholarship recommendations based on scholarship goals
    useEffect(() => {
        const fetchScholarshipRecommendations = async () => {
            if (!userData || !userData.scholarshipGoals) return;

            const { country, major, type } = userData.scholarshipGoals;
            
            // Only fetch recommendations if at least one scholarship goal is filled
            if (!country && !major && !type) {
                setRecommendedScholarships([]);
                return;
            }

            try {
                setLoadingRecommendations(true);
                console.log('Fetching scholarship recommendations based on:', userData.scholarshipGoals);

                const scholarshipsSnapshot = await getDocs(collection(db, 'scholarships'));
                const scholarships = scholarshipsSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));

                // Calculate compatibility score for each scholarship
                const scoredScholarships = scholarships.map(scholarship => {
                    let score = 0;
                    let matchedCriteria = [];

                    // Check country compatibility (40% weight)
                    if (country && (scholarship.country || scholarship.targetCountry)) {
                        const scholarshipCountry = scholarship.country || scholarship.targetCountry;
                        if (scholarshipCountry.toLowerCase().includes(country.toLowerCase()) ||
                            country.toLowerCase().includes(scholarshipCountry.toLowerCase())) {
                            score += 40;
                            matchedCriteria.push('Country');
                        }
                    }

                    // Check major compatibility (40% weight)
                    if (major) {
                        let majorMatch = false;
                        
                        // Check in nested universities > majors structure
                        if (scholarship.universities && Array.isArray(scholarship.universities)) {
                            majorMatch = scholarship.universities.some(university => {
                                if (university.majors && Array.isArray(university.majors)) {
                                    return university.majors.some(scholarshipMajor => {
                                        if (typeof scholarshipMajor === 'string') {
                                            return scholarshipMajor.toLowerCase().includes(major.toLowerCase()) ||
                                                   major.toLowerCase().includes(scholarshipMajor.toLowerCase());
                                        } else if (typeof scholarshipMajor === 'object' && scholarshipMajor.name) {
                                            return scholarshipMajor.name.toLowerCase().includes(major.toLowerCase()) ||
                                                   major.toLowerCase().includes(scholarshipMajor.name.toLowerCase());
                                        } else if (typeof scholarshipMajor === 'object' && scholarshipMajor.majorName) {
                                            return scholarshipMajor.majorName.toLowerCase().includes(major.toLowerCase()) ||
                                                   major.toLowerCase().includes(scholarshipMajor.majorName.toLowerCase());
                                        }
                                        return false;
                                    });
                                }
                                return false;
                            });
                        }
                        
                        // Check in direct majors array (fallback)
                        if (!majorMatch && scholarship.majors && Array.isArray(scholarship.majors)) {
                            majorMatch = scholarship.majors.some(scholarshipMajor => {
                                if (typeof scholarshipMajor === 'string') {
                                    return scholarshipMajor.toLowerCase().includes(major.toLowerCase()) ||
                                           major.toLowerCase().includes(scholarshipMajor.toLowerCase());
                                }
                                return false;
                            });
                        }
                        
                        // Check in single major field
                        if (!majorMatch && scholarship.major && typeof scholarship.major === 'string') {
                            majorMatch = scholarship.major.toLowerCase().includes(major.toLowerCase()) ||
                                        major.toLowerCase().includes(scholarship.major.toLowerCase());
                        }
                        
                        // Check in fieldOfStudy
                        if (!majorMatch && scholarship.fieldOfStudy && typeof scholarship.fieldOfStudy === 'string') {
                            majorMatch = scholarship.fieldOfStudy.toLowerCase().includes(major.toLowerCase()) ||
                                        major.toLowerCase().includes(scholarship.fieldOfStudy.toLowerCase());
                        }
                        
                        if (majorMatch) {
                            score += 40;
                            matchedCriteria.push('Major');
                        }
                    }

                    // Check type compatibility (20% weight)
                    if (type) {
                        const scholarshipType = scholarship.type || scholarship.scholarshipType;
                        if (scholarshipType && 
                            (scholarshipType.toLowerCase().includes(type.toLowerCase()) ||
                             type.toLowerCase().includes(scholarshipType.toLowerCase()))) {
                            score += 20;
                            matchedCriteria.push('Type');
                        }
                    }

                    return {
                        ...scholarship,
                        compatibilityScore: score,
                        matchedCriteria
                    };
                });

                // Sort by compatibility score and take top 3
                const topScholarshipRecommendations = scoredScholarships
                    .filter(scholarship => scholarship.compatibilityScore > 0) // Only include scholarships with some compatibility
                    .sort((a, b) => b.compatibilityScore - a.compatibilityScore)
                    .slice(0, 3);

                console.log('Top 3 scholarship recommendations:', topScholarshipRecommendations);
                setRecommendedScholarships(topScholarshipRecommendations);
            } catch (error) {
                console.error('Error fetching scholarship recommendations:', error);
                setRecommendedScholarships([]);
            } finally {
                setLoadingRecommendations(false);
            }
        };

        fetchScholarshipRecommendations();
    }, [userData]);

    // Helper function to check budget compatibility
    const checkBudgetCompatibility = (tuitionFee, budgetRange) => {
        if (!tuitionFee || !budgetRange) return false;

        const fee = Number(tuitionFee);
        
        switch (budgetRange) {
            case 'Under $10,000':
                return fee < 10000;
            case '$10,000 - $25,000':
                return fee >= 10000 && fee <= 25000;
            case '$25,000 - $50,000':
                return fee >= 25000 && fee <= 50000;
            case '$50,000 - $75,000':
                return fee >= 50000 && fee <= 75000;
            case '$75,000 - $100,000':
                return fee >= 75000 && fee <= 100000;
            case 'Over $100,000':
                return fee > 100000;
            default:
                return false;
        }
    };

    const handleEdit = () => {
        setEditMode(true);
        setEditData(userData);
    };

    const handleCancel = () => {
        setEditMode(false);
        setEditData(userData);
    };

    const handleSave = async () => {
        try {
            // Prepare the data to save, ensuring proper structure
            const updatedData = {
                name: editData.name || '',
                phone: editData.phone || '',
                dateOfBirth: editData.dateOfBirth || '',
                role: editData.role || 'student',
                status: editData.status || 'active',
                // Ensure address object exists and has proper structure
                address: {
                    country: editData.address?.country || '',
                    province: editData.address?.province || '',
                    city: editData.address?.city || '',
                    district: editData.address?.district || ''
                },
                // Ensure college goals object exists and has proper structure
                collegeGoals: {
                    desiredMajor: editData.collegeGoals?.desiredMajor || '',
                    desiredDegree: editData.collegeGoals?.desiredDegree || '',
                    targetCountry: editData.collegeGoals?.targetCountry || '',
                    budgetRange: editData.collegeGoals?.budgetRange || ''
                },
                // Ensure scholarship goals object exists and has proper structure
                scholarshipGoals: {
                    country: editData.scholarshipGoals?.country || '',
                    major: editData.scholarshipGoals?.major || '',
                    type: editData.scholarshipGoals?.type || ''
                },
                updatedAt: new Date()
            };
            
            console.log('Saving user data:', updatedData);
            
            await updateDoc(doc(db, 'users', currentUser.uid), updatedData);
            
            // Update local state with merged data
            const mergedData = { ...userData, ...updatedData };
            setUserData(mergedData);
            setEditData(mergedData);
            setEditMode(false);
            setSuccessMessage('✅ Profile updated successfully!');
            
            setTimeout(() => {
                setSuccessMessage('');
            }, 3000);
        } catch (error) {
            console.error('Error updating profile:', error);
            setSuccessMessage('❌ Error updating profile. Please try again.');
            setTimeout(() => {
                setSuccessMessage('');
            }, 3000);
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
            userData.address?.country,
            userData.address?.province,
            userData.address?.city,
            userData.address?.district,
            userData.collegeGoals?.desiredMajor,
            userData.collegeGoals?.desiredDegree,
            userData.collegeGoals?.targetCountry,
            userData.collegeGoals?.budgetRange,
            userData.scholarshipGoals?.country,
            userData.scholarshipGoals?.major,
            userData.scholarshipGoals?.type
        ];
        
        const completedFields = fields.filter(field => field && field.trim() !== '').length;
        return Math.round((completedFields / fields.length) * 100);
    };

    if (authLoading || loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    if (!currentUser) {
        navigate('/signin');
        return null;
    }

    const profileCompletion = calculateProfileCompletion();

    return (
        <div className="min-h-screen bg-gray-50">
            <div className='container mx-auto'>
                <div className=''>
                    <div className="px-6 sm:px-12 lg:px-20 3xl:px-0 py-10 xl:py-20">
                        {/* Profile Completion Prompt */}
                        {profileCompletion < 80 && (
                            <div className="mb-6 p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-lg">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium">Complete your profile ({profileCompletion}%)</p>
                                        <p className="text-sm">Complete your profile to get better recommendations</p>
                                    </div>
                                    <button 
                                        onClick={() => setActiveTab('profile')}
                                        className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700"
                                    >
                                        Complete Now
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Success Message */}
                        {successMessage && (
                            <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
                                {successMessage}
                            </div>
                        )}

                        {/* Dashboard Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                                <div className="flex items-center">
                                    <div className="p-3 bg-blue-100 rounded-full">
                                        <FaFileAlt className="text-blue-600 text-xl" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Applications</p>
                                        <p className="text-2xl font-bold text-gray-900">{stats.totalApplications}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                                <div className="flex items-center">
                                    <div className="p-3 bg-green-100 rounded-full">
                                        <FaBookmark className="text-green-600 text-xl" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Bookmarks</p>
                                        <p className="text-2xl font-bold text-gray-900">{stats.totalBookmarks}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                                <div className="flex items-center">
                                    <div className="p-3 bg-purple-100 rounded-full">
                                        <FaHistory className="text-purple-600 text-xl" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Activities</p>
                                        <p className="text-2xl font-bold text-gray-900">{stats.totalActivities}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* University Recommendations */}
                        {userData && userData.collegeGoals && (
                            <div className="mb-8">
                                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <h2 className="text-xl font-bold text-gray-900 flex items-center">
                                            <FaUniversity className="mr-2 text-blue-600" />
                                            Recommended Universities for You
                                        </h2>
                                        <span className="text-sm text-gray-500">
                                            Based on your college goals
                                        </span>
                                    </div>
                                    
                                    {loadingRecommendations ? (
                                        <div className="flex items-center justify-center py-8">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                            <span className="ml-2 text-gray-600">Finding perfect matches...</span>
                                        </div>
                                    ) : recommendedUniversities.length > 0 ? (
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            {recommendedUniversities.map((university, index) => (
                                                <div key={university.id} className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-100 hover:border-blue-300 transition-all duration-300 hover:shadow-lg">
                                                    <div className="flex items-start justify-between mb-4">
                                                        <div className="flex items-center">
                                                            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                                                {index + 1}
                                                            </div>
                                                            <div className="ml-3">
                                                                <div className="flex items-center">
                                                                    <FiStar className="w-4 h-4 text-yellow-500 mr-1" />
                                                                    <span className="text-sm font-medium text-gray-600">
                                                                        {Math.round(university.compatibilityScore)}% Match
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        {university.ranking && (
                                                            <div className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium">
                                                                #{university.ranking}
                                                            </div>
                                                        )}
                                                    </div>
                                                    
                                                    <div className="mb-4">
                                                        <h3 className="font-bold text-gray-900 mb-2 overflow-hidden" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                                                            {university.name}
                                                        </h3>
                                                        <div className="flex items-center text-gray-600 mb-2">
                                                            <FiMapPin className="w-4 h-4 mr-1" />
                                                            <span className="text-sm">{university.country}</span>
                                                        </div>
                                                        {university.tuitionFee && (
                                                            <div className="flex items-center text-gray-600">
                                                                <FiDollarSign className="w-4 h-4 mr-1" />
                                                                <span className="text-sm">
                                                                    ${university.tuitionFee.toLocaleString()}/year
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    
                                                    <div className="mb-4">
                                                        <p className="text-xs text-gray-500 mb-2">Matches your:</p>
                                                        <div className="flex flex-wrap gap-1">
                                                            {university.matchedCriteria.map((criteria, idx) => (
                                                                <span key={idx} className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                                                                    {criteria}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="flex space-x-2">
                                                        <button
                                                            onClick={() => navigate(`/university/${university.id}`)}
                                                            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center justify-center"
                                                        >
                                                            View Details
                                                            <FaArrowRight className="ml-2 w-3 h-3" />
                                                        </button>
                                                        <button className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                                                            <FaBookmark className="w-4 h-4 text-gray-600" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-8">
                                            <FaUniversity className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                            <p className="text-gray-500 mb-2">No recommendations available yet</p>
                                            <p className="text-sm text-gray-400 mb-4">
                                                Complete your college goals to get personalized university recommendations
                                            </p>
                                            <button
                                                onClick={() => setActiveTab('profile')}
                                                className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                                            >
                                                Complete College Goals
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Scholarship Recommendations */}
                        {userData && userData.scholarshipGoals && (
                            <div className="mb-8">
                                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <h2 className="text-xl font-bold text-gray-900 flex items-center">
                                            <FaAward className="mr-2 text-yellow-600" />
                                            Recommended Scholarships for You
                                        </h2>
                                        <span className="text-sm text-gray-500">
                                            Based on your scholarship goals
                                        </span>
                                    </div>
                                    
                                    {loadingRecommendations ? (
                                        <div className="flex items-center justify-center py-8">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-600"></div>
                                            <span className="ml-2 text-gray-600">Finding perfect matches...</span>
                                        </div>
                                    ) : recommendedScholarships.length > 0 ? (
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            {recommendedScholarships.map((scholarship, index) => (
                                                <div key={scholarship.id} className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-100 hover:border-yellow-300 transition-all duration-300 hover:shadow-lg">
                                                    <div className="flex items-start justify-between mb-4">
                                                        <div className="flex items-center">
                                                            <div className="w-8 h-8 bg-yellow-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                                                {index + 1}
                                                            </div>
                                                            <div className="ml-3">
                                                                <div className="flex items-center">
                                                                    <FiStar className="w-4 h-4 text-yellow-500 mr-1" />
                                                                    <span className="text-sm font-medium text-gray-600">
                                                                        {Math.round(scholarship.compatibilityScore)}% Match
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        {scholarship.amount && (
                                                            <div className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                                                                ${scholarship.amount.toLocaleString()}
                                                            </div>
                                                        )}
                                                    </div>
                                                    
                                                    <div className="mb-4">
                                                        <h3 className="font-bold text-gray-900 mb-2 overflow-hidden" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                                                            {scholarship.name || scholarship.title}
                                                        </h3>
                                                        <div className="flex items-center text-gray-600 mb-2">
                                                            <FiMapPin className="w-4 h-4 mr-1" />
                                                            <span className="text-sm">{scholarship.country || scholarship.targetCountry}</span>
                                                        </div>
                                                        {scholarship.type && (
                                                            <div className="flex items-center text-gray-600">
                                                                <FaAward className="w-4 h-4 mr-1" />
                                                                <span className="text-sm">{scholarship.type}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    
                                                    <div className="mb-4">
                                                        <p className="text-xs text-gray-500 mb-2">Matches your:</p>
                                                        <div className="flex flex-wrap gap-1">
                                                            {scholarship.matchedCriteria.map((criteria, idx) => (
                                                                <span key={idx} className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium">
                                                                    {criteria}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="flex space-x-2">
                                                        <button
                                                            onClick={() => navigate(`/scholarship/${scholarship.id}`)}
                                                            className="flex-1 bg-yellow-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-yellow-700 transition-colors flex items-center justify-center"
                                                        >
                                                            View Details
                                                            <FaArrowRight className="ml-2 w-3 h-3" />
                                                        </button>
                                                        <button className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                                                            <FaBookmark className="w-4 h-4 text-gray-600" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-8">
                                            <FaAward className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                            <p className="text-gray-500 mb-2">No scholarship recommendations available yet</p>
                                            <p className="text-sm text-gray-400 mb-4">
                                                Complete your scholarship goals to get personalized scholarship recommendations
                                            </p>
                                            <button
                                                onClick={() => setActiveTab('profile')}
                                                className="bg-yellow-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-yellow-700 transition-colors"
                                            >
                                                Complete Scholarship Goals
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Main Content */}
                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                            {/* Sidebar Navigation */}
                            <div className="lg:col-span-1">
                                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                                    <div className="space-y-2">
                                        {tabs.map(tab => {
                                            const Icon = tab.icon;
                                            return (
                                                <button
                                                    key={tab.id}
                                                    onClick={() => setActiveTab(tab.id)}
                                                    className={`w-full flex items-center px-4 py-3 rounded-lg text-left transition-colors ${
                                                        activeTab === tab.id
                                                            ? 'bg-blue-50 text-blue-600 border-l-4 border-blue-600'
                                                            : 'text-gray-700 hover:bg-gray-50'
                                                    }`}
                                                >
                                                    <Icon className="mr-3" />
                                                    {tab.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            {/* Main Content Area */}
                            <div className="lg:col-span-3">
                                {activeTab === 'profile' && (
                                    <div className="space-y-6">
                                        {/* Profile Header */}
                                        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                                            <div className="flex items-center justify-between mb-6">
                                                <div className="flex items-center">
                                                    <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                                        <FaUser className="text-white text-3xl" />
                                                    </div>
                                                    <div className="ml-4">
                                                        <h2 className="text-2xl font-bold text-gray-900">
                                                            {userData?.name || userData?.displayName || 'Student'}
                                                        </h2>
                                                        <p className="text-gray-600">{userData?.email}</p>
                                                        <div className="flex items-center mt-2">
                                                            <div className="w-32 bg-gray-200 rounded-full h-2">
                                                                <div 
                                                                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                                                    style={{ width: `${profileCompletion}%` }}
                                                                ></div>
                                                            </div>
                                                            <span className="ml-2 text-sm text-gray-600">
                                                                {profileCompletion}% Complete
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex space-x-2">
                                                    {editMode ? (
                                                        <>
                                                            <button
                                                                onClick={handleSave}
                                                                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                                                            >
                                                                <FaSave className="mr-2" />
                                                                Save
                                                            </button>
                                                            <button
                                                                onClick={handleCancel}
                                                                className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                                                            >
                                                                <FaTimes className="mr-2" />
                                                                Cancel
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <button
                                                            onClick={handleEdit}
                                                            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                                        >
                                                            <FaEdit className="mr-2" />
                                                            Edit Profile
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Basic Information Section */}
                                        <div className="bg-white rounded-xl shadow-lg border border-gray-200">
                                            <div className="p-6 border-b border-gray-200">
                                                <button
                                                    onClick={() => toggleSection('basicInfo')}
                                                    className="flex items-center justify-between w-full text-left"
                                                >
                                                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                                                        <FaUser className="mr-2" />
                                                        Basic Information
                                                    </h3>
                                                    {expandedSections.basicInfo ? (
                                                        <FaChevronUp className="text-gray-500" />
                                                    ) : (
                                                        <FaChevronDown className="text-gray-500" />
                                                    )}
                                                </button>
                                            </div>
                                            
                                            {expandedSections.basicInfo && (
                                                <div className="p-6">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                Full Name
                                                            </label>
                                                            {editMode ? (
                                                                <input
                                                                    type="text"
                                                                    value={editData.name || ''}
                                                                    onChange={(e) => handleInputChange('name', e.target.value)}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                />
                                                            ) : (
                                                                <p className="text-gray-900">{userData?.name || 'Not specified'}</p>
                                                            )}
                                                        </div>
                                                        
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                <FaEnvelope className="inline mr-1" />
                                                                Email
                                                            </label>
                                                            <p className="text-gray-900">{userData?.email}</p>
                                                            <p className="text-xs text-gray-500 mt-1">
                                                                Verified: {userData?.emailVerified ? '✅' : '❌'}
                                                            </p>
                                                        </div>
                                                        
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                <FaPhone className="inline mr-1" />
                                                                Phone Number
                                                            </label>
                                                            {editMode ? (
                                                                <input
                                                                    type="tel"
                                                                    value={editData.phone || ''}
                                                                    onChange={(e) => handleInputChange('phone', e.target.value)}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                />
                                                            ) : (
                                                                <p className="text-gray-900">{userData?.phone || 'Not specified'}</p>
                                                            )}
                                                        </div>
                                                        
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                <FaBirthdayCake className="inline mr-1" />
                                                                Date of Birth
                                                            </label>
                                                            {editMode ? (
                                                                <input
                                                                    type="date"
                                                                    value={editData.dateOfBirth || ''}
                                                                    onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                />
                                                            ) : (
                                                                <p className="text-gray-900">{userData?.dateOfBirth || 'Not specified'}</p>
                                                            )}
                                                        </div>
                                                        
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                <FaUserTag className="inline mr-1" />
                                                                Role
                                                            </label>
                                                            {editMode ? (
                                                                <select
                                                                    value={editData.role || 'student'}
                                                                    onChange={(e) => handleInputChange('role', e.target.value)}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                >
                                                                    <option value="student">Student</option>
                                                                    <option value="parent">Parent</option>
                                                                </select>
                                                            ) : (
                                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                                    userData?.role === 'student'
                                                                        ? 'bg-blue-100 text-blue-800'
                                                                        : 'bg-purple-100 text-purple-800'
                                                                }`}>
                                                                    {userData?.role === 'student' ? 'Student' : 'Parent'}
                                                                </span>
                                                            )}
                                                        </div>
                                                        
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                <FaToggleOn className="inline mr-1" />
                                                                Status
                                                            </label>
                                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                                userData?.status === 'active'
                                                                    ? 'bg-green-100 text-green-800'
                                                                    : 'bg-red-100 text-red-800'
                                                            }`}>
                                                                {userData?.status === 'active' ? 'Active' : 'Inactive'}
                                                            </span>
                                                        </div>
                                                        
                                                        {/* Address Information moved here */}
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                <FaFlag className="inline mr-1" />
                                                                Country
                                                            </label>
                                                            {editMode ? (
                                                                <input
                                                                    type="text"
                                                                    value={editData.address?.country || ''}
                                                                    onChange={(e) => {
                                                                        // Capitalize first letter of each word
                                                                        const value = e.target.value
                                                                            .split(' ')
                                                                            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                                                                            .join(' ');
                                                                        handleInputChange('address.country', value);
                                                                    }}
                                                                    placeholder="Enter country name"
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                />
                                                            ) : (
                                                                <p className="text-gray-900">{userData?.address?.country || 'Not specified'}</p>
                                                            )}
                                                        </div>
                                                        
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                <FaGlobe className="inline mr-1" />
                                                                Province/State
                                                            </label>
                                                            {editMode ? (
                                                                <input
                                                                    type="text"
                                                                    value={editData.address?.province || ''}
                                                                    onChange={(e) => handleInputChange('address.province', e.target.value)}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                />
                                                            ) : (
                                                                <p className="text-gray-900">{userData?.address?.province || 'Not specified'}</p>
                                                            )}
                                                        </div>
                                                        
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                <FaCity className="inline mr-1" />
                                                                City
                                                            </label>
                                                            {editMode ? (
                                                                <input
                                                                    type="text"
                                                                    value={editData.address?.city || ''}
                                                                    onChange={(e) => handleInputChange('address.city', e.target.value)}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                />
                                                            ) : (
                                                                <p className="text-gray-900">{userData?.address?.city || 'Not specified'}</p>
                                                            )}
                                                        </div>
                                                        
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                <FaMapMarkerAlt className="inline mr-1" />
                                                                District
                                                            </label>
                                                            {editMode ? (
                                                                <input
                                                                    type="text"
                                                                    value={editData.address?.district || ''}
                                                                    onChange={(e) => handleInputChange('address.district', e.target.value)}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                />
                                                            ) : (
                                                                <p className="text-gray-900">{userData?.address?.district || 'Not specified'}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Scholarship Goals Section */}
                                        <div className="bg-white rounded-xl shadow-lg border border-gray-200">
                                            <div className="p-6 border-b border-gray-200">
                                                <button
                                                    onClick={() => toggleSection('scholarshipGoals')}
                                                    className="flex items-center justify-between w-full text-left"
                                                >
                                                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                                                        <FaAward className="mr-2" />
                                                        Scholarship Goals
                                                    </h3>
                                                    {expandedSections.scholarshipGoals ? (
                                                        <FaChevronUp className="text-gray-500" />
                                                    ) : (
                                                        <FaChevronDown className="text-gray-500" />
                                                    )}
                                                </button>
                                            </div>
                                            
                                            {expandedSections.scholarshipGoals && (
                                                <div className="p-6">
                                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                <FaFlag className="inline mr-1" />
                                                                Target Country
                                                            </label>
                                                            {editMode ? (
                                                                <select
                                                                    value={editData.scholarshipGoals?.country || ''}
                                                                    onChange={(e) => handleInputChange('scholarshipGoals.country', e.target.value)}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                >
                                                                    <option value="">Select Country</option>
                                                                    {scholarshipOptions.countries.map(country => (
                                                                        <option key={country} value={country}>
                                                                            {country}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            ) : (
                                                                <p className="text-gray-900">{userData?.scholarshipGoals?.country || 'Not specified'}</p>
                                                            )}
                                                        </div>
                                                        
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                <FaBookmark className="inline mr-1" />
                                                                Field of Study
                                                            </label>
                                                            {editMode ? (
                                                                <select
                                                                    value={editData.scholarshipGoals?.major || ''}
                                                                    onChange={(e) => handleInputChange('scholarshipGoals.major', e.target.value)}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                >
                                                                    <option value="">Select Major</option>
                                                                    {scholarshipOptions.majors.map(major => (
                                                                        <option key={major} value={major}>
                                                                            {major}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            ) : (
                                                                <p className="text-gray-900">{userData?.scholarshipGoals?.major || 'Not specified'}</p>
                                                            )}
                                                        </div>
                                                        
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                <FaAward className="inline mr-1" />
                                                                Scholarship Type
                                                            </label>
                                                            {editMode ? (
                                                                <select
                                                                    value={editData.scholarshipGoals?.type || ''}
                                                                    onChange={(e) => handleInputChange('scholarshipGoals.type', e.target.value)}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                >
                                                                    <option value="">Select Type</option>
                                                                    {scholarshipOptions.types.map(type => (
                                                                        <option key={type} value={type}>
                                                                            {type}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            ) : (
                                                                <p className="text-gray-900">{userData?.scholarshipGoals?.type || 'Not specified'}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* College Goals Section */}
                                        <div className="bg-white rounded-xl shadow-lg border border-gray-200">
                                            <div className="p-6 border-b border-gray-200">
                                                <button
                                                    onClick={() => toggleSection('collegeGoals')}
                                                    className="flex items-center justify-between w-full text-left"
                                                >
                                                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                                                        <FaGraduationCap className="mr-2" />
                                                        College Goals
                                                    </h3>
                                                    {expandedSections.collegeGoals ? (
                                                        <FaChevronUp className="text-gray-500" />
                                                    ) : (
                                                        <FaChevronDown className="text-gray-500" />
                                                    )}
                                                </button>
                                            </div>
                                            
                                            {expandedSections.collegeGoals && (
                                                <div className="p-6">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                <FaBookmark className="inline mr-1" />
                                                                Desired Major
                                                            </label>
                                                            {editMode ? (
                                                                <select
                                                                    value={editData.collegeGoals?.desiredMajor || ''}
                                                                    onChange={(e) => handleInputChange('collegeGoals.desiredMajor', e.target.value)}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                >
                                                                    <option value="">Select Major</option>
                                                                    {dropdownOptions.majors.map(major => (
                                                                        <option key={major} value={major}>
                                                                            {major}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            ) : (
                                                                <p className="text-gray-900">{userData?.collegeGoals?.desiredMajor || 'Not specified'}</p>
                                                            )}
                                                        </div>
                                                        
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                <FaGraduationCap className="inline mr-1" />
                                                                Select Degree/Programs
                                                            </label>
                                                            {editMode ? (
                                                                <select
                                                                    value={editData.collegeGoals?.desiredDegree || ''}
                                                                    onChange={(e) => handleInputChange('collegeGoals.desiredDegree', e.target.value)}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                >
                                                                    <option value="">Select Program</option>
                                                                    {dropdownOptions.programs.map(program => (
                                                                        <option key={program} value={program}>
                                                                            {program}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            ) : (
                                                                <p className="text-gray-900">{userData?.collegeGoals?.desiredDegree || 'Not specified'}</p>
                                                            )}
                                                        </div>
                                                        
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                <FaFlag className="inline mr-1" />
                                                                Target Country
                                                            </label>
                                                            {editMode ? (
                                                                <select
                                                                    value={editData.collegeGoals?.targetCountry || ''}
                                                                    onChange={(e) => handleInputChange('collegeGoals.targetCountry', e.target.value)}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                >
                                                                    <option value="">Select Country</option>
                                                                    {dropdownOptions.countries.map(country => (
                                                                        <option key={country} value={country}>
                                                                            {country}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            ) : (
                                                                <p className="text-gray-900">{userData?.collegeGoals?.targetCountry || 'Not specified'}</p>
                                                            )}
                                                        </div>
                                                        
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                <FaDollarSign className="inline mr-1" />
                                                                Budget Range
                                                            </label>
                                                            {editMode ? (
                                                                <select
                                                                    value={editData.collegeGoals?.budgetRange || ''}
                                                                    onChange={(e) => handleInputChange('collegeGoals.budgetRange', e.target.value)}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                >
                                                                    <option value="">Select Budget Range</option>
                                                                    {dropdownOptions.budgetRanges.map(range => (
                                                                        <option key={range} value={range}>
                                                                            {range}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            ) : (
                                                                <p className="text-gray-900">{userData?.collegeGoals?.budgetRange || 'Not specified'}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Other tabs content */}
                                {activeTab === 'applications' && (
                                    <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4">My Applications</h3>
                                        <div className="text-center py-12">
                                            <FaFileAlt className="mx-auto text-gray-400 text-6xl mb-4" />
                                            <p className="text-gray-600">No applications yet. Start exploring universities!</p>
                                            <button
                                                onClick={() => navigate('/explore-colleges')}
                                                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                            >
                                                Explore Universities
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'bookmarks' && (
                                    <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Bookmarks</h3>
                                        <div className="text-center py-12">
                                            <FaBookmark className="mx-auto text-gray-400 text-6xl mb-4" />
                                            <p className="text-gray-600">No bookmarks yet. Save universities you're interested in!</p>
                                            <button
                                                onClick={() => navigate('/explore-colleges')}
                                                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                            >
                                                Explore Universities
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'activity' && (
                                    <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Log</h3>
                                        <div className="text-center py-12">
                                            <FaHistory className="mx-auto text-gray-400 text-6xl mb-4" />
                                            <p className="text-gray-600">No activity yet. Your actions will appear here!</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
        </div>
    );
};

export default DashboardStudent;