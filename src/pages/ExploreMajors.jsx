import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useActivityLogger } from '../hooks/useActivityLogger';
import { 
    FaGraduationCap, 
    FaUniversity, 
    FaTimes,
    FaChevronRight,
    FaBookOpen,
    FaUsers
} from 'react-icons/fa';
import { FiSearch, FiStar } from 'react-icons/fi';
import BannerBg from "../assets/images/contents/bannerexploremajors.png";
import Banner from "../components/Banner.jsx";

const ExploreMajors = () => {
    const navigate = useNavigate();
    const { logSearch, log, logPageView } = useActivityLogger();
    const [majors, setMajors] = useState([]);
    const [filteredMajors, setFilteredMajors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedMajor, setSelectedMajor] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const loadMajors = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const universitiesCollection = collection(db, 'universities');
            const snapshot = await getDocs(universitiesCollection);

            const majorsMap = new Map(); // Use Map to track unique majors with their universities

            snapshot.docs.forEach(doc => {
                const data = doc.data();
                const university = {
                    id: doc.id,
                    name: data.name || 'Unknown University',
                    country: data.country || 'Unknown',
                    ranking: data.ranking || 'N/A',
                    image: typeof data.image === 'string' ? data.image : (data.image?.url || '')
                };

                if (data.majors && Array.isArray(data.majors)) {
                    data.majors.forEach(major => {
                        let majorName;
                        let majorRanking = 'N/A';

                        // Handle both old format (string) and new format (object)
                        if (typeof major === 'string') {
                            majorName = major;
                        } else if (typeof major === 'object' && major.majorName) {
                            majorName = major.majorName;
                            majorRanking = major.majorRanking || 'N/A';
                        }

                        if (majorName) {
                            if (!majorsMap.has(majorName)) {
                                majorsMap.set(majorName, {
                                    name: majorName,
                                    universities: [],
                                    totalUniversities: 0
                                });
                            }

                            const majorData = majorsMap.get(majorName);
                            majorData.universities.push({
                                ...university,
                                majorRanking: majorRanking
                            });
                            majorData.totalUniversities = majorData.universities.length;
                        }
                    });
                }
            });

            // Convert Map to Array and sort alphabetically
            const majorsArray = Array.from(majorsMap.values()).sort((a, b) => 
                a.name.localeCompare(b.name)
            );

            setMajors(majorsArray);
            console.log('Loaded majors:', majorsArray.length);
        } catch (err) {
            console.error('Error loading majors:', err);
            setError('Failed to load majors. Please try again.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadMajors();
        // Log page view activity
        logPageView('explore-majors', 'majors');
    }, [loadMajors, logPageView]);

    const filterMajors = useCallback(() => {
        if (!searchTerm.trim()) {
            setFilteredMajors(majors);
        } else {
            const filtered = majors.filter(major =>
                major.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredMajors(filtered);
            
            // Log search activity for majors
            logSearch(searchTerm, 'majors');
        }
    }, [majors, searchTerm, logSearch]);

    useEffect(() => {
        filterMajors();
    }, [filterMajors]);

    const handleMajorClick = (major) => {
        setSelectedMajor(major);
        setIsModalOpen(true);
        
        // Log major view activity with enhanced tracking
        log({
            type: 'view_major',
            majorName: major.name,
            targetType: 'major',
            keyword: major.name.toLowerCase(), // Add keyword for better pattern matching
            additionalData: {
                totalUniversities: major.totalUniversities,
                action: 'view_major_details',
                universitiesAvailable: major.universities ? major.universities.length : 0
            }
        });
    };

    const handleUniversityClick = (universityId) => {
        setIsModalOpen(false);
        
        // Log university selection from major exploration
        log({
            type: 'view_profile',
            targetId: universityId,
            targetType: 'university',
            keyword: selectedMajor ? selectedMajor.name.toLowerCase() : '',
            additionalData: {
                source: 'explore_majors',
                majorName: selectedMajor ? selectedMajor.name : '',
                action: 'navigate_to_university_from_major'
            }
        });
        
        navigate(`/university/${universityId}`);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedMajor(null);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading majors...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-red-600 mb-4">{error}</p>
                    <button 
                        onClick={loadMajors}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full flex-col justify-between items-center">
            <div className="flex flex-col gap-10 lg:gap-20">
                <Banner
                    bannerindex1image={BannerBg}
                    bannerTitleClassName="px-6 sm:px-12 lg:px-0 text-white font-bold text-4xl lg:text-5xl text-center lg:text-left leading-tight"
                    bannerTitle="Explore Academic Majors"
                    bannerSubTitleClassName="text-white font-semibold text-lg"
                    bannerSubTitle="Discover academic programs offered by universities worldwide and find the perfect major for your future career."
                    buttonNavigation="/explore-majors#explore"
                    buttonClassName="mt-6 px-6 py-2 bg-primary text-black font-bold rounded-full hover:bg-tertiary hover:text-black transition-colors duration-500"
                    buttonName="Explore Majors">
                </Banner>

                <div id="explore" className="container mx-auto">
                    <div className="px-6 sm:px-12 lg:px-20 3xl:px-0 gap-20">
                        <div className="w-full flex flex-col justify-between items-center xl:items-start gap-10">
                            <div className="w-full flex flex-col xl:flex-row justify-between items-end gap-16">
                                <div className="w-1/2 flex flex-col justify-between items-start gap-2">
                                    <h3 className="text-2xl sm:text-3xl text-black font-bold">Explore Academic Majors</h3>

                                    <h4 className="text-lg text-black font-normal 2xl:max-w-2xl">
                                        Find your ideal academic major from thousands of programs offered by top universities
                                        across the globe, tailored to your interests and career goals.
                                    </h4>

                                    {/* Search Input */}
                                    <div className="w-full relative mt-5">
                                        <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-black w-5 h-5" />
                                        <input
                                            type="text"
                                            placeholder="Search for majors, programs, or fields of study..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full pl-12 pr-4 py-2 border border-gray-300 rounded-full text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                        />
                                    </div>
                                </div>

                                <div className="w-1/2">
                                    <div className="flex flex-wrap justify-end items-center gap-2">
                                        <div className="text-gray-600 text-sm">
                                            Showing {filteredMajors.length} of {majors.length} majors
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Majors Count */}
                            <div className="flex flex-col justify-center items-start gap-1">
                                <h4 className="text-lg text-black font-semibold">Academic Majors</h4>
                                <p className="text-gray-600 text-lg">
                                    Showing {filteredMajors.length} majors available
                                </p>
                            </div>

                            {/* Majors Grid */}
                            {filteredMajors.length === 0 ? (
                                <div className="text-center py-20">
                                    <div className="text-gray-300 mb-4">
                                        <FaBookOpen className="w-16 h-16 mx-auto" />
                                    </div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                        {searchTerm ? 'No majors found' : 'No majors available'}
                                    </h3>
                                    <p className="text-gray-600">
                                        {searchTerm ? 'Try adjusting your search criteria' : 'Please check back later'}
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
                                    {filteredMajors.map((major, index) => (
                                        <div
                                            key={index}
                                            onClick={() => handleMajorClick(major)}
                                            className="bg-white h-[10rem] flex flex-col justify-between items-center rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 ease-out hover:scale-[1.02] cursor-pointer group"
                                        >
                                            <div className="flex flex-col justify-between items-start gap-2 w-full">
                                                <div className="p-4 flex flex-col justify-between items-start gap-2">
                                                    <div className="flex flex-col justify-between items-start gap-1">
                                                        <h3 className="font-bold text-lg line-clamp-2 group-hover:text-blue-600 transition-colors">{major.name}</h3>
                                                        <div className="flex items-center gap-2 text-gray-600 text-sm">
                                                            <FaUniversity className="text-xs" />
                                                            <span>
                                                                {major.totalUniversities} universit{major.totalUniversities !== 1 ? 'ies' : 'y'}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                                                            <FaUsers className="text-xs" />
                                                            <span>Click to view universities</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <button 
                                                className="w-full mx-4 bg-secondary cursor-pointer text-white py-3 px-4 hover:bg-primary transition-colors ease-out duration-300"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleMajorClick(major);
                                                }}
                                            >
                                                View Universities
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Universities Modal */}
            {isModalOpen && selectedMajor && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white max-w-4xl w-full max-h-[80vh] overflow-y-auto rounded-lg">
                        <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">
                                        {selectedMajor.name}
                                    </h2>
                                    <p className="text-gray-600 mt-1">
                                        Available at {selectedMajor.totalUniversities} universit{selectedMajor.totalUniversities !== 1 ? 'ies' : 'y'}
                                    </p>
                                </div>
                                <button
                                    onClick={closeModal}
                                    className="text-gray-500 hover:text-gray-700 transition-colors"
                                >
                                    <FaTimes className="text-xl" />
                                </button>
                            </div>
                        </div>

                        <div className="p-6">
                            <div className="grid gap-4">
                                {selectedMajor.universities.map((university) => (
                                    <div
                                        key={university.id}
                                        onClick={() => handleUniversityClick(university.id)}
                                        className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group"
                                    >
                                        {university.image && (
                                            <img
                                                src={university.image}
                                                alt={university.name}
                                                className="w-16 h-16 rounded-lg object-cover"
                                                onError={(e) => {
                                                    e.target.style.display = 'none';
                                                }}
                                            />
                                        )}
                                        
                                        <div className="flex-1">
                                            <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                                                {university.name}
                                            </h3>
                                            <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                                                <span>{university.country}</span>
                                                {university.ranking !== 'N/A' && (
                                                    <span>Ranking: #{university.ranking}</span>
                                                )}
                                                {university.majorRanking !== 'N/A' && (
                                                    <span>Major Ranking: #{university.majorRanking}</span>
                                                )}
                                            </div>
                                        </div>
                                        
                                        <FaChevronRight className="text-gray-400 group-hover:text-blue-600 transition-colors" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ExploreMajors;
