import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, setDoc, collection, getDocs, query, where, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { sendUniversityShareNotification } from '../services/NotificationService';
import { FiArrowLeft, FiStar, FiMapPin, FiDollarSign, FiBookOpen, FiUsers, FiGlobe, FiExternalLink, FiAward, FiClock, FiFileText, FiCheck, FiX, FiTag, FiInfo, FiChevronDown, FiChevronRight } from 'react-icons/fi';
import { BiCrown, BiBook, BiAbacus, BiCertification } from 'react-icons/bi';
import { FaGraduationCap, FaUniversity, FaBullhorn, FaBookmark, FaShare } from 'react-icons/fa';
import IfErrorImg from "../assets/images/universities/iferror.png";
import { useActivityLogger } from '../hooks/useActivityLogger';
import { useBookmark } from '../hooks/useBookmark';

const UniversityProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const { logProfileView } = useActivityLogger();
    const { toggleUniversityBookmark, checkUniversityBookmark, toggleMajorBookmark, checkMajorBookmark, loading: bookmarkLoading } = useBookmark();
    const [university, setUniversity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [imageError, setImageError] = useState(false);
    const [isBookmarked, setIsBookmarked] = useState(false);
    const [hasApplied, setHasApplied] = useState(false);
    const [applyLoading, setApplyLoading] = useState(false);
    const [showSuccessMessage, setShowSuccessMessage] = useState(false);
    const [showErrorMessage, setShowErrorMessage] = useState('');
    const [connectedChildren, setConnectedChildren] = useState([]);
    const [shareLoading, setShareLoading] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const [userRole, setUserRole] = useState(null);
    const [selectedMajor, setSelectedMajor] = useState(null);
    const [showMajorModal, setShowMajorModal] = useState(false);
    const [selectedProgram, setSelectedProgram] = useState(null);
    const [showProgramModal, setShowProgramModal] = useState(false);
    const [relatedScholarships, setRelatedScholarships] = useState([]);
    const [scholarshipsLoading, setScholarshipsLoading] = useState(false);
    
    // New state for dropdown functionality with timeout handling
    const [showFacultyDropdown, setShowFacultyDropdown] = useState(false);
    const [showProgramsDropdown, setShowProgramsDropdown] = useState(false);
    const [selectedMajorDetails, setSelectedMajorDetails] = useState(null);
    const [showMajorDetails, setShowMajorDetails] = useState(false);
    const [showMajorsDropdown, setShowMajorsDropdown] = useState(false);
    const [hoveredFacultyData, setHoveredFacultyData] = useState(null);
    const [hoveredFacultyIndex, setHoveredFacultyIndex] = useState(null); // Track which faculty item is hovered
    
    // New state for programs dropdown with hover functionality
    const [showProgramDetailsDropdown, setShowProgramDetailsDropdown] = useState(false);
    const [hoveredProgramData, setHoveredProgramData] = useState(null);
    const [hoveredProgramIndex, setHoveredProgramIndex] = useState(null);
    const [selectedProgramDetails, setSelectedProgramDetails] = useState(null);
    const [showProgramDetails, setShowProgramDetails] = useState(false);
    const [isMajorBookmarked, setIsMajorBookmarked] = useState(false);
    
    // Timeout refs for managing hover delays
    const facultyTimeoutRef = useRef(null);
    const programsTimeoutRef = useRef(null);
    const majorsTimeoutRef = useRef(null);
    const programDetailsTimeoutRef = useRef(null);

    // Helper functions for dropdown management with delays
    const handleFacultyMouseEnter = () => {
        if (facultyTimeoutRef.current) {
            clearTimeout(facultyTimeoutRef.current);
        }
        setShowFacultyDropdown(true);
    };

    const handleFacultyMouseLeave = () => {
        facultyTimeoutRef.current = setTimeout(() => {
            // Only hide if majors dropdown is also not being hovered
            if (!showMajorsDropdown) {
                setShowFacultyDropdown(false);
                setShowMajorsDropdown(false);
                setHoveredFacultyData(null);
                setHoveredFacultyIndex(null);
            }
        }, 300); // Longer delay to allow moving to majors dropdown
    };

    const handleProgramsMouseEnter = () => {
        if (programsTimeoutRef.current) {
            clearTimeout(programsTimeoutRef.current);
        }
        setShowProgramsDropdown(true);
    };

    const handleProgramsMouseLeave = () => {
        programsTimeoutRef.current = setTimeout(() => {
            setShowProgramsDropdown(false);
        }, 150); // 150ms delay before hiding
    };

    const handleMajorsMouseEnter = () => {
        if (majorsTimeoutRef.current) {
            clearTimeout(majorsTimeoutRef.current);
        }
        if (facultyTimeoutRef.current) {
            clearTimeout(facultyTimeoutRef.current);
        }
        // Keep both faculty and majors dropdown open
        setShowFacultyDropdown(true);
        setShowMajorsDropdown(true);
    };

    const handleMajorsMouseLeave = () => {
        majorsTimeoutRef.current = setTimeout(() => {
            // Hide both dropdowns when leaving majors area
            setShowFacultyDropdown(false);
            setShowMajorsDropdown(false);
            setHoveredFacultyData(null);
            setHoveredFacultyIndex(null);
        }, 150); // 150ms delay before hiding
    };

    // Unified handlers for faculty items that show majors
    const handleFacultyItemMouseEnter = (facultyData, index) => {
        // Clear any existing timeouts
        if (majorsTimeoutRef.current) {
            clearTimeout(majorsTimeoutRef.current);
        }
        if (facultyTimeoutRef.current) {
            clearTimeout(facultyTimeoutRef.current);
        }
        
        // Set the hovered faculty and show majors
        setHoveredFacultyData(facultyData);
        setHoveredFacultyIndex(index);
        setShowMajorsDropdown(true);
        setShowFacultyDropdown(true);
    };

    const handleFacultyItemMouseLeave = () => {
        // Use a longer timeout to allow moving to majors dropdown
        majorsTimeoutRef.current = setTimeout(() => {
            setShowMajorsDropdown(false);
            setHoveredFacultyData(null);
            setHoveredFacultyIndex(null);
        }, 300); // Longer delay for smoother transition
    };

    // Handlers for program details dropdown (similar to faculty/majors)
    const handleProgramDetailsMouseEnter = () => {
        if (programDetailsTimeoutRef.current) {
            clearTimeout(programDetailsTimeoutRef.current);
        }
        if (programsTimeoutRef.current) {
            clearTimeout(programsTimeoutRef.current);
        }
        // Keep both programs and program details dropdown open
        setShowProgramsDropdown(true);
        setShowProgramDetailsDropdown(true);
    };

    const handleProgramDetailsMouseLeave = () => {
        programDetailsTimeoutRef.current = setTimeout(() => {
            // Hide both dropdowns when leaving program details area
            setShowProgramsDropdown(false);
            setShowProgramDetailsDropdown(false);
            setHoveredProgramData(null);
            setHoveredProgramIndex(null);
        }, 150); // 150ms delay before hiding
    };

    // Unified handlers for program items that show details
    const handleProgramItemMouseEnter = (programData, index) => {
        // Clear any existing timeouts
        if (programDetailsTimeoutRef.current) {
            clearTimeout(programDetailsTimeoutRef.current);
        }
        if (programsTimeoutRef.current) {
            clearTimeout(programsTimeoutRef.current);
        }
        
        // Set the hovered program and show details
        setHoveredProgramData(programData);
        setHoveredProgramIndex(index);
        setShowProgramDetailsDropdown(true);
        setShowProgramsDropdown(true);
    };

    const handleProgramItemMouseLeave = () => {
        // Use a longer timeout to allow moving to program details dropdown
        programDetailsTimeoutRef.current = setTimeout(() => {
            setShowProgramDetailsDropdown(false);
            setHoveredProgramData(null);
            setHoveredProgramIndex(null);
        }, 300); // Longer delay for smoother transition
    };

    // Click outside to close dropdowns
    useEffect(() => {
        const handleClickOutside = (event) => {
            // Check if click is outside dropdown areas
            const dropdownElements = document.querySelectorAll('[data-dropdown]');
            let isClickInside = false;
            
            dropdownElements.forEach(element => {
                if (element.contains(event.target)) {
                    isClickInside = true;
                }
            });
            
            if (!isClickInside) {
                setShowFacultyDropdown(false);
                setShowProgramsDropdown(false);
                setShowMajorsDropdown(false);
                setShowProgramDetailsDropdown(false);
                setHoveredFacultyData(null);
                setHoveredFacultyIndex(null);
                setHoveredProgramData(null);
                setHoveredProgramIndex(null);
                
                // Clear all timeouts
                if (facultyTimeoutRef.current) clearTimeout(facultyTimeoutRef.current);
                if (programsTimeoutRef.current) clearTimeout(programsTimeoutRef.current);
                if (majorsTimeoutRef.current) clearTimeout(majorsTimeoutRef.current);
                if (programDetailsTimeoutRef.current) clearTimeout(programDetailsTimeoutRef.current);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    useEffect(() => {
        const fetchUniversity = async () => {
            try {
                setLoading(true);
                const universityDoc = await getDoc(doc(db, 'universities', id));
                
                if (universityDoc.exists()) {
                    const universityData = {
                        id: universityDoc.id,
                        ...universityDoc.data()
                    };
                    setUniversity(universityData);
                    
                    // Log profile view activity
                    logProfileView(id, 'university');
                    
                    // Check bookmark status
                    const bookmarkStatus = await checkUniversityBookmark(id);
                    setIsBookmarked(bookmarkStatus);
                    
                    // Check application status from subcollection
                    if (currentUser) {
                        const applicationDoc = await getDoc(doc(db, 'users', currentUser.uid, 'applicationStatus', id));
                        setHasApplied(applicationDoc.exists());
                    }
                } else {
                    setError('University not found');
                }
            } catch (err) {
                console.error('Error fetching university:', err);
                setError('Failed to load university data');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchUniversity();
        }

        // Cleanup function to clear timeouts
        return () => {
            if (facultyTimeoutRef.current) {
                clearTimeout(facultyTimeoutRef.current);
            }
            if (programsTimeoutRef.current) {
                clearTimeout(programsTimeoutRef.current);
            }
            if (majorsTimeoutRef.current) {
                clearTimeout(majorsTimeoutRef.current);
            }
        };
    }, [id, logProfileView, checkUniversityBookmark, currentUser]);

    // Load connected children for parents
    useEffect(() => {
        const loadConnectedChildren = async () => {
            if (!currentUser) return;
            
            try {
                // Check if current user is a parent by checking their role
                const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
                if (!userDoc.exists()) return;
                
                const userData = userDoc.data();
                setUserRole(userData.role);
                
                if (userData.role !== 'parent') return;

                // Get connected children from parentchildconnection collection
                const connectionsRef = collection(db, 'parentchildconnection');
                const q = query(
                    connectionsRef,
                    where('parentId', '==', currentUser.uid),
                    where('status', '==', 'accept'),
                    where('isActive', '==', true)
                );
                
                const snapshot = await getDocs(q);
                const children = [];
                
                for (const connectionDoc of snapshot.docs) {
                    const connection = connectionDoc.data();
                    // Get student details
                    const studentDoc = await getDoc(doc(db, 'users', connection.studentId));
                    if (studentDoc.exists()) {
                        children.push({
                            id: connection.studentId,
                            connectionId: connectionDoc.id,
                            name: studentDoc.data().name || studentDoc.data().email,
                            email: studentDoc.data().email
                        });
                    }
                }
                
                setConnectedChildren(children);
            } catch (error) {
                console.error('Error loading connected children:', error);
            }
        };

        loadConnectedChildren();
    }, [currentUser]);

    // Load related scholarships
    useEffect(() => {
        const fetchRelatedScholarships = async () => {
            if (!university || !id) return;
            
            try {
                setScholarshipsLoading(true);
                const scholarshipsRef = collection(db, 'scholarships');
                const scholarshipsSnapshot = await getDocs(scholarshipsRef);
                
                const scholarshipsData = [];
                scholarshipsSnapshot.docs.forEach(doc => {
                    const scholarship = { id: doc.id, ...doc.data() };
                    
                    console.log('Checking scholarship:', scholarship.name, 'for university ID:', id);
                    
                    // Check different formats of university references
                    let isUniversityMatch = false;
                    
                    // New format: universities array of objects
                    if (scholarship.universities && Array.isArray(scholarship.universities)) {
                        isUniversityMatch = scholarship.universities.some(uni => 
                            uni.universityId === id || uni.universityId === id.toString()
                        );
                        console.log('New format check:', isUniversityMatch, scholarship.universities);
                    }
                    
                    // Old format: single university field
                    if (!isUniversityMatch && scholarship.university) {
                        isUniversityMatch = scholarship.university === id || scholarship.university === id.toString();
                        console.log('Old format check:', isUniversityMatch, scholarship.university);
                    }
                    
                    // Legacy format: universities array of strings
                    if (!isUniversityMatch && scholarship.universities && Array.isArray(scholarship.universities)) {
                        isUniversityMatch = scholarship.universities.includes(id) || scholarship.universities.includes(id.toString());
                        console.log('Legacy format check:', isUniversityMatch);
                    }
                    
                    if (isUniversityMatch) {
                        console.log('✅ Adding scholarship:', scholarship.name);
                        scholarshipsData.push(scholarship);
                    }
                });
                
                console.log('Total related scholarships found:', scholarshipsData.length);
                setRelatedScholarships(scholarshipsData);
            } catch (error) {
                console.error('Error fetching related scholarships:', error);
                setRelatedScholarships([]);
            } finally {
                setScholarshipsLoading(false);
            }
        };

        fetchRelatedScholarships();
    }, [university, id]);

    // Check major bookmark status when selectedMajorDetails changes
    useEffect(() => {
        const checkMajorBookmarkStatus = async () => {
            if (currentUser && selectedMajorDetails && id) {
                try {
                    const bookmarkStatus = await checkMajorBookmark(id, selectedMajorDetails.name);
                    setIsMajorBookmarked(bookmarkStatus);
                } catch (error) {
                    console.error('Error checking major bookmark status:', error);
                }
            }
        };

        checkMajorBookmarkStatus();
    }, [currentUser, selectedMajorDetails, id, checkMajorBookmark]);

    // Handle share university to child
    const handleShareToChild = async (child) => {
        if (!university || !currentUser) {
            console.error('❌ Missing required data:', { university: !!university, currentUser: !!currentUser });
            return;
        }

        // Validate child object
        if (!child || !child.id || !child.connectionId) {
            console.error('❌ Invalid child object:', child);
            setShowErrorMessage('Error: Invalid child data. Please try again.');
            setTimeout(() => setShowErrorMessage(''), 3000);
            return;
        }

        // Validate university object
        if (!university.id || !university.name) {
            console.error('❌ Invalid university object:', university);
            setShowErrorMessage('Error: Invalid university data. Please try again.');
            setTimeout(() => setShowErrorMessage(''), 3000);
            return;
        }
        
        try {
            setShareLoading(true);
            console.log('🔄 Starting university share process...', {
                universityId: university.id,
                universityName: university.name,
                childId: child.id,
                childName: child.name,
                connectionId: child.connectionId,
                parentId: currentUser.uid
            });
            
            // Update the parentchildconnection document to add this university to universitiesSharing array
            const connectionRef = doc(db, 'parentchildconnection', child.connectionId);
            const connectionDoc = await getDoc(connectionRef);
            
            if (connectionDoc.exists()) {
                const connectionData = connectionDoc.data();
                const currentSharing = connectionData.universitiesSharing || [];
                
                // Check if university is already shared
                if (!currentSharing.includes(university.id)) {
                    const updatedSharing = [...currentSharing, university.id];
                    
                    await updateDoc(connectionRef, {
                        universitiesSharing: updatedSharing,
                        updatedAt: serverTimestamp()
                    });
                    
                    console.log('✅ University added to sharing list:', university.id);
                } else {
                    console.log('ℹ️ University already shared with this child');
                    setShowSuccessMessage(`🏫 University "${university.name}" is already shared with ${child.name}`);
                    setShowShareModal(false);
                    setTimeout(() => setShowSuccessMessage(''), 4000);
                    return;
                }
            } else {
                console.error('❌ Connection document not found:', child.connectionId);
                throw new Error('Connection not found');
            }
            
            // Get parent name
            const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
            const parentName = userDoc.exists() ? (userDoc.data().name || userDoc.data().email) : 'Parent';
            
            console.log('📤 Sending university notification...', {
                parentId: currentUser.uid,
                studentId: child.id,
                parentName: parentName,
                university: {
                    id: university.id,
                    name: university.name,
                    country: university.country
                }
            });
            
            // Send notification to child
            await sendUniversityShareNotification(
                currentUser.uid,
                child.id,
                parentName,
                university
            );
            
            console.log('✅ University notification sent successfully');
            setShowSuccessMessage(`🏫 University "${university.name}" shared successfully with ${child.name}!`);
            setShowShareModal(false);
            setTimeout(() => setShowSuccessMessage(''), 4000);
            
        } catch (error) {
            console.error('❌ Error sharing university:', error);
            console.error('❌ Error details:', {
                message: error.message,
                code: error.code,
                stack: error.stack
            });
            setShowErrorMessage('Failed to share university. Please try again. Error: ' + error.message);
            setTimeout(() => setShowErrorMessage(''), 4000);
        } finally {
            setShareLoading(false);
        }
    };

    // Handle bookmark toggle
    const handleBookmarkToggle = async () => {
        if (!university) return;
        
        try {
            const newBookmarkStatus = await toggleUniversityBookmark(university);
            setIsBookmarked(newBookmarkStatus);
            
            // Show feedback to user
            if (newBookmarkStatus) {
                console.log('University bookmarked successfully');
            } else {
                console.log('University bookmark removed');
            }
        } catch (error) {
            console.error('Error toggling bookmark:', error);
        }
    };

    // Handle major bookmark toggle
    const handleMajorBookmarkToggle = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (!selectedMajorDetails || !university) return;
        
        try {
            const majorBookmarkData = {
                majorId: `${id}_${selectedMajorDetails.name}`, // Create unique ID
                majorName: selectedMajorDetails.name,
                universityId: id,
                universityName: university.name,
                country: university.country,
                majorCategory: selectedMajorDetails.majorCategory || null,
                ranking: selectedMajorDetails.ranking || 'N/A',
                tuitionFee: selectedMajorDetails.tuitionFee || null,
                description: selectedMajorDetails.description || null,
                url: selectedMajorDetails.url || null,
                bookmarkedAt: new Date().toISOString()
            };
            
            console.log('Attempting to toggle major bookmark with data:', majorBookmarkData);
            
            const newBookmarkStatus = await toggleMajorBookmark(majorBookmarkData);
            setIsMajorBookmarked(newBookmarkStatus);
            
            // Show feedback to user
            if (newBookmarkStatus) {
                console.log('Major bookmarked successfully');
            } else {
                console.log('Major bookmark removed');
            }
        } catch (error) {
            console.error('Error toggling major bookmark:', error);
        }
    };

    // Handle already applied
    const handleAlreadyApply = async () => {
        if (!currentUser || !university) {
            setShowErrorMessage('Please sign in to track your applications');
            setTimeout(() => {
                setShowErrorMessage('');
            }, 3000);
            return;
        }

        try {
            setApplyLoading(true);
            
            // Save to subcollection users > userid > applicationStatus > universityid
            const applicationRef = doc(db, 'users', currentUser.uid, 'applicationStatus', id);
            const applicationData = {
                universityId: id,
                universityName: university.name,
                universityCountry: university.country || '',
                universityImage: university.image || '',
                appliedAt: new Date(),
                status: 'applied'
            };
            
            await setDoc(applicationRef, applicationData);
            
            setHasApplied(true);
            setShowSuccessMessage(true);
            
            // Hide success message after 3 seconds
            setTimeout(() => {
                setShowSuccessMessage(false);
            }, 3000);
        } catch (error) {
            console.error('Error saving application status:', error);
            setShowErrorMessage('Failed to save application status. Please try again.');
            setTimeout(() => {
                setShowErrorMessage('');
            }, 3000);
        } finally {
            setApplyLoading(false);
        }
    };

    const formatMajors = (majors) => {
        if (!majors || !Array.isArray(majors)) return [];
        
        // Handle new format: array of {majorName, majorRanking, majorRequirements, majorUrl}
        if (majors.length > 0 && typeof majors[0] === 'object' && majors[0].majorName) {
            return majors.map(major => ({
                name: major.majorName,
                ranking: major.majorRanking || 'N/A',
                requirements: major.majorRequirements || [],
                url: major.majorUrl || null,
                category: major.majorCategory || null,
                description: major.majorDescription || null,
                tuitionFee: major.majorTuitionFee || null,
                programs: major.majorPrograms || []
            }));
        }
        
        // Handle old format: array of strings
        return majors.map(major => ({ 
            name: major, 
            ranking: 'N/A',
            requirements: [],
            url: null,
            category: null,
            description: null,
            tuitionFee: null,
            programs: []
        }));
    };

    const formatPrograms = (programs) => {
        if (!programs || !Array.isArray(programs)) return [];
        return programs;
    };

    // Function to get all major programs from university majors
    const getMajorPrograms = (majors) => {
        if (!majors || !Array.isArray(majors)) return [];
        
        const programsMap = new Map();
        
        majors.forEach(major => {
            if (typeof major === 'object' && major.majorPrograms && Array.isArray(major.majorPrograms)) {
                major.majorPrograms.forEach(program => {
                    if (!programsMap.has(program)) {
                        programsMap.set(program, []);
                    }
                    programsMap.get(program).push({
                        name: major.majorName,
                        majorCategory: major.majorCategory || null, // Changed from 'category' to 'majorCategory'
                        ranking: major.majorRanking || 'N/A',
                        requirements: major.majorRequirements || [],
                        url: major.majorUrl || null,
                        description: major.majorDescription || null,
                        tuitionFee: major.majorTuitionFee || null,
                        programs: major.majorPrograms || []
                    });
                });
            }
        });
        
        return Array.from(programsMap.entries()).map(([program, relatedMajors]) => ({
            program,
            relatedMajors
        }));
    };

    // Function to get faculties from majors
    const getFaculties = (majors) => {
        if (!majors || !Array.isArray(majors)) return [];
        
        const facultiesMap = new Map();
        
        majors.forEach(major => {
            const category = major.majorCategory || 'Other';
            if (!facultiesMap.has(category)) {
                facultiesMap.set(category, []);
            }
            facultiesMap.get(category).push({
                name: major.majorName,
                majorCategory: major.majorCategory || category, // Include majorCategory
                ranking: major.majorRanking || 'N/A',
                requirements: major.majorRequirements || [],
                url: major.majorUrl || null,
                description: major.majorDescription || null,
                tuitionFee: major.majorTuitionFee || null,
                programs: major.majorPrograms || []
            });
        });
        
        return Array.from(facultiesMap.entries()).map(([faculty, majors]) => ({
            faculty,
            majors
        }));
    };

    // Function to handle major click from faculty dropdown
    const handleMajorFromFacultyClick = (major) => {
        setSelectedMajorDetails(major);
        setShowMajorDetails(true);
        setShowFacultyDropdown(false);
    };

    // Function to handle program click from programs dropdown  
    const handleProgramFromDropdownClick = (program) => {
        setSelectedProgramDetails(program);
        setShowProgramDetails(true);
        setShowProgramsDropdown(false);
        setShowProgramDetailsDropdown(false);
    };

    // Function to handle program click
    const handleProgramClick = (programData) => {
        setSelectedProgram(programData);
        setShowProgramModal(true);
    };

    const formatRequirements = (requirements) => {
        if (!requirements) return [];
        
        if (Array.isArray(requirements)) {
            return requirements.map(req => {
                if (typeof req === 'object') {
                    return `${req.requirementName}: ${req.requirementValue}`;
                }
                return req;
            });
        }
        
        return [requirements];
    };

    const formatCurrency = (amount) => {
        if (!amount) return 'Not specified';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
                {/* Navigation Skeleton */}
                <div className="bg-white shadow-sm">
                    <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-4">
                        <div className="flex items-center gap-2 animate-pulse">
                            <div className="w-5 h-5 bg-gray-200 rounded"></div>
                            <div className="w-40 h-4 bg-gray-200 rounded"></div>
                        </div>
                    </div>
                </div>

                {/* Hero Section Skeleton */}
                <div className="bg-gray-50">
                    <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-16">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-pulse">
                            {/* Image Skeleton */}
                            <div className="lg:col-span-1">
                                <div className="aspect-square rounded-2xl bg-gray-200"></div>
                            </div>

                            {/* Content Skeleton */}
                            <div className="lg:col-span-2 flex flex-col justify-center">
                                <div className="space-y-6">
                                    <div>
                                        <div className="h-10 bg-gray-200 rounded w-3/4 mb-4"></div>
                                        <div className="flex items-center gap-2 mb-4">
                                            <div className="w-6 h-6 bg-gray-200 rounded"></div>
                                            <div className="h-6 bg-gray-200 rounded w-32"></div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-4">
                                        <div className="h-10 bg-gray-200 rounded-full w-32"></div>
                                        <div className="h-10 bg-gray-200 rounded-full w-40"></div>
                                    </div>

                                    <div className="space-y-2">
                                        <div className="h-5 bg-gray-200 rounded w-full"></div>
                                        <div className="h-5 bg-gray-200 rounded w-5/6"></div>
                                        <div className="h-5 bg-gray-200 rounded w-4/6"></div>
                                    </div>

                                    <div className="flex flex-wrap gap-4 pt-4">
                                        <div className="h-12 bg-gray-200 rounded-lg w-40"></div>
                                        <div className="h-12 bg-gray-200 rounded-lg w-32"></div>
                                        <div className="h-12 bg-gray-200 rounded-lg w-36"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Section Skeleton */}
                <div className="bg-white border-b border-gray-50">
                    <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-8">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 animate-pulse">
                            {[...Array(4)].map((_, index) => (
                                <div key={index} className="text-center">
                                    <div className="h-8 bg-gray-200 rounded w-16 mx-auto mb-2"></div>
                                    <div className="h-4 bg-gray-200 rounded w-20 mx-auto"></div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Content Section Skeleton */}
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-12">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-pulse">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-8">
                            <div className="bg-white rounded-2xl p-8 border border-gray2nd">
                                <div className="h-6 bg-gray-200 rounded w-1/2 mb-6"></div>
                                <div className="space-y-4">
                                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                                    <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                                    <div className="h-4 bg-gray-200 rounded w-4/6"></div>
                                </div>
                            </div>
                        </div>

                        {/* Sidebar */}
                        <div className="lg:col-span-1 space-y-6">
                            <div className="bg-white rounded-2xl p-6 border border-gray2nd">
                                <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
                                <div className="space-y-4">
                                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">{error}</h2>
                    <button
                        onClick={() => navigate('/explore-colleges')}
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Back to Explore Colleges
                    </button>
                </div>
            </div>
        );
    }

    if (!university) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
            {/* Success Toast Notification */}
            {showSuccessMessage && (
                <div className="fixed top-20 right-6 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3 animate-pulse">
                    <FiCheck className="w-5 h-5" />
                    <span className="font-medium">{showSuccessMessage}</span>
                    <button 
                        onClick={() => setShowSuccessMessage('')}
                        className="ml-2 text-white hover:text-gray-200"
                    >
                        <FiX className="w-4 h-4" />
                    </button>
                </div>
            )}
            
            {/* Error Toast Notification */}
            {showErrorMessage && (
                <div className="fixed top-20 right-6 z-50 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3 animate-pulse">
                    <FiX className="w-5 h-5" />
                    <span className="font-medium">{showErrorMessage}</span>
                    <button 
                        onClick={() => setShowErrorMessage('')}
                        className="ml-2 text-white hover:text-gray-200"
                    >
                        <FiX className="w-4 h-4" />
                    </button>
                </div>
            )}
            
            {/* Header with back button */}
            <div className="bg-white shadow-sm">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-4">
                    <button
                        onClick={() => navigate('/explore-colleges')}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                        <FiArrowLeft className="w-5 h-5 text-black" />
                        <span className="font-medium text-black">Back to Explore Colleges</span>
                    </button>
                </div>
            </div>

            {/* Hero Section */}
            <div className="bg-gray-50 text-white">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-16">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* University Image */}
                        <div className="lg:col-span-1">
                            <div className="aspect-square rounded-2xl overflow-hidden bg-gray-200 shadow-2xl">
                                <img
                                    src={imageError ? IfErrorImg : (university.imageURL || university.image || IfErrorImg)}
                                    alt={university.name}
                                    className="w-full h-full object-cover"
                                    onError={() => setImageError(true)}
                                />
                            </div>
                        </div>

                        {/* University Info */}
                        <div className="lg:col-span-2 flex flex-col justify-center">
                            <div className="space-y-6">
                                <div>
                                    <h1 className="text-black text-4xl font-bold mb-4">
                                        {university.name}
                                    </h1>
                                    <div className="flex items-center gap-2 text-black mb-4">
                                        <FiMapPin className="w-6 h-6" />
                                        <span className="text-xl">{university.country}</span>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-4">
                                    <div className="flex items-center gap-2 bg-tertiary text-black px-4 py-2 rounded-full">
                                        <BiCrown className="w-6 h-6" />
                                        <span className="font-bold text-lg">
                                            Global Rank #{university.ranking}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 bg-tertiary text-black px-4 py-2 rounded-full">
                                        <FiDollarSign className="w-6 h-6" />
                                        <span className="font-bold text-lg">
                                            {formatCurrency(university.tuitionFee)} / year
                                        </span>
                                    </div>
                                </div>

                                <p className="text-black text-lg leading-relaxed max-w-3xl">
                                    {university.description || 'Discover excellence in education at this prestigious institution, committed to fostering innovation, research, and academic achievement.'}
                                </p>

                                <div className="flex flex-wrap gap-4 pt-4">
                                    <button 
                                        onClick={handleBookmarkToggle}
                                        disabled={bookmarkLoading}
                                        className={`flex items-center gap-2 px-8 py-3 rounded-lg font-bold text-lg cursor-pointer transition-colors ease duration-500 ${
                                            bookmarkLoading 
                                                ? 'bg-gray-400 text-white cursor-not-allowed' 
                                                : isBookmarked 
                                                    ? 'bg-red-600 text-white hover:bg-red-700' 
                                                    : 'bg-secondary text-white hover:bg-primary hover:text-secondary'
                                        }`}
                                    >
                                        <FaBookmark className={`w-5 h-5 ${bookmarkLoading ? 'animate-pulse' : ''}`} />
                                        {bookmarkLoading 
                                            ? 'Processing...' 
                                            : isBookmarked 
                                                ? 'Bookmarked' 
                                                : 'Bookmark University'
                                        }
                                    </button>
                                    
                                    {/* Show Apply buttons for students and admins */}
                                    {(!userRole || userRole === 'student' || userRole === 'admin') && (
                                        <>
                                            <button 
                                                onClick={() => {
                                                    if (university.webAddress) {
                                                        window.open(university.webAddress, '_blank');
                                                    } else {
                                                        alert('Web address not available for this university');
                                                    }
                                                }}
                                                className="border-2 border-secondary text-secondary px-8 py-3 rounded-lg font-bold text-lg cursor-pointer hover:bg-primary hover:text-secondary hover:border-primary transition-colors ease duration-500 flex items-center gap-2"
                                            >
                                                <FaBullhorn className="w-5 h-5" />
                                                Apply Now
                                            </button>
                                            {!hasApplied && (
                                                <button 
                                                    onClick={handleAlreadyApply}
                                                    disabled={applyLoading}
                                                    className={`flex items-center gap-2 px-8 py-3 rounded-lg font-bold text-lg cursor-pointer transition-colors ease duration-500 ${
                                                        applyLoading
                                                            ? 'bg-gray-400 text-white cursor-not-allowed'
                                                            : 'bg-green-600 text-white hover:bg-green-700'
                                                    }`}
                                                >
                                                    {/* <FiCheck className={`w-5 h-5 ${applyLoading ? 'animate-pulse' : ''}`} /> */}
                                                    {applyLoading ? 'Saving...' : 'Already Applied ?'}
                                                </button>
                                            )}
                                            {hasApplied && (
                                                <div className="flex items-center gap-2 px-8 py-3 rounded-lg font-bold text-lg bg-green-100 text-green-800 border-2 border-green-300">
                                                    <FiCheck className="w-5 h-5" />
                                                    Applied
                                                </div>
                                            )}
                                        </>
                                    )}
                                    
                                    {/* Share Button - Only show for parents with connected children */}
                                    {userRole === 'parent' && connectedChildren.length > 0 && (
                                        <button 
                                            onClick={() => setShowShareModal(true)}
                                            className="border-2 border-secondary text-secondary px-6 py-3 rounded-lg font-bold cursor-pointer hover:bg-primary hover:text-secondary hover:border-primary transition-colors ease duration-500 flex items-center gap-2"
                                        >
                                            <FaShare className="w-5 h-5" />
                                            Share to Child
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white border-b border-gray-50">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-black mb-2">#{university.ranking}</div>
                            <div className="text-black">World Ranking</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-black mb-2">{formatMajors(university.majors).length}</div>
                            <div className="text-black">Majors Available</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-black mb-2">{formatPrograms(university.programs).length}</div>
                            <div className="text-black">Programs Offered</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-black mb-2">{relatedScholarships.length || 0}</div>
                            <div className="text-black">Scholarships</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Detailed Information */}
            <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Academic Programs */}
                        <div className="bg-white rounded-2xl p-8 border border-gray2nd">
                            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                                <FaGraduationCap className="w-6 h-6 text-secondary" />
                                Academic Programs & Majors
                            </h2>
                            
                            {/* Filter Buttons Container with space for side-by-side dropdowns */}
                            <div className="relative flex gap-4 mb-6">
                                {/* Faculty Button */}
                                <div 
                                    className="relative"
                                    onMouseEnter={handleFacultyMouseEnter}
                                    onMouseLeave={handleFacultyMouseLeave}
                                >
                                    <button
                                        className="px-6 py-3 cursor-pointer bg-secondary text-white rounded-lg hover:bg-primary transition-colors duration-200 flex items-center gap-2 font-medium"
                                    >
                                        <FiBookOpen className="w-5 h-5" />
                                        Faculty
                                        <FiChevronDown className="w-4 h-4" />
                                    </button>
                                    
                                    {/* Faculty Dropdown */}
                                    {showFacultyDropdown && (
                                        <div 
                                            className="absolute top-full left-0 mt-1 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto"
                                            data-dropdown
                                            onMouseEnter={handleFacultyMouseEnter}
                                            onMouseLeave={handleFacultyMouseLeave}
                                        >
                                            {getFaculties(university.majors).map((facultyData, index) => (
                                                <div 
                                                    key={index} 
                                                    className="border-b border-gray-100 last:border-b-0"
                                                    onMouseEnter={() => handleFacultyItemMouseEnter(facultyData, index)}
                                                    onMouseLeave={handleFacultyItemMouseLeave}
                                                >
                                                    <div className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center justify-between">
                                                        <span className="font-medium text-gray-800">{facultyData.faculty}</span>
                                                        <div className="flex items-center gap-2">
                                                            {/* <span className="text-xs text-gray-500">({facultyData.majors.length})</span> */}
                                                            <FiChevronRight className="w-4 h-4" />
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Majors Dropdown - Positioned beside Faculty Dropdown */}
                                {showMajorsDropdown && hoveredFacultyData && hoveredFacultyIndex !== null && (
                                    <>
                                        {/* Extended hover area for seamless connection */}
                                        <div 
                                            className="absolute bg-transparent z-50"
                                            onMouseEnter={handleMajorsMouseEnter}
                                            onMouseLeave={handleMajorsMouseLeave}
                                            style={{
                                                top: `${60 + (hoveredFacultyIndex * 49)}px`,
                                                left: '320px', // Start directly after faculty dropdown with zero gap
                                                width: '320px', // Cover the entire majors dropdown width
                                                height: '200px', // Extended height to cover scroll area
                                            }}
                                        />
                                        
                                        <div 
                                            className="absolute bg-white border border-gray-200 rounded-lg shadow-lg z-60 max-h-96 overflow-y-auto w-80"
                                            data-dropdown
                                            onMouseEnter={handleMajorsMouseEnter}
                                            onMouseLeave={handleMajorsMouseLeave}
                                            style={{
                                                top: `${60 + (hoveredFacultyIndex * 49)}px`, // Dynamic positioning: 60px base + (index * ~49px per item including border)
                                                left: '320px', // Positioned directly after faculty dropdown with zero gap
                                            }}
                                        >
                                        {/* <div className="px-3 py-2 bg-blue-50 border-b border-blue-200">
                                            <span className="font-semibold text-blue-800 text-sm">{hoveredFacultyData.faculty} - Majors</span>
                                        </div> */}
                                        {hoveredFacultyData.majors.map((major, majorIndex) => (
                                            <div
                                                key={majorIndex}
                                                onClick={() => {
                                                    handleMajorFromFacultyClick(major);
                                                    setShowMajorsDropdown(false);
                                                    setShowFacultyDropdown(false);
                                                }}
                                                className="px-4 py-3 hover:bg-blue-50 cursor-pointer text-sm text-gray-700 border-b border-gray-100 last:border-b-0 transition-colors duration-150"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="font-medium">{major.name}</span>
                                                    {/* {major.ranking !== 'N/A' && (
                                                        <span className="text-xs text-blue-600 font-semibold">#{major.ranking}</span>
                                                    )} */}
                                                </div>
                                                {/* {major.description && (
                                                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">{major.description}</p>
                                                )} */}
                                            </div>
                                        ))}
                                    </div>
                                    </>
                                )}

                                {/* Programs Button */}
                                <div 
                                    className="relative"
                                    onMouseEnter={handleProgramsMouseEnter}
                                    onMouseLeave={handleProgramsMouseLeave}
                                >
                                    <button
                                        className="px-6 py-3 cursor-pointer bg-secondary text-white rounded-lg hover:bg-secondary hover:text-white transition-colors duration-200 flex items-center gap-2 font-medium"
                                    >
                                        <BiCertification className="w-5 h-5" />
                                        Programs
                                        <FiChevronDown className="w-4 h-4" />
                                    </button>
                                    
                                    {/* Programs Dropdown */}
                                    {showProgramsDropdown && (
                                        <div 
                                            className="absolute top-full left-0 mt-1 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto"
                                            data-dropdown
                                            onMouseEnter={handleProgramsMouseEnter}
                                            onMouseLeave={handleProgramsMouseLeave}
                                        >
                                            {getMajorPrograms(university.majors).map((programData, index) => (
                                                <div
                                                    key={index}
                                                    className="border-b border-gray-100 last:border-b-0"
                                                    onMouseEnter={() => handleProgramItemMouseEnter(programData, index)}
                                                    onMouseLeave={handleProgramItemMouseLeave}
                                                >
                                                    <div className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center justify-between">
                                                        <span className="font-medium text-gray-800">{programData.program}</span>
                                                        <div className="flex items-center gap-2">
                                                            {/* <span className="text-xs text-gray-500">({programData.relatedMajors?.length || 0})</span> */}
                                                            <FiChevronRight className="w-4 h-4" />
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Program Details Dropdown - Positioned beside Programs Dropdown */}
                                    {showProgramDetailsDropdown && hoveredProgramData && hoveredProgramIndex !== null && (
                                        <>
                                            {/* Extended hover area for seamless connection */}
                                            <div 
                                                className="absolute bg-transparent z-50"
                                                onMouseEnter={handleProgramDetailsMouseEnter}
                                                onMouseLeave={handleProgramDetailsMouseLeave}
                                                style={{
                                                    top: `${60 + (hoveredProgramIndex * 49)}px`,
                                                    left: '320px', // Start directly after programs dropdown with zero gap
                                                    width: '320px', // Cover the entire program details dropdown width
                                                    height: '200px', // Extended height to cover scroll area
                                                }}
                                            />
                                            
                                            <div 
                                                className="absolute bg-white border border-gray-200 rounded-lg shadow-lg z-60 max-h-96 overflow-y-auto w-80"
                                                data-dropdown
                                                onMouseEnter={handleProgramDetailsMouseEnter}
                                                onMouseLeave={handleProgramDetailsMouseLeave}
                                                style={{
                                                    top: `${60 + (hoveredProgramIndex * 49)}px`, // Dynamic positioning: 60px base + (index * ~49px per item including border)
                                                    left: '320px', // Positioned directly after programs dropdown with zero gap
                                                }}
                                            >
                                                {/* <div className="px-3 py-2 bg-green-50 border-b border-green-200">
                                                    <span className="font-semibold text-green-800 text-sm">{hoveredProgramData.program} - Details</span>
                                                </div> */}
                                                
                                                <div className="">
                                                    <div className="text-sm">
                                                        {hoveredProgramData.relatedMajors && hoveredProgramData.relatedMajors.length > 0 && (
                                                            <div>
                                                                {/* <div className="px-3 py-2 bg-green-50 border-b border-green-200">
                                                                    <span className="font-semibold text-green-800 text-sm">Related Majors ({hoveredProgramData.relatedMajors.length})</span>
                                                                </div> */}
                                                                {hoveredProgramData.relatedMajors.map((major, index) => (
                                                                    <div
                                                                        key={index}
                                                                        onClick={() => {
                                                                            setSelectedMajorDetails(major);
                                                                            setShowMajorDetails(true);
                                                                            setShowProgramsDropdown(false);
                                                                            setShowProgramDetailsDropdown(false);
                                                                        }}
                                                                        className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                                                                    >
                                                                        <div className="flex items-center justify-between">
                                                                            <span className="font-medium text-gray-800">{major.name}</span>
                                                                            {/* {major.ranking !== 'N/A' && (
                                                                                <span className="text-xs text-gray-500">#{major.ranking}</span>
                                                                            )} */}
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Major Details Section */}
                            {showMajorDetails && selectedMajorDetails && (
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-black">
                                                {selectedMajorDetails.name}
                                            </h3>

                                            {selectedMajorDetails.majorCategory && (
                                                <p className="text-blue-700 text-sm mt-1 font-medium">
                                                    {selectedMajorDetails.majorCategory}
                                                </p>
                                            )}
                                        </div>
                                        {/* Bookmark Button */}
                                        {currentUser && (
                                            <button 
                                                onClick={handleMajorBookmarkToggle}
                                                disabled={bookmarkLoading}
                                                type="button"
                                                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-colors ease duration-300 ${
                                                    bookmarkLoading 
                                                        ? 'bg-gray-400 text-white cursor-not-allowed' 
                                                        : isMajorBookmarked 
                                                            ? 'bg-red-600 text-white hover:bg-red-700 cursor-pointer' 
                                                            : 'bg-secondary text-white hover:bg-primary hover:text-secondary cursor-pointer'
                                                }`}
                                            >
                                                <FaBookmark className={`w-4 h-4 ${bookmarkLoading ? 'animate-pulse' : ''}`} />
                                                {bookmarkLoading 
                                                    ? 'Processing...' 
                                                    : isMajorBookmarked 
                                                        ? 'Bookmarked' 
                                                        : 'Bookmark'
                                                }
                                            </button>
                                        )}
                                        {/* <button
                                            onClick={() => setShowMajorDetails(false)}
                                            className="text-blue-600 hover:text-blue-800 p-1"
                                        >
                                            <FiX className="w-5 h-5" />
                                        </button> */}
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                        {selectedMajorDetails.ranking !== 'N/A' && (
                                            <div className="flex items-center gap-2">
                                                <FiStar className="w-4 h-4 text-yellow-500" />
                                                <strong>Ranking:</strong> #{selectedMajorDetails.ranking}
                                            </div>
                                        )}
                                        {selectedMajorDetails.tuitionFee && (
                                            <div className="flex items-center gap-2">
                                                <FiDollarSign className="w-4 h-4 text-green-500" />
                                                <strong>Tuition Fee:</strong> {selectedMajorDetails.tuitionFee}
                                            </div>
                                        )}
                                        {selectedMajorDetails.url && (
                                            <div className="flex items-center gap-2">
                                                <FiExternalLink className="w-4 h-4 text-blue-500" />
                                                <a 
                                                    href={selectedMajorDetails.url} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="text-blue-600 hover:text-blue-800 underline"
                                                >
                                                    Visit Website Major
                                                </a>
                                            </div>
                                        )}
                                    </div>
                                    
                                    {selectedMajorDetails.description && (
                                        <div className="mt-4">
                                            <strong className="text-black">Description:</strong>
                                            <p className="text-black mt-1">{selectedMajorDetails.description}</p>
                                        </div>
                                    )}
                                    
                                    {selectedMajorDetails.programs && selectedMajorDetails.programs.length > 0 && (
                                        <div className="mt-4">
                                            <strong className="text-black">Available Programs:</strong>
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                {selectedMajorDetails.programs.map((program, index) => (
                                                    <span key={index} className="px-3 py-1 bg-blue-200 text-blue-800 rounded-full text-xs">
                                                        {program}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    
                                    {selectedMajorDetails.requirements && selectedMajorDetails.requirements.length > 0 && (
                                        <div className="mt-4">
                                            <strong className="text-black">Requirements:</strong>
                                            <ul className="list-disc list-inside mt-2 text-black">
                                                {selectedMajorDetails.requirements.map((req, index) => (
                                                    <li key={index} className="text-sm">
                                                        {typeof req === 'object' ? `${req.type} ${req.subItem} ${req.value}` : req}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Program Details Section */}
                            {/* {showProgramDetails && selectedProgramDetails && (
                                <div className="bg-green-50 border border-green-200 rounded-lg p-6 mt-4">
                                    <div className="flex items-center justify-between ">
                                        <div>
                                            <h3 className="text-xl font-bold text-green-900">
                                                {selectedProgramDetails.program}
                                            </h3>
                                            <p className="text-green-700 text-sm mt-1 font-medium">
                                                Program Details
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => setShowProgramDetails(false)}
                                            className="text-green-600 hover:text-green-800 p-1"
                                        >
                                            <FiX className="w-5 h-5" />
                                        </button>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                        {selectedProgramDetails.relatedMajors && selectedProgramDetails.relatedMajors.length > 0 && (
                                            <div className="col-span-full">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <FiBookOpen className="w-4 h-4 text-green-500" />
                                                    <strong className="text-green-800">Related Majors ({selectedProgramDetails.relatedMajors.length}):</strong>
                                                </div>
                                                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                                    {selectedProgramDetails.relatedMajors.map((major, index) => (
                                                        <div key={index} className="bg-green-100 border border-green-300 rounded-lg p-2">
                                                            <span className="text-green-800 text-xs font-medium">{major.name}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        
                                        {selectedProgramDetails.description && (
                                            <div className="col-span-full mt-4">
                                                <strong className="text-green-800">Description:</strong>
                                                <p className="text-green-700 mt-1">{selectedProgramDetails.description}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )} */}

                            {/* Majors Section */}
                            {/* <div className="mb-8">
                                <h3 className="font-bold text-lg text-black mb-4 flex items-center gap-2">
                                    <FiBookOpen className="w-5 h-5 text-secondary" />
                                    Available Majors ({formatMajors(university.majors).length})
                                </h3>
                                
                                {formatMajors(university.majors).length > 0 ? (
                                    <>
                                        
                                        <div className="flex flex-wrap gap-3 mb-6">
                                            {formatMajors(university.majors).map((major, index) => (
                                                <button
                                                    key={index}
                                                    onClick={() => {
                                                        setSelectedMajor(index);
                                                        setShowMajorModal(true);
                                                    }}
                                                    className="px-4 py-2 cursor-pointer rounded-full border transition-all duration-200 hover:bg-secondary hover:text-white hover:border-secondary bg-white text-gray-700 border-gray-300"
                                                >
                                                    {major.name}
                                                </button>
                                            ))}
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-center py-8 text-gray-500">
                                        <FiBookOpen className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                                        No major information available
                                    </div>
                                )}
                            </div> */}

                            {/* Programs Section */}
                            {/* <div>
                                <h3 className="font-bold text-lg text-black mb-4 flex items-center gap-2">
                                    <BiCertification className="w-5 h-5 text-secondary" />
                                    Programs Offered ({getMajorPrograms(university.majors).length})
                                </h3>
                                <div className="flex flex-wrap gap-3">
                                    {getMajorPrograms(university.majors).length > 0 ? (
                                        getMajorPrograms(university.majors).map((programData, index) => (
                                            <button
                                                key={index}
                                                onClick={() => handleProgramClick(programData)}
                                                className="inline-flex items-center px-4 py-2  border border-gray2nd rounded-lg text-gray-700 text-sm hover:bg-secondary hover:text-white transition-colors duration-200 cursor-pointer"
                                            >
                                                
                                                {programData.program}
                                                <span className="ml-2 px-2 py-1 text-gray-700 hover:text-white rounded-full text-xs">
                                                    {programData.relatedMajors.length}
                                                </span>
                                            </button>
                                        ))
                                    ) : (
                                        <div className="w-full text-center py-8 text-gray-500">
                                            <BiCertification className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                                            No major program information available
                                        </div>
                                    )}
                                </div>
                            </div> */}
                        </div>

                        {/* Related Scholarships */}
                        <div className="bg-white rounded-2xl p-8 border border-gray2nd">
                            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                                <FiAward className="w-6 h-6 text-secondary" />
                                Available Scholarships ({relatedScholarships.length})
                            </h2>
                            {scholarshipsLoading ? (
                                <div className="text-center py-8">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary mx-auto"></div>
                                    <p className="text-gray-500 mt-2">Loading scholarships...</p>
                                </div>
                            ) : relatedScholarships.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {relatedScholarships.map((scholarship) => (
                                        <div key={scholarship.id} className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6 hover:shadow-lg transition-shadow duration-200">
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="flex items-center gap-2 flex-1">
                                                    <FiAward className="w-5 h-5 text-secondary flex-shrink-0" />
                                                    <h3 className="font-bold text-gray-800 text-lg leading-tight">{scholarship.name}</h3>
                                                </div>
                                                <button
                                                    onClick={() => navigate(`/scholarship/${scholarship.id}`)}
                                                    className="ml-3 px-3 py-1.5 bg-secondary text-white text-sm font-medium rounded-lg hover:bg-primary transition-colors duration-200 flex items-center gap-1.5 flex-shrink-0"
                                                >
                                                    <FiExternalLink className="w-4 h-4" />
                                                    View
                                                </button>
                                            </div>
                                            
                                            {scholarship.description && (
                                                <p className="text-gray-700 text-sm mb-4 line-clamp-3">
                                                    {scholarship.description}
                                                </p>
                                            )}
                                            
                                            <div className="space-y-2">
                                                {scholarship.amount && (
                                                    <div className="flex items-center gap-2 text-sm">
                                                        <FiDollarSign className="w-4 h-4 text-green-600" />
                                                        <span className="font-semibold text-green-700">
                                                            {formatCurrency(scholarship.amount)}
                                                        </span>
                                                    </div>
                                                )}
                                                
                                                {scholarship.deadline && (
                                                    <div className="flex items-center gap-2 text-sm">
                                                        <FiClock className="w-4 h-4 text-orange-600" />
                                                        <span className="text-gray-600">
                                                            Deadline: {new Date(scholarship.deadline).toLocaleDateString('en-US', {
                                                                year: 'numeric',
                                                                month: 'long',
                                                                day: 'numeric'
                                                            })}
                                                        </span>
                                                    </div>
                                                )}
                                                
                                                {scholarship.type && (
                                                    <div className="flex items-center gap-2 text-sm">
                                                        <FiTag className="w-4 h-4 text-purple-600" />
                                                        <span className="text-purple-700 bg-purple-100 px-2 py-1 rounded-full text-xs font-medium">
                                                            {scholarship.type}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                            
                                            {scholarship.link && (
                                                <div className="mt-4 pt-4 border-t border-blue-200">
                                                    <a 
                                                        href={scholarship.link} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-2 text-secondary hover:text-primary transition-colors text-sm font-medium"
                                                    >
                                                        <FiExternalLink className="w-4 h-4" />
                                                        Learn More
                                                    </a>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-gray-500">
                                    <FiAward className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                                    <p className="font-medium">No scholarships available</p>
                                    <p className="text-sm mt-1">This university doesn't currently have any associated scholarships in our database.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column - Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Admission Information */}
                        <div className="bg-white rounded-2xl p-6 border border-gray2nd">
                            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <BiAbacus className="w-5 h-5 text-secondary" />
                                Admission Info
                            </h3>
                            
                            <div className="space-y-4">
                                {/* Tuition Fee */}
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <FiDollarSign className="w-4 h-4 text-secondary" />
                                        <span className="font-semibold text-black">Annual Tuition</span>
                                    </div>
                                    <div className="text-2xl font-bold text-black">
                                        {formatCurrency(university.tuitionFee)}
                                    </div>
                                    <div className="text-sm text-gray-500 mt-1">
                                        *Fee may vary by program and nationality
                                    </div>
                                </div>

                                {/* Location */}
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <FiGlobe className="w-4 h-4 text-secondary" />
                                        <span className="font-semibold text-black">Location</span>
                                    </div>
                                    <div className="text-black">{university.country}</div>
                                </div>
                            </div>
                        </div>

                        {/* Requirements */}
                        {formatRequirements(university.requirements).length > 0 && (
                            <div className="bg-white rounded-2xl p-6 border border-gray2nd">
                                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    <FiFileText className="w-5 h-5 text-black" />
                                    Requirements
                                </h3>
                                <div className="space-y-3">
                                    {formatRequirements(university.requirements).map((requirement, index) => (
                                        <div key={index} className="flex items-start gap-2">
                                            <div className="w-2 h-2 bg-secondary rounded-full mt-2 flex-shrink-0"></div>
                                            <span className="text-black text-sm">{requirement}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Study Tips */}
                        <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6 border border-blue-200">
                            <h3 className="text-lg font-bold text-black mb-3 flex items-center gap-2">
                                <FiClock className="w-5 h-5 text-secondary" />
                                Application Tips
                            </h3>
                            <div className="space-y-2 text-sm text-gray-700">
                                <div className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                    <span className="text-black">Apply early to increase your chances</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                    <span className="text-black">Prepare all required documents</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                    <span className="text-black">Check scholarship deadlines</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                    <span className="text-black">Write a compelling personal statement</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Call to Action */}
            <div className="bg-primary text-white mt-10 xl:mt-20">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-16 text-center">
                    <h2 className="text-3xl font-bold mb-4">
                        Ready to Start Your Journey at {university.name}?
                    </h2>
                    <p className="text-white mb-8 max-w-2xl mx-auto text-lg">
                        Take the first step towards your future. Join thousands of students who have chosen excellence in education.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        {/* Show Apply button only for students */}
                        {(!userRole || userRole === 'student') && (
                            <button 
                                onClick={() => {
                                    if (university.webAddress) {
                                        window.open(university.webAddress, '_blank');
                                    } else {
                                        alert('Web address not available for this university');
                                    }
                                }}
                                className="bg-secondary text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-white hover:text-secondary cursor-pointer transition-colors ease duration-500"
                            >
                                Apply Now
                            </button>
                        )}
                        
                        {/* Share button for parents */}
                        {userRole === 'parent' && connectedChildren.length > 0 && (
                            <button 
                                onClick={() => setShowShareModal(true)}
                                className="bg-secondary text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-white hover:text-secondary cursor-pointer transition-colors ease duration-500 flex items-center gap-2 justify-center"
                            >
                                <FaShare className="w-5 h-5" />
                                Share to Child
                            </button>
                        )}
                        
                        <button className="border-2 border-white text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-white cursor-pointer hover:text-secondary transition-colors ease duration-500">
                            Download Brochure
                        </button>
                    </div>
                </div>
            </div>

            {/* Share Modal */}
            {showShareModal && (
                <div className="fixed inset-0 z-50 bg-black/95">
                    <div className="w-full h-full bg-gray-50 flex flex-col">
                        {/* Header */}
                        <div className="bg-white border-b border-gray-200 px-8 py-6 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                                    </svg>
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900">Share University with Child</h2>
                            </div>
                            <button
                                onClick={() => setShowShareModal(false)}
                                disabled={shareLoading}
                                className="text-gray-400 hover:text-gray-600 transition-colors p-3 rounded-full hover:bg-gray-100 disabled:opacity-50"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        
                        {/* Content */}
                        <div className="flex-1 overflow-y-auto">
                            <div className="max-w-4xl mx-auto p-8 bg-white rounded-xl shadow-lg my-8">
                                <div className="mb-8">
                                    <p className="text-gray-600 text-lg">Select which child you want to share this university with:</p>
                                </div>
                                
                                <div className="space-y-4 mb-8">
                                    {connectedChildren.map((child) => (
                                        <button
                                            key={child.id}
                                            onClick={() => handleShareToChild(child)}
                                            disabled={shareLoading}
                                            className="w-full text-left p-6 border border-gray-200 rounded-xl hover:bg-blue-50 hover:border-blue-300 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02]"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-gray-900 text-lg">{child.name}</div>
                                                    <div className="text-gray-600">{child.email}</div>
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                                
                                <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
                                    <button
                                        onClick={() => setShowShareModal(false)}
                                        disabled={shareLoading}
                                        className="px-6 py-3 text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50 font-medium"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Major Details Modal */}
            {showMajorModal && selectedMajor !== null && (
                <div 
                    className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
                    onClick={() => setShowMajorModal(false)}
                >
                    <div 
                        className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b border-gray-200">
                            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                <FiBookOpen className="w-5 h-5 text-secondary" />
                                Major Details
                            </h2>
                            <button
                                onClick={() => setShowMajorModal(false)}
                                className="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100"
                            >
                                <FiX className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="p-6">
                            <div className="mb-6">
                                <h3 className="font-semibold text-black text-xl mb-4">
                                    {formatMajors(university.majors)[selectedMajor].name}
                                </h3>
                                
                                <div className="space-y-3">
                                    {formatMajors(university.majors)[selectedMajor].ranking !== 'N/A' && (
                                        <div className="flex items-center gap-2">
                                            <FiAward className="w-5 h-5 text-secondary" />
                                            <span className="text-gray-700">
                                                <strong>Ranking:</strong> #{formatMajors(university.majors)[selectedMajor].ranking}
                                            </span>
                                        </div>
                                    )}
                                    
                                    {formatMajors(university.majors)[selectedMajor].url && (
                                        <div className="flex items-center gap-2">
                                            <FiExternalLink className="w-5 h-5 text-blue-600" />
                                            <a 
                                                href={formatMajors(university.majors)[selectedMajor].url} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="text-blue-600 hover:text-blue-800 hover:underline transition-colors duration-200"
                                            >
                                                Visit Major Website
                                            </a>
                                        </div>
                                    )}
                                    
                                    {formatMajors(university.majors)[selectedMajor].category && (
                                        <div className="flex items-center gap-2">
                                            <FiTag className="w-5 h-5 text-secondary" />
                                            <span className="text-gray-700">
                                                <strong>Category:</strong> {formatMajors(university.majors)[selectedMajor].category}
                                            </span>
                                        </div>
                                    )}
                                    
                                    {formatMajors(university.majors)[selectedMajor].tuitionFee && (
                                        <div className="flex items-center gap-2">
                                            <FiDollarSign className="w-5 h-5 text-green-600" />
                                            <span className="text-gray-700">
                                                <strong>Tuition Fee:</strong> {formatMajors(university.majors)[selectedMajor].tuitionFee}
                                            </span>
                                        </div>
                                    )}
                                    
                                    {formatMajors(university.majors)[selectedMajor].description && (
                                        <div className="flex items-start gap-2">
                                            <FiInfo className="w-5 h-5 text-secondary mt-0.5" />
                                            <div className="flex-1">
                                                <strong className="text-gray-700">Description:</strong>
                                                <p className="text-gray-600 mt-1 leading-relaxed">
                                                    {formatMajors(university.majors)[selectedMajor].description}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                    
                                    {/* Major Programs Section */}
                                    {formatMajors(university.majors)[selectedMajor].programs && 
                                     formatMajors(university.majors)[selectedMajor].programs.length > 0 && (
                                        <div className="flex items-start gap-2">
                                            <BiCertification className="w-5 h-5 text-secondary mt-0.5" />
                                            <div className="flex-1">
                                                <strong className="text-gray-700">Available Programs:</strong>
                                                <div className="flex flex-wrap gap-2 mt-2">
                                                    {formatMajors(university.majors)[selectedMajor].programs.map((program, progIndex) => (
                                                        <span
                                                            key={progIndex}
                                                            className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                                                        >
                                                            {program}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            {/* Major Requirements */}
                            {formatMajors(university.majors)[selectedMajor].requirements && 
                             formatMajors(university.majors)[selectedMajor].requirements.length > 0 && (
                                <div>
                                    <h4 className="font-medium text-black mb-4 flex items-center gap-2">
                                        <BiAbacus className="w-5 h-5 text-secondary" />
                                        Major Requirements
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {formatMajors(university.majors)[selectedMajor].requirements.map((requirement, reqIndex) => {
                                            // Handle both string and object format
                                            let reqText = '';
                                            if (typeof requirement === 'string') {
                                                reqText = requirement;
                                            } else if (requirement && typeof requirement === 'object') {
                                                if (requirement.type && requirement.value) {
                                                    reqText = `${requirement.type}: ${requirement.value}`;
                                                    if (requirement.subItem) {
                                                        reqText += ` (${requirement.subItem})`;
                                                    }
                                                } else {
                                                    reqText = 'Invalid requirement format';
                                                }
                                            }
                                            
                                            return (
                                                <div 
                                                    key={reqIndex} 
                                                    className="bg-blue-50 border border-blue-200 rounded-md px-4 py-3"
                                                >
                                                    <span className="text-sm text-gray-700 font-medium">
                                                        {reqText}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                            
                            {(!formatMajors(university.majors)[selectedMajor].requirements || 
                              formatMajors(university.majors)[selectedMajor].requirements.length === 0) && (
                                <div className="text-center py-8 text-gray-500">
                                    <BiAbacus className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                                    <p>No specific requirements listed for this major</p>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="flex justify-end p-6 border-t border-gray-200">
                            <button
                                onClick={() => setShowMajorModal(false)}
                                className="px-6 py-2 bg-secondary text-white rounded-lg hover:bg-primary transition-colors duration-200"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Program Details Modal */}
            {showProgramModal && selectedProgram !== null && (
                <div 
                    className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
                    onClick={() => setShowProgramModal(false)}
                >
                    <div 
                        className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b border-gray-200">
                            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                <BiCertification className="w-5 h-5 text-secondary" />
                                Program: {selectedProgram.program}
                            </h2>
                            <button
                                onClick={() => setShowProgramModal(false)}
                                className="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100"
                            >
                                <FiX className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="p-6">
                            <div className="mb-6">
                                <p className="text-gray-600 mb-4">
                                    This program is available in <strong>{selectedProgram.relatedMajors.length}</strong> major{selectedProgram.relatedMajors.length !== 1 ? 's' : ''} at this university:
                                </p>
                            </div>

                            {/* Related Majors Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {selectedProgram.relatedMajors.map((major, index) => (
                                    <div key={index} className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200">
                                        <div className="flex items-start justify-between mb-3">
                                            <h4 className="font-semibold text-gray-800 text-lg flex items-center gap-2">
                                                <FaGraduationCap className="w-4 h-4 text-secondary" />
                                                {major.name}
                                            </h4>
                                            {major.ranking !== 'N/A' && (
                                                <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                                                    <FiAward className="w-3 h-3" />
                                                    #{major.ranking}
                                                </span>
                                            )}
                                        </div>
                                        
                                        <div className="space-y-2">
                                            {major.category && (
                                                <div className="flex items-center gap-2 text-sm">
                                                    <FiTag className="w-4 h-4 text-gray-500" />
                                                    <span className="text-gray-600">Category: {major.category}</span>
                                                </div>
                                            )}
                                            
                                            {major.tuitionFee && (
                                                <div className="flex items-center gap-2 text-sm">
                                                    <FiDollarSign className="w-4 h-4 text-green-600" />
                                                    <span className="text-gray-600">Tuition: {major.tuitionFee}</span>
                                                </div>
                                            )}
                                            
                                            {major.description && (
                                                <div className="mt-3">
                                                    <p className="text-sm text-gray-600 line-clamp-3">
                                                        {major.description}
                                                    </p>
                                                </div>
                                            )}
                                            
                                            {major.url && (
                                                <div className="mt-3">
                                                    <a 
                                                        href={major.url} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm hover:underline transition-colors duration-200"
                                                    >
                                                        <FiExternalLink className="w-3 h-3" />
                                                        Visit Major Website
                                                    </a>
                                                </div>
                                            )}
                                            
                                            {major.requirements && major.requirements.length > 0 && (
                                                <div className="mt-3">
                                                    <p className="text-xs text-gray-500 flex items-center gap-1">
                                                        <BiAbacus className="w-3 h-3" />
                                                        {major.requirements.length} requirement{major.requirements.length !== 1 ? 's' : ''} available
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="flex justify-end p-6 border-t border-gray-200">
                            <button
                                onClick={() => setShowProgramModal(false)}
                                className="px-6 py-2 bg-secondary text-white rounded-lg hover:bg-primary transition-colors duration-200"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UniversityProfile;
