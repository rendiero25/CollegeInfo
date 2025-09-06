import { useState, useEffect } from 'react';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaGraduationCap, FaClipboardList, FaArrowRight, FaRocket } from 'react-icons/fa';

const OnboardingPage = () => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    
    // Current section state
    const [currentSection, setCurrentSection] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    
    // Section A data
    const [sectionA, setSectionA] = useState({
        name: '',
        phone: '',
        role: 'student'
    });
    
    // Section B data
    const [sectionB, setSectionB] = useState({
        desiredMajor: '',
        desiredRegion: '',
        desiredCountry: ''
    });
    
    // Section C data
    const [sectionC, setSectionC] = useState({});
    
    // Dropdown options
    const [majors, setMajors] = useState([]);
    const [countries, setCountries] = useState([]);
    const [requirements, setRequirements] = useState([]);
    
    // Available regions
    const regions = [
        'Asia',
        'Africa', 
        'North America',
        'South America',
        'Europe',
        'Oceania'
    ];

    // Load metadata and user data in proper order
    useEffect(() => {
        const loadDataInOrder = async () => {
            if (!currentUser) return;
            
            try {
                // 1. First load user data
                console.log('🔄 Step 1: Loading user data...');
                const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
                let userData = null;
                
                if (userDoc.exists()) {
                    userData = userDoc.data();
                    console.log('✅ User data loaded:', userData);
                    
                    // Pre-fill Section A
                    setSectionA({
                        name: userData.name || '',
                        phone: userData.phone || '',
                        role: userData.role || 'student'
                    });
                    
                    // Store collegeGoals for later use (only for students)
                    if (userData.role !== 'parent' && userData.collegeGoals && Array.isArray(userData.collegeGoals) && userData.collegeGoals.length > 0) {
                        const collegeGoal = userData.collegeGoals[0]; // Get first item from array
                        
                        const majorValue = collegeGoal.desiredMajor || '';
                        const countryValue = collegeGoal.targetCountry || '';
                        const regionValue = collegeGoal.desiredRegion || '';
                            
                        console.log('📋 User college goals - Major:', majorValue);
                        console.log('📋 User college goals - Country:', countryValue);
                        console.log('📋 User college goals - Region:', regionValue);
                        console.log('📋 Full college goal object:', collegeGoal);
                        
                        // Set initial Section B data
                        setSectionB({
                            desiredMajor: majorValue,
                            desiredRegion: regionValue,
                            desiredCountry: countryValue
                        });
                    }
                    
                    // Pre-fill Section C (only for students)
                    if (userData.role !== 'parent' && userData.grade) {
                        console.log('📋 User grade data:', userData.grade);
                        setSectionC(userData.grade);
                    }
                }
                
                // 2. Then load metadata (only for students)
                if (!userData || userData.role !== 'parent') {
                    console.log('🔄 Step 2: Loading metadata for student...');
                    
                    // Load majors
                    const majorsDoc = await getDoc(doc(db, 'metadata', 'majors'));
                    if (majorsDoc.exists()) {
                        const majorsList = majorsDoc.data().list || [];
                        console.log('✅ Majors loaded:', majorsList);
                        setMajors(majorsList);
                    }
                    
                    // Load countries
                    const countriesDoc = await getDoc(doc(db, 'metadata', 'countries'));
                    if (countriesDoc.exists()) {
                        const countriesList = countriesDoc.data().list || [];
                        console.log('✅ Countries loaded:', countriesList);
                        setCountries(countriesList);
                    }
                    
                    // Load requirements for section C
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
                } else {
                    console.log('🔄 Parent user detected, skipping metadata loading');
                }
                
                console.log('✅ All data loading completed in correct order');
                
            } catch (error) {
                console.error('❌ Error loading data:', error);
            }
        };

        loadDataInOrder();
    }, [currentUser]);

    // Check if user should skip onboarding (existing user or admin)
    useEffect(() => {
        const checkUserStatus = async () => {
            if (!currentUser) return;

            try {
                // Check if user is admin
                const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
                if (adminDoc.exists()) {
                    console.log('Admin user detected, redirecting to admin dashboard');
                    navigate('/dashboard-admin');
                    return;
                }

                // Check user data completeness
                const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    
                    // Check if Section A data is complete
                    const sectionAComplete = userData.name && userData.phone && userData.role;
                    
                    // For parent users, only Section A is required
                    if (userData.role === 'parent' && sectionAComplete) {
                        console.log('Parent user data complete, redirecting to dashboard');
                        navigate('/dashboard-parent');
                        return;
                    }
                    
                    // For student users, check both Section A and B
                    const sectionBComplete = userData.collegeGoals && 
                                           Array.isArray(userData.collegeGoals) && 
                                           userData.collegeGoals.length > 0 &&
                                           userData.collegeGoals[0].desiredMajor && 
                                           userData.collegeGoals[0].desiredRegion && 
                                           userData.collegeGoals[0].targetCountry;
                    
                    // If both Section A and B are complete for students, redirect to dashboard
                    if (userData.role === 'student' && sectionAComplete && sectionBComplete) {
                        console.log('Student user data complete, redirecting to dashboard');
                        navigate('/dashboard-student');
                        return;
                    } else {
                        console.log('User data incomplete, showing onboarding');
                        console.log('Section A complete:', sectionAComplete);
                        console.log('Section B complete:', sectionBComplete);
                        console.log('User role:', userData.role);
                        // Stay on onboarding page to fill missing data
                    }
                }
            } catch (error) {
                console.error('Error checking user status:', error);
            }
        };

        checkUserStatus();
    }, [currentUser, navigate]);

    // Debug useEffect untuk check sectionB state
    useEffect(() => {
        console.log('SectionB state updated:', sectionB);
        console.log('Majors available:', majors.length);
        console.log('Countries available:', countries.length);
    }, [sectionB, majors, countries]);

    const handleSectionAChange = (field, value) => {
        setSectionA(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSectionBChange = (field, value) => {
        setSectionB(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSectionCChange = (requirementType, subType, value) => {
        setSectionC(prev => ({
            ...prev,
            [requirementType]: {
                ...prev[requirementType],
                [subType]: value
            }
        }));
    };

    const validateSectionA = () => {
        if (!sectionA.name.trim()) {
            setError('Name is required');
            return false;
        }
        if (!sectionA.role) {
            setError('Please select your role');
            return false;
        }
        setError('');
        return true;
    };

    const validateSectionB = () => {
        if (!sectionB.desiredMajor) {
            setError('Please select your desired major');
            return false;
        }
        if (!sectionB.desiredRegion) {
            setError('Please select your desired region');
            return false;
        }
        if (!sectionB.desiredCountry) {
            setError('Please select your desired country');
            return false;
        }
        setError('');
        return true;
    };

    const handleNext = async () => {
        if (currentSection === 1) {
            if (validateSectionA()) {
                // If parent role is selected, finish onboarding directly
                if (sectionA.role === 'parent') {
                    handleFinishParent();
                } else {
                    setCurrentSection(2);
                }
            }
        } else if (currentSection === 2) {
            if (validateSectionB()) {
                setCurrentSection(3);
            }
        }
    };

    const handleFinishParent = async () => {
        setLoading(true);
        setError('');
        
        try {
            // Save parent data to Firestore (only Section A data)
            const userRef = doc(db, 'users', currentUser.uid);
            
            const userData = {
                name: sectionA.name,
                phone: sectionA.phone,
                role: sectionA.role,
                email: currentUser.email,
                onboardingCompleted: true,
                createdAt: new Date(),
                updatedAt: new Date()
            };
            
            await setDoc(userRef, userData, { merge: true });
            
            // Navigate to parent dashboard
            navigate('/dashboard-parent');
            
        } catch (error) {
            console.error('Error saving parent data:', error);
            setError('Failed to save data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleFinish = async () => {
        setLoading(true);
        setError('');
        
        try {
            // Save all data to Firestore (for student users)
            const userRef = doc(db, 'users', currentUser.uid);
            
            const userData = {
                name: sectionA.name,
                phone: sectionA.phone,
                role: sectionA.role,
                email: currentUser.email, // Add email to mark user as existing
                collegeGoals: [{
                    desiredMajor: sectionB.desiredMajor,
                    desiredRegion: sectionB.desiredRegion,
                    targetCountry: sectionB.desiredCountry,
                    desiredDegree: "Bachelor's Degree" // Default value
                }],
                grade: sectionC,
                onboardingCompleted: true,
                createdAt: new Date(),
                updatedAt: new Date()
            };
            
            await setDoc(userRef, userData, { merge: true });
            
            // Navigate to student dashboard
            navigate('/dashboard-student');
            
        } catch (error) {
            console.error('Error saving user data:', error);
            setError('Failed to save data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const renderSectionA = () => (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <div className="flex justify-center mb-4">
                    <div className="p-4 bg-blue-100 rounded-full">
                        <FaUser className="text-3xl text-blue-600" />
                    </div>
                </div>
                <h2 className="text-3xl font-bold text-secondary mb-2">Tell us more about you</h2>
                <p className="text-gray-600">Let's get to know you better to personalize your experience</p>
            </div>

            <div className="space-y-4">
                {/* Name Input */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name *
                    </label>
                    <input
                        type="text"
                        value={sectionA.name}
                        onChange={(e) => handleSectionAChange('name', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter your full name"
                    />
                </div>

                {/* Phone Number Input */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Phone Number
                    </label>
                    <input
                        type="tel"
                        value={sectionA.phone}
                        onChange={(e) => handleSectionAChange('phone', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter your phone number"
                    />
                </div>

                {/* Role Selection */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        I am a *
                    </label>
                    <div className="flex gap-4">
                        <label className={`flex-1 flex items-center justify-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                            sectionA.role === 'student' 
                                ? 'border-blue-500 bg-blue-50 text-blue-700' 
                                : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                        }`}>
                            <input
                                type="radio"
                                value="student"
                                checked={sectionA.role === 'student'}
                                onChange={(e) => handleSectionAChange('role', e.target.value)}
                                className="sr-only"
                            />
                            <FaUser className="w-5 h-5" />
                            <span className="font-medium">Student</span>
                        </label>
                        
                        <label className={`flex-1 flex items-center justify-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                            sectionA.role === 'parent' 
                                ? 'border-blue-500 bg-blue-50 text-blue-700' 
                                : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                        }`}>
                            <input
                                type="radio"
                                value="parent"
                                checked={sectionA.role === 'parent'}
                                onChange={(e) => handleSectionAChange('role', e.target.value)}
                                className="sr-only"
                            />
                            <FaUser className="w-5 h-5" />
                            <span className="font-medium">Parent</span>
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderSectionB = () => (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <div className="flex justify-center mb-4">
                    <div className="p-4 bg-green-100 rounded-full">
                        <FaGraduationCap className="text-3xl text-green-600" />
                    </div>
                </div>
                <h2 className="text-3xl font-bold text-gray-800 mb-2">Help us find out what you want most</h2>
                <p className="text-gray-600">Tell us about your academic preferences and goals</p>
                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-700">
                        <strong>Almost done!</strong> After this section, you can start using the platform or optionally add your grade information.
                    </p>
                </div>
            </div>

            <div className="space-y-4">
                {/* Desired Major */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Desired Major *
                    </label>
                    <select
                        value={sectionB.desiredMajor}
                        onChange={(e) => handleSectionBChange('desiredMajor', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    >
                        <option value="">Select your desired major</option>
                        {majors.map((major, index) => {
                            const optionValue = typeof major === 'object' ? major.name : major;
                            const isSelected = sectionB.desiredMajor === optionValue;
                            if (isSelected) {
                                console.log('Found matching major option:', optionValue);
                            }
                            return (
                                <option key={index} value={optionValue}>
                                    {optionValue}
                                </option>
                            );
                        })}
                    </select>
                </div>

                {/* Desired Region */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Desired Region *
                    </label>
                    <select
                        value={sectionB.desiredRegion}
                        onChange={(e) => handleSectionBChange('desiredRegion', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    >
                        <option value="">Select your desired region</option>
                        {regions.map((region, index) => (
                            <option key={index} value={region}>
                                {region}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Desired Country */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Desired Country *
                    </label>
                    <select
                        value={sectionB.desiredCountry}
                        onChange={(e) => handleSectionBChange('desiredCountry', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    >
                        <option value="">Select your desired country</option>
                        {countries.map((country, index) => (
                            <option key={index} value={typeof country === 'object' ? country.name : country}>
                                {typeof country === 'object' ? country.name : country}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
        </div>
    );

    const renderSectionC = () => (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <div className="flex justify-center mb-4">
                    <div className="p-4 bg-purple-100 rounded-full">
                        <FaClipboardList className="text-3xl text-purple-600" />
                    </div>
                </div>
                <h2 className="text-3xl font-bold text-gray-800 mb-2">Grade</h2>
                <p className="text-gray-600">Share your academic achievements (Optional)</p>
                <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-700">
                        <strong>Note:</strong> This information is optional. You can skip any fields you don't want to fill or come back later to complete them.
                    </p>
                </div>
            </div>

            <div className="space-y-6">
                {requirements.map((requirement, reqIndex) => (
                    <div key={reqIndex} className="p-4 border border-gray-200 rounded-lg">
                        <h3 className="text-lg font-medium text-gray-800 mb-4">
                            {typeof requirement === 'object' ? requirement.name : requirement}
                        </h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Input field for the main requirement item (e.g., GPA) */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    {typeof requirement === 'object' ? requirement.name : requirement}
                                </label>
                                <input
                                    type="text"
                                    value={sectionC[typeof requirement === 'object' ? requirement.name : requirement]?.value || ''}
                                    onChange={(e) => handleSectionCChange(
                                        typeof requirement === 'object' ? requirement.name : requirement, 
                                        'value', 
                                        e.target.value
                                    )}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                                    placeholder={`Enter your ${(typeof requirement === 'object' ? requirement.name : requirement).toLowerCase()}`}
                                />
                            </div>
                            
                            {/* Input fields for sub-items if they exist */}
                            {requirement.subItems && requirement.subItems.map((subItem, subIndex) => (
                                <div key={subIndex}>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        {typeof subItem === 'object' ? subItem.name : subItem}
                                    </label>
                                    <input
                                        type="text"
                                        value={sectionC[typeof requirement === 'object' ? requirement.name : requirement]?.[typeof subItem === 'object' ? subItem.name : subItem] || ''}
                                        onChange={(e) => handleSectionCChange(
                                            typeof requirement === 'object' ? requirement.name : requirement, 
                                            typeof subItem === 'object' ? subItem.name : subItem, 
                                            e.target.value
                                        )}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                                        placeholder={`Enter your ${(typeof subItem === 'object' ? subItem.name : subItem).toLowerCase()}`}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
                
                {requirements.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                        <p>No grade requirements available at the moment.</p>
                    </div>
                )}
            </div>
        </div>
    );

    const renderProgressBar = () => (
        <div className="mb-8">
            <div className="flex items-center justify-center mb-4">
                {[1, 2, 3].map((step) => (
                    <div key={step} className="flex items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-medium ${
                            currentSection >= step
                                ? 'bg-blue-500 text-white'
                                : 'bg-gray-200 text-gray-600'
                        }`}>
                            {step}
                        </div>
                        {step < 3 && (
                            <div className={`w-16 h-1 mx-2 ${
                                currentSection > step ? 'bg-blue-500' : 'bg-gray-200'
                            }`} />
                        )}
                    </div>
                ))}
            </div>
            <div className="text-center text-sm text-gray-600">
                Step {currentSection} of 3
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-8">
            <div className="container mx-auto px-6 max-w-2xl">
                {renderProgressBar()}
                
                <div className="bg-white rounded-2xl shadow-xl p-8">
                    {error && (
                        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                            {error}
                        </div>
                    )}

                    {currentSection === 1 && renderSectionA()}
                    {currentSection === 2 && renderSectionB()}
                    {currentSection === 3 && renderSectionC()}

                    <div className="flex justify-between mt-8 pt-6">
                        {currentSection > 1 && (
                            <button
                                onClick={() => setCurrentSection(currentSection - 1)}
                                className="px-6 py-3 text-gray-600 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                            >
                                Previous
                            </button>
                        )}
                        
                        <div className="ml-auto">
                            {currentSection < 3 ? (
                                <button
                                    onClick={handleNext}
                                    disabled={loading}
                                    className="cursor-pointer flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                                >
                                    {currentSection === 1 && sectionA.role === 'parent' 
                                        ? (loading ? 'Starting...' : 'Start your journey!') 
                                        : currentSection === 2 
                                        ? 'Add Grades (Optional)' 
                                        : 'Next'
                                    }
                                    {currentSection === 1 && sectionA.role === 'parent' ? <FaRocket /> : <FaArrowRight />}
                                </button>
                            ) : (
                                <button
                                    onClick={handleFinish}
                                    disabled={loading}
                                    className="cursor-pointer flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all disabled:opacity-50"
                                >
                                    {loading ? 'Starting...' : 'Start your journey!'}
                                    <FaRocket />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OnboardingPage;
