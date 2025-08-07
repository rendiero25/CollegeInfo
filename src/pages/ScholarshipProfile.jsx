import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, getDocs, query, where, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { sendScholarshipShareNotification } from '../services/NotificationService';
import {
    FiArrowLeft,
    FiMapPin,
    FiGlobe,
    FiCalendar,
    FiExternalLink,
    FiBookOpen,
    FiUsers,
    FiAward,
    FiDollarSign,
    FiClock,
    FiFileText,
    FiCheck,
    FiX
} from 'react-icons/fi';
import {
    FaGraduationCap,
    FaBookmark,
    FaBullhorn,
    FaShare,
    FaUniversity,
    FaGlobe,
    FaTag
} from 'react-icons/fa';
import { BiCrown, BiCertification } from 'react-icons/bi';
import { useActivityLogger } from '../hooks/useActivityLogger';
import { useBookmark } from '../hooks/useBookmark';

// Default scholarship image
import IfErrorImg from '../assets/images/universities/iferror.png';

const ScholarshipProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const { logProfileView, log } = useActivityLogger();
    const { toggleScholarshipBookmark, checkScholarshipBookmark, loading: bookmarkLoading } = useBookmark();
    const [scholarship, setScholarship] = useState(null);
    const [relatedUniversities, setRelatedUniversities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [imageError, setImageError] = useState(false);
    const [isBookmarked, setIsBookmarked] = useState(false);
    const [connectedChildren, setConnectedChildren] = useState([]);
    const [shareLoading, setShareLoading] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const [showSuccessMessage, setShowSuccessMessage] = useState('');
    const [showErrorMessage, setShowErrorMessage] = useState('');
    const [userRole, setUserRole] = useState(null);

    useEffect(() => {
        const fetchScholarship = async () => {
            try {
                setLoading(true);
                const scholarshipDoc = await getDoc(doc(db, 'scholarships', id));
                
                if (scholarshipDoc.exists()) {
                    const scholarshipData = { id: scholarshipDoc.id, ...scholarshipDoc.data() };
                    setScholarship(scholarshipData);
                    
                    // Enhanced log profile view activity with major information
                    const logData = {
                        type: 'view_profile',
                        targetId: id,
                        targetType: 'scholarship'
                    };

                    // Add major information to log if available
                    if (scholarshipData.major) {
                        logData.keyword = scholarshipData.major.toLowerCase();
                        logData.additionalData = {
                            scholarshipMajor: scholarshipData.major,
                            action: 'view_scholarship_with_major'
                        };
                    }

                    // Add coverage information if available
                    if (scholarshipData.coverage && Array.isArray(scholarshipData.coverage)) {
                        logData.additionalData = {
                            ...logData.additionalData,
                            coverage: scholarshipData.coverage,
                            coverageCount: scholarshipData.coverage.length
                        };
                    }

                    // Use the enhanced log function
                    await log(logData);
                    
                    // Check bookmark status
                    const bookmarkStatus = await checkScholarshipBookmark(id);
                    setIsBookmarked(bookmarkStatus);
                    
                    // Fetch related universities data
                    if (scholarshipData.universities && Array.isArray(scholarshipData.universities)) {
                        const universitiesData = [];
                        for (const uni of scholarshipData.universities) {
                            try {
                                const uniDoc = await getDoc(doc(db, 'universities', uni.universityId));
                                if (uniDoc.exists()) {
                                    universitiesData.push({
                                        id: uniDoc.id,
                                        ...uniDoc.data(),
                                        scholarshipMajors: uni.majors || []
                                    });
                                }
                            } catch (err) {
                                console.error(`Error fetching university ${uni.universityId}:`, err);
                            }
                        }
                        setRelatedUniversities(universitiesData);
                    }
                } else {
                    setError('Scholarship not found');
                }
            } catch (err) {
                console.error('Error fetching scholarship:', err);
                setError('Failed to load scholarship data');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchScholarship();
        }
    }, [id, logProfileView, log, checkScholarshipBookmark]);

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

    // Handle share scholarship to child
    const handleShareToChild = async (child) => {
        if (!scholarship || !currentUser) {
            console.error('❌ Missing required data:', { scholarship: !!scholarship, currentUser: !!currentUser });
            return;
        }

        // Validate child object
        if (!child || !child.id || !child.connectionId) {
            console.error('❌ Invalid child object:', child);
            alert('Error: Invalid child data. Please try again.');
            return;
        }

        // Validate scholarship object
        if (!scholarship.id || !scholarship.name) {
            console.error('❌ Invalid scholarship object:', scholarship);
            alert('Error: Invalid scholarship data. Please try again.');
            return;
        }
        
        try {
            setShareLoading(true);
            console.log('🔄 Starting share process...', {
                scholarshipId: scholarship.id,
                scholarshipName: scholarship.name,
                childId: child.id,
                childName: child.name,
                connectionId: child.connectionId,
                parentId: currentUser.uid
            });
            
            // Update the parentchildconnection document to add this scholarship to scholarshipsSharing array
            const connectionRef = doc(db, 'parentchildconnection', child.connectionId);
            const connectionDoc = await getDoc(connectionRef);
            
            if (connectionDoc.exists()) {
                const connectionData = connectionDoc.data();
                const currentSharing = connectionData.scholarshipsSharing || [];
                
                // Check if scholarship is already shared
                if (!currentSharing.includes(scholarship.id)) {
                    const updatedSharing = [...currentSharing, scholarship.id];
                    
                    await updateDoc(connectionRef, {
                        scholarshipsSharing: updatedSharing,
                        updatedAt: serverTimestamp()
                    });
                    
                    console.log('✅ Scholarship added to sharing list:', scholarship.id);
                } else {
                    console.log('ℹ️ Scholarship already shared with this child');
                    setShowSuccessMessage(`📚 Scholarship "${scholarship.name}" is already shared with ${child.name}`);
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
            
            console.log('📤 Sending notification...', {
                parentId: currentUser.uid,
                studentId: child.id,
                parentName: parentName,
                scholarship: {
                    id: scholarship.id,
                    name: scholarship.name,
                    amount: scholarship.amount
                }
            });
            
            // Send notification to child
            await sendScholarshipShareNotification(
                currentUser.uid,
                child.id,
                parentName,
                scholarship
            );
            
            console.log('✅ Scholarship notification sent successfully');
            setShowSuccessMessage(`🎓 Scholarship "${scholarship.name}" shared successfully with ${child.name}!`);
            setShowShareModal(false);
            setTimeout(() => setShowSuccessMessage(''), 4000);
            
        } catch (error) {
            console.error('❌ Error sharing scholarship:', error);
            console.error('❌ Error details:', {
                message: error.message,
                code: error.code,
                stack: error.stack
            });
            setShowErrorMessage('Failed to share scholarship. Please try again. Error: ' + error.message);
            setTimeout(() => setShowErrorMessage(''), 4000);
        } finally {
            setShareLoading(false);
        }
    };

    // Handle bookmark toggle
    const handleBookmarkToggle = async () => {
        if (!scholarship) return;
        
        try {
            const newBookmarkStatus = await toggleScholarshipBookmark(scholarship);
            setIsBookmarked(newBookmarkStatus);
            
            // Show feedback to user
            if (newBookmarkStatus) {
                console.log('Scholarship bookmarked successfully');
            } else {
                console.log('Scholarship bookmark removed');
            }
        } catch (error) {
            console.error('Error toggling bookmark:', error);
        }
    };

    const formatEligibility = (eligibility) => {
        if (!eligibility) return [];
        if (Array.isArray(eligibility)) return eligibility;
        if (typeof eligibility === 'string') {
            return eligibility.split(',').map(item => item.trim()).filter(Boolean);
        }
        return [];
    };

    const formatDeadline = (deadline) => {
        if (!deadline) return 'Not specified';
        try {
            return new Date(deadline).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch {
            return deadline;
        }
    };

    const getScholarshipTypeColor = (type) => {
        const colors = {
            'Merit': 'bg-blue-500',
            'Need-based': 'bg-green-500',
            'Athletic': 'bg-red-500',
            'Academic': 'bg-purple-500',
            'Research': 'bg-indigo-500',
            'Art': 'bg-pink-500',
            'Community Service': 'bg-yellow-500',
            'Leadership': 'bg-orange-500'
        };
        return colors[type] || 'bg-gray-500';
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
                {/* Navigation Skeleton */}
                <div className="bg-white shadow-sm">
                    <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-4">
                        <div className="flex items-center gap-2 animate-pulse">
                            <div className="w-5 h-5 bg-gray-200 rounded"></div>
                            <div className="w-48 h-4 bg-gray-200 rounded"></div>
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
                                        <div className="h-10 bg-gray-200 rounded-full w-28"></div>
                                        <div className="h-10 bg-gray-200 rounded-full w-36"></div>
                                    </div>

                                    <div className="space-y-2">
                                        <div className="h-5 bg-gray-200 rounded w-full"></div>
                                        <div className="h-5 bg-gray-200 rounded w-5/6"></div>
                                        <div className="h-5 bg-gray-200 rounded w-4/6"></div>
                                    </div>

                                    <div className="flex flex-wrap gap-4 pt-4">
                                        <div className="h-12 bg-gray-200 rounded-lg w-32"></div>
                                        <div className="h-12 bg-gray-200 rounded-lg w-36"></div>
                                        <div className="h-12 bg-gray-200 rounded-lg w-40"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Section Skeleton */}
                <div className="bg-white border-gray-200">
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
                                    {[...Array(4)].map((_, index) => (
                                        <div key={index} className="bg-green-50 border border-green-200 rounded-lg p-4">
                                            <div className="flex items-start gap-3">
                                                <div className="w-5 h-5 bg-gray-200 rounded mt-0.5"></div>
                                                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-white rounded-2xl p-8 border border-gray2nd">
                                <div className="h-6 bg-gray-200 rounded w-1/2 mb-6"></div>
                                <div className="space-y-6">
                                    {[...Array(3)].map((_, index) => (
                                        <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="flex-1">
                                                    <div className="h-6 bg-gray-200 rounded w-2/3 mb-2"></div>
                                                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                                </div>
                                                <div className="h-10 bg-gray-200 rounded-lg w-20"></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Sidebar */}
                        <div className="lg:col-span-1 space-y-6">
                            <div className="bg-white rounded-2xl p-6 border border-gray2nd">
                                <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
                                <div className="space-y-4">
                                    {[...Array(5)].map((_, index) => (
                                        <div key={index}>
                                            <div className="flex items-center gap-2 mb-2">
                                                <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                            </div>
                                            <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-green-50 rounded-2xl p-6 border border-green-200">
                                <div className="h-5 bg-gray-200 rounded w-1/2 mb-3"></div>
                                <div className="space-y-2">
                                    {[...Array(4)].map((_, index) => (
                                        <div key={index} className="flex items-start gap-2">
                                            <div className="w-1.5 h-1.5 bg-gray-200 rounded-full mt-1.5"></div>
                                            <div className="h-4 bg-gray-200 rounded w-4/5"></div>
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

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-red-500 text-6xl mb-4">⚠️</div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Error Loading Scholarship</h2>
                    <p className="text-gray-600 mb-6">{error}</p>
                    <button
                        onClick={() => navigate('/explore-scholarships')}
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Back to Scholarships
                    </button>
                </div>
            </div>
        );
    }

    if (!scholarship) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-gray-400 text-6xl mb-4">🎓</div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Scholarship Not Found</h2>
                    <p className="text-gray-600 mb-6">The scholarship you're looking for doesn't exist.</p>
                    <button
                        onClick={() => navigate('/explore-scholarships')}
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Back to Scholarships
                    </button>
                </div>
            </div>
        );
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

            {/* Breadcrumb */}
            <div className="bg-white shadow-sm">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-4">
                    <button
                        onClick={() => navigate('/explore-scholarships')}
                        className="flex cursor-pointer items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                        <FiArrowLeft className="w-5 h-5 text-black" />
                        <span className="font-medium text-black">Back to Explore Scholarships</span>
                    </button>
                </div>
            </div>

            {/* Hero Section */}
            <div className="bg-gray-50 text-white">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-16">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Scholarship Image */}
                        <div className="lg:col-span-1">
                            <div className="aspect-square rounded-2xl overflow-hidden bg-gray-200 shadow-2xl">
                                <img
                                    src={imageError ? IfErrorImg : (scholarship.imageURL || scholarship.image || IfErrorImg)}
                                    alt={scholarship.name}
                                    className="w-full h-full object-cover"
                                    onError={() => setImageError(true)}
                                />
                            </div>
                        </div>

                        {/* Scholarship Info */}
                        <div className="lg:col-span-2 flex flex-col justify-center">
                            <div className="space-y-6">
                                <div>
                                    <h1 className="text-black text-4xl font-bold mb-4">
                                        {scholarship.name}
                                    </h1>
                                    <div className="flex items-center gap-2 text-orange-100 mb-4">
                                        <FiMapPin className="w-6 h-6 text-black" />
                                        <span className="text-xl text-black">{scholarship.country}</span>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-4">
                                    <div className={`flex items-center bg-tertiary gap-2 ${getScholarshipTypeColor(scholarship.type)} text-white px-4 py-2 rounded-full`}>
                                        <FaTag className="w-5 h-5 text-black" />
                                        <span className="font-bold text-lg text-black">{scholarship.type}</span>
                                    </div>
                                    {scholarship.amount && (
                                        <div className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-full">
                                            <FiDollarSign className="w-5 h-5" />
                                            <span className="font-bold text-lg">{scholarship.amount}</span>
                                        </div>
                                    )}
                                    {scholarship.deadline && (
                                        <div className="flex items-center gap-2 bg-yellow-500 text-black px-4 py-2 rounded-full">
                                            <FiCalendar className="w-5 h-5" />
                                            <span className="font-bold text-lg">{formatDeadline(scholarship.deadline)}</span>
                                        </div>
                                    )}
                                </div>

                                <p className="text-black text-lg leading-relaxed max-w-3xl">
                                    {scholarship.description || 'This scholarship provides excellent opportunities for students to pursue their academic goals with financial support.'}
                                </p>

                                <div className="flex flex-wrap gap-4 pt-4">
                                    {/* Show Apply button only for students */}
                                    {(!userRole || userRole === 'student') && scholarship.link && (
                                        <a
                                            href={scholarship.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="bg-secondary text-white px-8 py-3 rounded-lg font-bold text-lg hover:bg-primary hover:text-secondary transition-colors ease duration-500 flex items-center gap-2"
                                        >
                                            <FaBullhorn className="w-5 h-5" />
                                            Apply Now
                                        </a>
                                    )}
                                    <button 
                                        onClick={handleBookmarkToggle}
                                        disabled={bookmarkLoading}
                                        className={`border-2 px-8 py-3 rounded-lg font-bold cursor-pointer text-lg transition-colors ease duration-500 flex items-center gap-2 ${
                                            bookmarkLoading
                                                ? 'border-gray-400 text-gray-400 cursor-not-allowed'
                                                : isBookmarked
                                                    ? 'border-red-600 text-red-600 hover:bg-red-600 hover:text-white'
                                                    : 'border-secondary text-secondary hover:bg-primary hover:text-secondary hover:border-primary'
                                        }`}
                                    >
                                        <FaBookmark className={`w-5 h-5 ${bookmarkLoading ? 'animate-pulse' : ''}`} />
                                        {bookmarkLoading 
                                            ? 'Processing...' 
                                            : isBookmarked 
                                                ? 'Bookmarked' 
                                                : 'Bookmark'
                                        }
                                    </button>
                                    {/* Share Button - Only show for parents with connected children */}
                                    {userRole === 'parent' && connectedChildren.length > 0 && (
                                        <button 
                                            onClick={() => setShowShareModal(true)}
                                            className="border-2 border-secondary text-secondary px-6 py-3 cursor-pointer rounded-lg font-bold hover:bg-primary hover:border-primary transition-colors ease duration-500 flex items-center gap-2"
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
            <div className="bg-white border-gray-200">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-black mb-2">{scholarship.type}</div>
                            <div className="text-black">Scholarship Type</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-black mb-2">{relatedUniversities.length}</div>
                            <div className="text-black">Universities</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-black mb-2">{formatEligibility(scholarship.eligibility).length}</div>
                            <div className="text-black">Requirements</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-black mb-2">{scholarship.country}</div>
                            <div className="text-black">Country</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Eligibility Requirements */}
                        {formatEligibility(scholarship.eligibility).length > 0 && (
                            <div className="bg-white rounded-2xl p-8 border border-gray2nd">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                                    <FiCheck className="w-6 h-6 text-green-600" />
                                    Eligibility Requirements ({formatEligibility(scholarship.eligibility).length})
                                </h2>
                                <div className="grid grid-cols-1 gap-4">
                                    {formatEligibility(scholarship.eligibility).map((requirement, index) => (
                                        <div key={index} className="bg-green-50 border border-green-200 rounded-lg p-4">
                                            <div className="flex items-start gap-3">
                                                <FiCheck className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                                                <span className="text-gray-800">{requirement}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Available Universities */}
                        {relatedUniversities.length > 0 && (
                            <div className="bg-white rounded-2xl p-8 border border-gray2nd">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                                    <FaUniversity className="w-6 h-6 text-secondary" />
                                    Available at Universities ({relatedUniversities.length})
                                </h2>
                                <div className="grid grid-cols-1 gap-6">
                                    {relatedUniversities.map((university, index) => (
                                        <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="flex-1">
                                                    <h3 className="font-bold text-lg text-black mb-2">{university.name}</h3>
                                                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                                                        <FiMapPin className="w-4 h-4 text-secondary" />
                                                        <span className="text-black">{university.country}</span>
                                                    </div>
                                                    {university.ranking && (
                                                        <div className="flex items-center gap-2 text-gray-600">
                                                            <BiCrown className="w-4 h-4 text-secondary" />
                                                            <span className="text-black">Ranking: #{university.ranking}</span>
                                                        </div>
                                                    )}
                                                </div>
                                                <button
                                                    onClick={() => navigate(`/university/${university.id}`)}
                                                    className="bg-secondary text-white px-4 py-2 rounded-lg hover:bg-primary cursor-pointer hover:text-secondary transition-colors ease duration-500 flex items-center gap-2"
                                                >
                                                    <FiExternalLink className="w-4 h-4" />
                                                    View
                                                </button>
                                            </div>
                                            
                                            {/* Available Majors for this scholarship */}
                                            {university.scholarshipMajors && university.scholarshipMajors.length > 0 && (
                                                <div>
                                                    <h4 className="font-semibold text-black mb-2">Available Majors for this Scholarship:</h4>
                                                    <div className="flex flex-wrap gap-2">
                                                        {university.scholarshipMajors.map((major, majorIndex) => (
                                                            <span
                                                                key={majorIndex}
                                                                className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                                                            >
                                                                {major}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column - Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Application Info */}
                        <div className="bg-white rounded-2xl p-6 border border-gray2nd">
                            <h3 className="text-xl font-bold text-black mb-4 flex items-center gap-2">
                                <FiFileText className="w-5 h-5 text-secondary" />
                                Application Info
                            </h3>
                            
                            <div className="space-y-4">
                                {/* Scholarship Type */}
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <FaTag className="w-4 h-4 text-secondary" />
                                        <span className="font-semibold text-black">Type</span>
                                    </div>
                                    <div className="text-black">{scholarship.type}</div>
                                </div>

                                {/* Amount */}
                                {scholarship.amount && (
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <FiDollarSign className="w-4 h-4 text-secondary" />
                                            <span className="font-semibold text-black">Amount</span>
                                        </div>
                                        <div className="text-2xl font-bold text-secondary">
                                            {scholarship.amount}
                                        </div>
                                    </div>
                                )}

                                {/* Country */}
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <FiGlobe className="w-4 h-4 text-secondary" />
                                        <span className="font-semibold text-black">Country</span>
                                    </div>
                                    <div className="text-black">{scholarship.country}</div>
                                </div>

                                {/* Deadline */}
                                {scholarship.deadline && (
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <FiCalendar className="w-4 h-4 text-red-500" />
                                            <span className="font-semibold text-gray-700">Deadline</span>
                                        </div>
                                        <div className="text-black">{formatDeadline(scholarship.deadline)}</div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Quick Actions */}
                        {/* <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                            <h3 className="text-xl font-bold text-black mb-4">Quick Actions</h3>
                            <div className="space-y-3">
                                <button className="w-full bg-gray-100 text-gray-800 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
                                    <FaBookmark className="w-4 h-4" />
                                    Save Scholarship
                                </button>
                                <button className="w-full bg-gray-100 text-gray-800 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
                                    <FiExternalLink className="w-4 h-4" />
                                    Visit Website
                                </button>
                                <button className="w-full bg-gray-100 text-gray-800 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
                                    <FaShare className="w-4 h-4" />
                                    Share Scholarship
                                </button>
                            </div>
                        </div> */}

                        {/* Application Tips */}
                        <div className="bg-green-50 rounded-2xl p-6 border border-green-200">
                            <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                                <FiClock className="w-5 h-5 text-secondary" />
                                Application Tips
                            </h3>
                            <div className="space-y-2 text-sm text-gray-700">
                                <div className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                    <span className="text-black">Start your application early</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                    <span className="text-black">Read all requirements carefully</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                    <span className="text-black">Prepare all required documents</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                    <span className="text-black">Write a compelling personal statement</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* CTA Section */}
            <div className="bg-primary text-white mt-10 xl:mt-20">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-16 text-center">
                    <h2 className="text-3xl font-bold mb-4">
                        Ready to Apply for {scholarship.name}?
                    </h2>
                    <p className="text-white mb-8 max-w-2xl mx-auto text-lg">
                        Don't miss this opportunity to advance your education. Take the first step towards securing your scholarship today.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        {/* Show Apply button for students and admins */}
                        {(!userRole || userRole === 'student' || userRole === 'admin') && scholarship.link && (
                            <a
                                href={scholarship.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-secondary text-white px-8 py-4 cursor-pointer rounded-lg font-bold text-lg hover:bg-white hover:text-secondary  transition-colors ease duration-500"
                            >
                                Apply Now
                            </a>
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
                        <button
                            onClick={() => navigate('/explore-scholarships')}
                            className="border-2 border-white text-white px-8 py-4 rounded-lg cursor-pointer font-bold text-lg hover:bg-white hover:text-secondary transition-colors ease duration-500"
                        >
                            Explore More Scholarships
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
                                <h2 className="text-2xl font-bold text-gray-900">Share Scholarship with Child</h2>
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
                                    <p className="text-gray-600 text-lg">Select which child you want to share this scholarship with:</p>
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
        </div>
    );
};

export default ScholarshipProfile;
