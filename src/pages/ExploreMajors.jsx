import { useState, useEffect, useCallback, useRef } from 'react';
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
import { FiSearch, FiStar, FiChevronDown, FiChevronLeft, FiChevronRight, FiFilter } from 'react-icons/fi';
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from 'motion/react';
import BannerBg from "../assets/images/contents/bannerexploremajors.png";
import Banner from "../components/Banner.jsx";

const ExploreMajors = () => {
    const navigate = useNavigate();
    const { logSearch, log, logPageView } = useActivityLogger();
    const [majors, setMajors] = useState([]);
    const [filteredMajors, setFilteredMajors] = useState([]);
    const [displayedMajors, setDisplayedMajors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedMajor, setSelectedMajor] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalMajors, setTotalMajors] = useState(0);
    const [majorsPerPage] = useState(20);
    
    // Sorting state
    const [sortOption, setSortOption] = useState('name-asc');
    const [dropdownOpen, setDropdownOpen] = useState({ sort: false });
    
    // Refs
    const dropdownRefs = useRef({});
    const dropdownOpenRef = useRef({ sort: false });

    // Sorting function
    const applySorting = useCallback((majorsArray, sortType) => {
        const sortedMajors = [...majorsArray];
        
        switch (sortType) {
            case 'name-asc':
                return sortedMajors.sort((a, b) => a.name.localeCompare(b.name));
            case 'name-desc':
                return sortedMajors.sort((a, b) => b.name.localeCompare(a.name));
            case 'universities-asc':
                return sortedMajors.sort((a, b) => a.totalUniversities - b.totalUniversities);
            case 'universities-desc':
                return sortedMajors.sort((a, b) => b.totalUniversities - a.totalUniversities);
            case 'popular':
                // Sort by number of universities (more universities = more popular)
                return sortedMajors.sort((a, b) => b.totalUniversities - a.totalUniversities);
            default:
                return sortedMajors;
        }
    }, []);

    // Skeleton component for loading state
    const MajorSkeleton = () => (
        <div className="bg-white h-[10rem] flex flex-col justify-between items-center rounded-2xl border border-gray-200 overflow-hidden animate-pulse">
            <div className="flex flex-col justify-between items-start gap-2 w-full">
                <div className="p-4 flex flex-col justify-between items-start gap-2">
                    <div className="flex flex-col justify-between items-start gap-1">
                        {/* Title skeleton - matches h3 with font-bold text-lg */}
                        <div className="h-6 bg-gray-300 rounded w-4/5 mb-1"></div>
                        
                        {/* University count skeleton - matches university info with icon */}
                        <div className="flex items-center gap-2 text-gray-600 text-sm">
                            <div className="w-3 h-3 bg-gray-300 rounded"></div>
                            <div className="h-4 bg-gray-300 rounded w-24"></div>
                        </div>
                        
                        {/* Click to view skeleton - matches second info line with icon */}
                        <div className="flex items-center gap-2 mt-2">
                            <div className="w-3 h-3 bg-gray-300 rounded"></div>
                            <div className="h-3 bg-gray-300 rounded w-32"></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Button skeleton - matches exact button structure at bottom */}
            <div className="w-full mx-4 bg-gray-300 h-12 mb-0"></div>
        </div>
    );

    // Handle page change
    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages && newPage !== currentPage) {
            setCurrentPage(newPage);
            
            // Calculate displayed majors for new page
            const startIndex = (newPage - 1) * majorsPerPage;
            const endIndex = startIndex + majorsPerPage;
            const majorsForPage = filteredMajors.slice(startIndex, endIndex);
            setDisplayedMajors(majorsForPage);
            
            // Scroll to top of majors section
            const exploreSection = document.getElementById('explore');
            if (exploreSection) {
                exploreSection.scrollIntoView({ behavior: 'smooth' });
            }
        }
    };

    // Sort handler
    const handleSortChange = useCallback((sortType) => {
        setSortOption(sortType);
        
        // Close sort dropdown
        const newDropdownOpen = {
            ...dropdownOpenRef.current,
            sort: false
        };
        dropdownOpenRef.current = newDropdownOpen;
        setDropdownOpen(newDropdownOpen);
        
        // Log sort activity
        log({
            type: 'filter',
            filterType: 'sort',
            filterValue: sortType,
            targetType: 'major'
        });
    }, [log]);

    // Dropdown toggle handler
    const handleDropdownToggle = useCallback((type) => {
        const newDropdownOpen = {
            ...dropdownOpenRef.current,
            [type]: !dropdownOpenRef.current[type]
        };
        dropdownOpenRef.current = newDropdownOpen;
        setDropdownOpen(newDropdownOpen);
    }, []);

    // Get page numbers for pagination
    const getPageNumbers = () => {
        const pages = [];
        const maxVisiblePages = 5;

        if (totalPages <= maxVisiblePages) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            let start = Math.max(1, currentPage - 2);
            let end = Math.min(totalPages, start + maxVisiblePages - 1);

            if (end - start < maxVisiblePages - 1) {
                start = Math.max(1, end - maxVisiblePages + 1);
            }

            for (let i = start; i <= end; i++) {
                pages.push(i);
            }
        }

        return pages;
    };

    // Sort dropdown component
    const SortDropdown = () => {
        const sortOptions = [
            { value: 'name-asc', label: '🔤 Name A-Z' },
            { value: 'name-desc', label: '🔤 Name Z-A' },
            { value: 'universities-desc', label: '🏫 Most Universities' },
            { value: 'universities-asc', label: '🏫 Least Universities' },
            { value: 'popular', label: '⭐ Most Popular' }
        ];

        const currentSortLabel = sortOptions.find(option => option.value === sortOption)?.label || 'Sort by';
        const isOpen = dropdownOpen.sort || false;

        return (
            <div className="relative" ref={el => dropdownRefs.current.sort = el}>
                <button
                    onClick={() => handleDropdownToggle('sort')}
                    className={`px-4 py-3 border rounded-full bg-white flex justify-between items-center gap-8 hover:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary w-auto min-w-[200px] transition-all duration-200 ${
                        sortOption !== 'name-asc' 
                            ? 'border-blue-500 bg-blue-50 text-blue-700' 
                            : 'border-gray2nd'
                    }`}
                >
                    <span className="text-sm font-medium">
                        {currentSortLabel}
                    </span>
                    <FiChevronDown className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: -10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.95 }}
                            transition={{ duration: 0.15, ease: "easeOut" }}
                            className="absolute z-50 w-full mt-2 bg-white border border-gray-300 rounded-lg shadow-xl max-h-60 overflow-hidden"
                        >
                            <div className="max-h-60 overflow-y-auto">
                                {sortOptions.map((option, index) => (
                                    <button
                                        key={`sort-${index}-${option.value}`}
                                        onClick={() => handleSortChange(option.value)}
                                        className={`w-full px-4 py-2 text-left hover:bg-gray-100 text-sm transition-colors duration-150 ${
                                            sortOption === option.value ? 'bg-blue-50 text-blue-600 font-medium' : ''
                                        }`}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        );
    };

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

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            const currentDropdownOpen = dropdownOpenRef.current;
            const openDropdowns = Object.keys(currentDropdownOpen).filter(key => currentDropdownOpen[key]);

            if (openDropdowns.length > 0) {
                let shouldClose = true;
                
                openDropdowns.forEach(dropdownType => {
                    const dropdownElement = dropdownRefs.current[dropdownType];
                    if (dropdownElement && dropdownElement.contains(event.target)) {
                        shouldClose = false;
                    }
                });

                if (shouldClose) {
                    const newDropdownOpen = {};
                    Object.keys(currentDropdownOpen).forEach(key => {
                        newDropdownOpen[key] = false;
                    });
                    dropdownOpenRef.current = newDropdownOpen;
                    setDropdownOpen(newDropdownOpen);
                }
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const filterMajors = useCallback(() => {
        let result = majors;
        
        // Apply search filter
        if (searchTerm.trim()) {
            result = majors.filter(major =>
                major.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
            
            // Log search activity for majors
            logSearch(searchTerm, 'majors');
        }
        
        // Apply sorting
        result = applySorting(result, sortOption);
        
        // Update filtered majors
        setFilteredMajors(result);
        setTotalMajors(result.length);
        setTotalPages(Math.ceil(result.length / majorsPerPage));
        
        // Reset to first page when filtering
        setCurrentPage(1);
        
        // Calculate displayed majors for current page
        const startIndex = 0; // Always start from first page after filtering
        const endIndex = startIndex + majorsPerPage;
        const majorsForPage = result.slice(startIndex, endIndex);
        setDisplayedMajors(majorsForPage);
    }, [majors, searchTerm, sortOption, majorsPerPage, logSearch, applySorting]);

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

                                        {/* Search Input Skeleton */}
                                        <div className="w-full relative mt-5">
                                            <div className="w-full h-12 bg-gray-300 rounded-full animate-pulse"></div>
                                        </div>
                                    </div>

                                    <div className="w-1/2">
                                        <div className="flex flex-wrap justify-end items-center gap-2">
                                            <div className="h-4 bg-gray-300 rounded w-32 animate-pulse"></div>
                                        </div>
                                    </div>
                                </div>

                                {/* Loading State with Skeleton Grid */}
                                <div className="flex justify-between items-start gap-4 w-full">
                                    <div className="flex flex-col justify-center items-start gap-1">
                                        <div className="h-6 bg-gray-300 rounded w-32 animate-pulse mb-2"></div>
                                        <div className="h-4 bg-gray-300 rounded w-48 animate-pulse"></div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className="h-4 bg-gray-300 rounded w-20 animate-pulse"></div>
                                        <div className="h-10 bg-gray-300 rounded-full w-40 animate-pulse"></div>
                                    </div>
                                </div>

                                {/* Skeleton Grid */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6 mb-8 w-full">
                                    {[...Array(12)].map((_, index) => (
                                        <MajorSkeleton key={index} />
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
                                            Showing {totalMajors} of {majors.length} majors
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Majors Count and Sort */}
                            <div className="flex justify-between items-start gap-4 w-full">
                                <div className="flex flex-col justify-center items-start gap-1">
                                    <h4 className="text-lg text-black font-semibold">Academic Majors</h4>
                                    <p className="text-gray-600 text-sm">
                                        Showing {displayedMajors.length} majors (Page {currentPage} from {totalPages})
                                    </p>
                                    {sortOption !== 'name-asc' && (
                                        <p className="text-blue-600 text-xs">
                                            Sorted by: {(() => {
                                                const currentSort = [
                                                    { value: 'name-asc', label: 'Name A-Z' },
                                                    { value: 'name-desc', label: 'Name Z-A' },
                                                    { value: 'universities-desc', label: 'Most Universities' },
                                                    { value: 'universities-asc', label: 'Least Universities' },
                                                    { value: 'popular', label: 'Most Popular' }
                                                ].find(option => option.value === sortOption);
                                                return currentSort ? currentSort.label : 'Unknown';
                                            })()}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <FiFilter className="w-4 h-4" />
                                        <span className="text-sm font-medium">Sort by:</span>
                                    </div>
                                    <SortDropdown />
                                </div>
                            </div>

                            {/* Majors Grid */}
                            {loading ? (
                                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6 mb-8 w-full">
                                    {[...Array(12)].map((_, index) => (
                                        <MajorSkeleton key={index} />
                                    ))}
                                </div>
                            ) : displayedMajors.length === 0 ? (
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
                                <>
                                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6 mb-8 w-full">
                                        {displayedMajors.map((major, index) => (
                                            <div
                                                key={index}
                                                onClick={() => handleMajorClick(major)}
                                                className="bg-white h-[10rem] flex flex-col justify-between items-center rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 ease-out hover:scale-[1.02] group"
                                            >
                                                <div className="flex flex-col justify-between items-start gap-2 w-full">
                                                    <div className="p-4 flex flex-col justify-between items-start gap-2">
                                                        <div className="flex flex-col justify-between items-start gap-1">
                                                            <h3 className="font-bold text-lg line-clamp-2 transition-colors">{major.name}</h3>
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

                                    {/* Pagination */}
                                    {totalPages > 1 && (
                                        <div className="flex flex-col justify-center items-center gap-4 mb-10 xl:mb-20 w-full">
                                            <div className="text-sm text-gray-600">
                                                Showing {((currentPage - 1) * majorsPerPage) + 1} - {Math.min(currentPage * majorsPerPage, totalMajors)} from {totalMajors} majors
                                            </div>

                                            <div className="flex items-center space-x-2">
                                                <button
                                                    onClick={() => handlePageChange(currentPage - 1)}
                                                    disabled={currentPage === 1}
                                                    className={`px-4 py-2 cursor-pointer rounded-lg border transition-colors ${
                                                        currentPage === 1
                                                            ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                                            : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                                                    }`}
                                                >
                                                    <FiChevronLeft className="w-5 h-5" />
                                                </button>

                                                {getPageNumbers().map((pageNum) => (
                                                    <button
                                                        key={pageNum}
                                                        onClick={() => handlePageChange(pageNum)}
                                                        className={`px-4 py-2 cursor-pointer rounded-lg border transition-colors ${
                                                            currentPage === pageNum
                                                                ? 'border-blue-500 bg-blue-500 text-white'
                                                                : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                                                        }`}
                                                    >
                                                        {pageNum}
                                                    </button>
                                                ))}

                                                <button
                                                    onClick={() => handlePageChange(currentPage + 1)}
                                                    disabled={currentPage === totalPages}
                                                    className={`px-4 py-2 cursor-pointer rounded-lg border transition-colors ${
                                                        currentPage === totalPages
                                                            ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                                            : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                                                    }`}
                                                >
                                                    <FiChevronRight className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Universities Modal */}
            {isModalOpen && selectedMajor && (
                <div className="fixed inset-0 bg-black/80 bg-opacity-50 flex items-center justify-center z-50 p-4">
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
                                    className="text-gray-500 hover:text-gray-700 cursor-pointer transition-colors"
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
                                            <h3 className="font-semibold text-gray-900 transition-colors">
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
                                        
                                        <FaChevronRight className="text-gray-400transition-colors" />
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
