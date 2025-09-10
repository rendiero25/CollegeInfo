import { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { useActivityLogger } from '../hooks/useActivityLogger';
import { useBookmark } from '../hooks/useBookmark';
import { 
    FaGraduationCap, 
    FaUniversity, 
    FaArrowLeft,
    FaExternalLinkAlt,
    FaList,
    FaDollarSign,
    FaFileAlt,
    FaGlobe,
    FaStar,
    FaBookmark
} from 'react-icons/fa';
import { FiStar } from 'react-icons/fi';
// eslint-disable-next-line no-unused-vars
import { motion } from 'motion/react';
import Banner from "../components/Banner.jsx";
import BannerBg from "../assets/images/contents/bannerexploremajors.png";

const MajorDetail = () => {
    const { universityId, majorName } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const { log, logPageView } = useActivityLogger();
    const { toggleMajorBookmark, checkMajorBookmark, loading: bookmarkLoading } = useBookmark();
    
    const [majorData, setMajorData] = useState(null);
    const [universityData, setUniversityData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isBookmarked, setIsBookmarked] = useState(false);

    useEffect(() => {
        const loadMajorData = async () => {
            setLoading(true);
            setError('');

            try {
                // Try to get data from navigation state first
                if (location.state?.majorData) {
                    setMajorData(location.state.majorData);
                    setUniversityData(location.state.majorData.university);
                    setLoading(false);
                    return;
                }

                // If no state data, fetch from Firestore
                const universityDoc = await getDoc(doc(db, 'universities', universityId));
                if (universityDoc.exists()) {
                    const universityInfo = universityDoc.data();
                    const decodedMajorName = decodeURIComponent(majorName);
                    
                    // Find the specific major
                    const major = universityInfo.majors?.find(m => 
                        (typeof m === 'object' && m.majorName === decodedMajorName) ||
                        (typeof m === 'string' && m === decodedMajorName)
                    );

                    if (major) {
                        const majorInfo = typeof major === 'object' ? major : {
                            majorName: major,
                            majorCategory: 'Other',
                            majorRanking: 'N/A',
                            majorDescription: '',
                            majorPrograms: [],
                            majorRequirements: [],
                            majorTuitionFee: '',
                            majorUrl: ''
                        };

                        setMajorData({
                            ...majorInfo,
                            universityName: universityInfo.name,
                            country: universityInfo.country
                        });
                        setUniversityData({
                            id: universityId,
                            name: universityInfo.name,
                            country: universityInfo.country,
                            ranking: universityInfo.ranking,
                            image: universityInfo.image,
                            url: universityInfo.url || universityInfo.website,
                            website: universityInfo.website
                        });
                        
                        console.log('University data loaded:', {
                            id: universityId,
                            name: universityInfo.name
                        });
                    } else {
                        setError('Major not found');
                    }
                } else {
                    setError('University not found');
                }
            } catch (err) {
                console.error('Error loading major data:', err);
                setError('Failed to load major data');
            } finally {
                setLoading(false);
            }
        };

        loadMajorData();

        // Log page view
        if (currentUser) {
            logPageView('major-detail', `${universityId}-${majorName}`);
        }
    }, [universityId, majorName, location.state, currentUser, logPageView]);

    // Check bookmark status
    useEffect(() => {
        const checkBookmarkStatus = async () => {
            if (currentUser && universityId && majorName) {
                try {
                    const bookmarkStatus = await checkMajorBookmark(universityId, decodeURIComponent(majorName));
                    setIsBookmarked(bookmarkStatus);
                } catch (error) {
                    console.error('Error checking bookmark status:', error);
                }
            }
        };

        checkBookmarkStatus();
    }, [currentUser, universityId, majorName, checkMajorBookmark]);

    const handleUniversityClick = () => {
        // Check if universityId exists
        const targetUniversityId = universityId || universityData?.id;
        
        console.log('University click attempt:', {
            universityId,
            universityDataId: universityData?.id,
            targetUniversityId
        });
        
        if (!targetUniversityId) {
            console.error('No university ID available');
            return;
        }
        
        if (currentUser) {
            log({
                type: 'click',
                targetType: 'university',
                targetId: targetUniversityId,
                metadata: {
                    source: 'major_detail',
                    majorName: majorData?.majorName
                }
            });
        }
        navigate(`/university/${targetUniversityId}`);
    };

    const handleExternalLinkClick = (url, linkType) => {
        if (currentUser) {
            log({
                type: 'external_link',
                targetType: linkType,
                targetId: url,
                metadata: {
                    majorName: majorData?.majorName,
                    universityName: universityData?.name
                }
            });
        }
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    // Handle bookmark toggle
    const handleBookmarkToggle = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        console.log('Bookmark button clicked!', { majorData, universityData, currentUser });
        
        if (!majorData || !universityData) {
            console.error('Missing data for bookmark:', { majorData: !!majorData, universityData: !!universityData });
            return;
        }
        
        try {
            const majorBookmarkData = {
                ...majorData,
                universityId: universityId,
                university: universityData
            };
            
            console.log('Attempting to toggle bookmark with data:', majorBookmarkData);
            
            const newBookmarkStatus = await toggleMajorBookmark(majorBookmarkData);
            setIsBookmarked(newBookmarkStatus);
            
            // Show feedback to user
            if (newBookmarkStatus) {
                console.log('Major bookmarked successfully');
            } else {
                console.log('Major bookmark removed');
            }
        } catch (error) {
            console.error('Error toggling bookmark:', error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Banner
                    bannerindex1image={BannerBg}
                    bannerTitleClassName="px-6 sm:px-12 lg:px-0 text-white font-bold text-4xl lg:text-5xl text-center lg:text-left leading-tight"
                    bannerTitle="Major Information"
                    bannerSubTitleClassName="text-white font-semibold text-lg text-center lg:text-left"
                    bannerSubTitle="Detailed information about the major program"
                />
                <div className="container mx-auto px-6 py-12">
                    <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Banner
                    bannerindex1image={BannerBg}
                    bannerTitleClassName="px-6 sm:px-12 lg:px-0 text-white font-bold text-4xl lg:text-5xl text-center lg:text-left leading-tight"
                    bannerTitle="Major Information"
                    bannerSubTitleClassName="text-white font-semibold text-lg text-center lg:text-left"
                    bannerSubTitle="Detailed information about the major program"
                />
                <div className="container mx-auto px-6 py-12">
                    <div className="text-center">
                        <p className="text-red-600 mb-4">{error}</p>
                        <button 
                            onClick={() => navigate('/explore-majors')}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            Back to Explore Majors
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Banner
                bannerindex1image={BannerBg}
                bannerTitleClassName="px-6 sm:px-12 lg:px-0 text-white font-bold text-4xl lg:text-5xl text-center lg:text-left leading-tight"
                bannerTitle={majorData?.majorName || 'Major Information'}
                bannerSubTitleClassName="text-white font-semibold text-lg text-center lg:text-left"
                bannerSubTitle={`at ${universityData?.name || 'University'}`}
            />

            <div className="container mx-auto px-6 py-12">
                {/* Back Button */}
                {/* <motion.button
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => navigate('/explore-majors')}
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-8 transition-colors"
                >
                    <FaArrowLeft className="text-sm" />
                    <span>Back to Explore Majors</span>
                </motion.button> */}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-2">
                        {/* Major Header */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white rounded-2xl border border-gray2nd p-8"
                        >
                            <div className="flex items-start gap-6">
                                <div className="size-16 bg-secondary rounded-full flex items-center justify-center">
                                    <FaGraduationCap className="text-white text-2xl" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-2">
                                        <h1 className="text-3xl font-bold text-gray-800">
                                            {majorData?.majorName}
                                        </h1>
                                        {/* Bookmark Button */}
                                        {currentUser && (
                                            <button 
                                                onClick={handleBookmarkToggle}
                                                disabled={bookmarkLoading}
                                                type="button"
                                                style={{ 
                                                    pointerEvents: 'auto', 
                                                    position: 'relative', 
                                                    zIndex: 10,
                                                    userSelect: 'none'
                                                }}
                                                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-colors ease duration-300 ${
                                                    bookmarkLoading 
                                                        ? 'bg-gray-400 text-white cursor-not-allowed' 
                                                        : isBookmarked 
                                                            ? 'bg-red-600 text-white hover:bg-red-700 cursor-pointer' 
                                                            : 'bg-secondary text-white hover:bg-primary hover:text-secondary cursor-pointer'
                                                }`}
                                            >
                                                <FaBookmark className={`w-4 h-4 ${bookmarkLoading ? 'animate-pulse' : ''}`} />
                                                {bookmarkLoading 
                                                    ? 'Processing...' 
                                                    : isBookmarked 
                                                        ? 'Bookmarked' 
                                                        : 'Bookmark'
                                                }
                                            </button>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap gap-4 text-sm">
                                        <div className="flex items-center gap-1 text-purple-600">
                                            <FaList className="text-xs" />
                                            <span>{majorData?.majorCategory}</span>
                                        </div>
                                        {majorData?.majorRanking && majorData?.majorRanking !== 'N/A' && (
                                            <div className="flex items-center gap-1 text-orange-600">
                                                <FiStar className="text-xs" />
                                                <span>Ranking: {majorData?.majorRanking}</span>
                                            </div>
                                        )}
                                        <div className="flex items-center gap-1 text-green-600">
                                            <FaGlobe className="text-xs" />
                                            <span>{majorData?.country}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Major Description */}
                        {majorData?.majorDescription && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="bg-white rounded-2xl border border-gray2nd p-8"
                            >
                                <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    <FaFileAlt className="text-blue-600" />
                                    Description
                                </h2>
                                <p className="text-gray-600 leading-relaxed">
                                    {majorData.majorDescription}
                                </p>
                            </motion.div>
                        )}

                        {/* Programs */}
                        {majorData?.majorPrograms && majorData.majorPrograms.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="bg-white rounded-2xl border border-gray2nd p-8"
                            >
                                <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    <FaGraduationCap className="text-blue-600" />
                                    Programs
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {majorData.majorPrograms.map((program, index) => (
                                        <div key={index} className="bg-blue-50 rounded-lg p-3 text-blue-800">
                                            {program}
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {/* Requirements */}
                        {majorData?.majorRequirements && majorData.majorRequirements.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="bg-white rounded-2xl border border-gray2nd p-8"
                            >
                                <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    <FaList className="text-blue-600" />
                                    Requirements
                                </h2>
                                <div className="space-y-2">
                                    {majorData.majorRequirements.map((requirement, index) => (
                                        <div key={index} className="flex items-start gap-3">
                                            <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                                            <span className="text-gray-600">
                                                {typeof requirement === 'object' 
                                                    ? `${requirement.type}${requirement.subItem ? ' ' + requirement.subItem : ''} ${requirement.value}`
                                                    : requirement
                                                }
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-2">
                        {/* University Info */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="bg-white rounded-2xl border border-gray2nd p-6 relative z-10"
                            style={{ pointerEvents: 'auto' }}
                        >
                            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <FaUniversity className="text-blue-600" />
                                University
                            </h3>
                            <div className="space-y-4" style={{ pointerEvents: 'auto' }}>
                                <div>
                                    <h4 className="font-semibold text-gray-800">{universityData?.name}</h4>
                                    <p className="text-gray-600 text-sm">{universityData?.country}</p>
                                    {universityData?.ranking && universityData.ranking !== 'N/A' && (
                                        <div className="flex items-center gap-1 text-orange-600 text-sm mt-1">
                                            <FaStar className="text-xs" />
                                            <span>Ranking: {universityData.ranking}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Debug info */}
                                {(() => {
                                    console.log('Button render debug:', {
                                        universityId,
                                        universityDataId: universityData?.id,
                                        isDisabled: !universityId && !universityData?.id,
                                        hasHandleClick: typeof handleUniversityClick === 'function'
                                    });
                                    return null;
                                })()}

                                <div 
                                    className={`w-full py-2 px-4 rounded-lg transition-all duration-200 text-center cursor-pointer ${
                                        !universityId && !universityData?.id
                                            ? 'bg-gray-400 text-gray-600 cursor-not-allowed opacity-50'
                                            : 'bg-blue-600 text-white cursor-pointer hover:bg-blue-700 active:bg-blue-800 hover:shadow-lg'
                                    }`}
                                    onClick={(e) => {
                                        console.log('Button clicked!', e);
                                        e.preventDefault();
                                        e.stopPropagation();
                                        if (universityId || universityData?.id) {
                                            handleUniversityClick();
                                        }
                                    }}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            if (universityId || universityData?.id) {
                                                handleUniversityClick();
                                            }
                                        }
                                    }}
                                    style={{ 
                                        pointerEvents: 'auto', 
                                        position: 'relative', 
                                        zIndex: 20,
                                        userSelect: 'none'
                                    }}
                                >
                                    View University Details
                                </div>
                            </div>
                        </motion.div>

                        {/* Additional Info */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="bg-white rounded-2xl border border-gray2nd p-6"
                        >
                            <h3 className="text-xl font-bold text-gray-800 mb-4">Additional Information</h3>
                            <div className="space-y-4">
                                {majorData?.majorTuitionFee && (
                                    <div className="flex items-center gap-2 text-green-600">
                                        <FaDollarSign className="text-sm" />
                                        <div>
                                            <span className="font-medium">Tuition Fee:</span>
                                            <p className="text-gray-600 text-sm">{majorData.majorTuitionFee}</p>
                                        </div>
                                    </div>
                                )}
                                
                                {majorData?.majorUrl && (
                                    <button
                                        onClick={() => handleExternalLinkClick(majorData.majorUrl, 'major_url')}
                                        className="flex cursor-pointer items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
                                    >
                                        <FaExternalLinkAlt className="text-sm" />
                                        <span>Visit Major Website</span>
                                    </button>
                                )}
                                
                                {universityData?.url && (
                                    <button
                                        onClick={() => handleExternalLinkClick(universityData.url, 'university_url')}
                                        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
                                    >
                                        <FaExternalLinkAlt className="text-sm" />
                                        <span>Visit University Website</span>
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MajorDetail;
