import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { useActivityLogger } from '../hooks/useActivityLogger';
import { 
    FaGraduationCap, 
    FaUniversity, 
    FaTimes,
    FaChevronRight,
    FaBookOpen,
    FaList
} from 'react-icons/fa';
import { FiSearch, FiStar, FiChevronDown, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from 'motion/react';
import BannerBg from "../assets/images/contents/bannerexploremajors.png";
import Banner from "../components/Banner.jsx";

const ExploreMajors = () => {
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const { logSearch, log, logPageView } = useActivityLogger();
    
    // Main state
    const [majorCategories, setMajorCategories] = useState([]);
    const [majorsData, setMajorsData] = useState(new Map()); // category -> majors map
    const [universitiesData, setUniversitiesData] = useState(new Map()); // major -> universities map
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    
    // Modal states
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [selectedMajor, setSelectedMajor] = useState(null);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [isMajorModalOpen, setIsMajorModalOpen] = useState(false);
    
    // Pagination state for categories
    const [currentPage, setCurrentPage] = useState(1);
    const [categoriesPerPage] = useState(25);
    
    // Sorting state
    const [sortOption, setSortOption] = useState('name-asc');
    const [dropdownOpen, setDropdownOpen] = useState({ sort: false });
    
    // Refs
    const dropdownRefs = useRef({});
    const dropdownOpenRef = useRef({ sort: false });

    // Load major categories from metadata
    const loadMajorCategories = useCallback(async () => {
        try {
            const categoriesDoc = await getDoc(doc(db, 'metadata', 'major-categories'));
            if (categoriesDoc.exists()) {
                const categoriesData = categoriesDoc.data();
                return categoriesData.list || [];
            }
            return [];
        } catch (error) {
            console.error('Error loading major categories:', error);
            return [];
        }
    }, []);

    // Load majors and universities data
    const loadMajorsAndUniversities = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            // Load major categories
            const categories = await loadMajorCategories();
            
            // Load universities data
            const universitiesCollection = collection(db, 'universities');
            const snapshot = await getDocs(universitiesCollection);

            const majorsMap = new Map(); // category -> majors set
            const universitiesMap = new Map(); // major -> universities array

            // Initialize categories
            categories.forEach(category => {
                majorsMap.set(category, new Set());
            });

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
                        let majorCategory = 'Other'; // default category
                        let majorRanking = 'N/A';

                        // Handle both old format (string) and new format (object)
                        if (typeof major === 'string') {
                            majorName = major;
                        } else if (typeof major === 'object' && major.majorName) {
                            majorName = major.majorName;
                            majorRanking = major.majorRanking || 'N/A';
                            majorCategory = major.majorCategory || 'Other';
                        }

                        if (majorName) {
                            // Add major to its category
                            if (majorsMap.has(majorCategory)) {
                                majorsMap.get(majorCategory).add(majorName);
                            } else {
                                // If category doesn't exist, add to 'Other'
                                if (!majorsMap.has('Other')) {
                                    majorsMap.set('Other', new Set());
                                }
                                majorsMap.get('Other').add(majorName);
                            }

                            // Add university to major
                            if (!universitiesMap.has(majorName)) {
                                universitiesMap.set(majorName, []);
                            }
                            universitiesMap.get(majorName).push({
                                ...university,
                                majorRanking: majorRanking,
                                majorCategory: majorCategory
                            });
                        }
                    });
                }
            });

            // Convert sets to arrays
            const majorsDataMap = new Map();
            majorsMap.forEach((majorsSet, category) => {
                majorsDataMap.set(category, Array.from(majorsSet).sort());
            });

            setMajorCategories(categories);
            setMajorsData(majorsDataMap);
            setUniversitiesData(universitiesMap);
            
            console.log('Loaded categories:', categories.length);
            console.log('Loaded majors data:', majorsDataMap);
            console.log('Loaded universities data:', universitiesMap.size);
        } catch (err) {
            console.error('Error loading data:', err);
            setError('Failed to load data. Please try again.');
        } finally {
            setLoading(false);
        }
    }, [loadMajorCategories]);

    useEffect(() => {
        loadMajorsAndUniversities();
        // Only log page view if user is authenticated
        if (currentUser) {
            logPageView('explore-majors', 'major-categories');
        }
    }, [loadMajorsAndUniversities, logPageView, currentUser]);

    // Filtering and sorting functions
    const applySorting = useCallback((categoriesArray, sortType) => {
        const sortedCategories = [...categoriesArray];
        
        switch (sortType) {
            case 'name-asc':
                return sortedCategories.sort((a, b) => a.localeCompare(b));
            case 'name-desc':
                return sortedCategories.sort((a, b) => b.localeCompare(a));
            case 'majors-desc':
                return sortedCategories.sort((a, b) => {
                    const majorsA = majorsData.get(a)?.length || 0;
                    const majorsB = majorsData.get(b)?.length || 0;
                    return majorsB - majorsA;
                });
            case 'majors-asc':
                return sortedCategories.sort((a, b) => {
                    const majorsA = majorsData.get(a)?.length || 0;
                    const majorsB = majorsData.get(b)?.length || 0;
                    return majorsA - majorsB;
                });
            default:
                return sortedCategories;
        }
    }, [majorsData]);

    const filterCategories = useCallback(() => {
        let result = majorCategories;
        
        // Apply search filter
        if (searchTerm.trim()) {
            result = majorCategories.filter(category =>
                category.toLowerCase().includes(searchTerm.toLowerCase())
            );
            // Only log search if user is authenticated
            if (currentUser) {
                logSearch(searchTerm, 'major-categories');
            }
        }
        
        // Apply sorting
        result = applySorting(result, sortOption);
        
        return result;
    }, [majorCategories, searchTerm, sortOption, applySorting, logSearch, currentUser]);

    // Event handlers
    const handleCategoryClick = (category) => {
        setSelectedCategory(category);
        setIsCategoryModalOpen(true);
        
        // Only log if user is authenticated
        if (currentUser) {
            log({
                type: 'view',
                targetType: 'major_category',
                targetId: category,
                metadata: {
                    categoryName: category,
                    majorCount: majorsData.get(category)?.length || 0
                }
            });
        }
    };

    const handleMajorClick = (majorName) => {
        setSelectedMajor(majorName);
        setIsMajorModalOpen(true);
        
        // Only log if user is authenticated
        if (currentUser) {
            log({
                type: 'view',
                targetType: 'major_universities',
                targetId: majorName,
                metadata: {
                    majorName: majorName,
                    universityCount: universitiesData.get(majorName)?.length || 0
                }
            });
        }
    };

    const handleUniversityClick = (universityId) => {
        // Only log if user is authenticated
        if (currentUser) {
            log({
                type: 'click',
                targetType: 'university',
                targetId: universityId,
                metadata: {
                    source: 'major_universities_modal',
                    majorName: selectedMajor
                }
            });
        }
        
        navigate(`/university/${universityId}`);
    };

    // Close modals
    const closeCategoryModal = () => {
        setIsCategoryModalOpen(false);
        setSelectedCategory(null);
    };

    const closeMajorModal = () => {
        setIsMajorModalOpen(false);
        setSelectedMajor(null);
    };

    // Dropdown handlers
    const handleSortChange = useCallback((sortType) => {
        setSortOption(sortType);
        
        const newDropdownOpen = {
            ...dropdownOpenRef.current,
            sort: false
        };
        dropdownOpenRef.current = newDropdownOpen;
        setDropdownOpen(newDropdownOpen);
        
        // Only log if user is authenticated
        if (currentUser) {
            log({
                type: 'filter',
                filterType: 'sort',
                filterValue: sortType,
                targetType: 'major_category'
            });
        }
    }, [log, currentUser]);

    const handleDropdownToggle = useCallback((type) => {
        const newDropdownOpen = {
            ...dropdownOpenRef.current,
            [type]: !dropdownOpenRef.current[type]
        };
        dropdownOpenRef.current = newDropdownOpen;
        setDropdownOpen(newDropdownOpen);
    }, []);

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

    // Get filtered and sorted categories
    const filteredCategories = filterCategories();

    // Pagination
    const totalPages = Math.ceil(filteredCategories.length / categoriesPerPage);
    const startIndex = (currentPage - 1) * categoriesPerPage;
    const endIndex = startIndex + categoriesPerPage;
    const displayedCategories = filteredCategories.slice(startIndex, endIndex);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages && newPage !== currentPage) {
            setCurrentPage(newPage);
            
            const exploreSection = document.getElementById('explore');
            if (exploreSection) {
                exploreSection.scrollIntoView({ behavior: 'smooth' });
            }
        }
    };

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

    // Component for category skeleton loading
    const CategorySkeleton = () => (
        <div className="bg-white h-48 flex flex-col justify-between items-center rounded-2xl border border-gray-200 overflow-hidden animate-pulse">
            <div className="flex flex-col justify-center items-center gap-4 w-full h-full p-6">
                <div className="w-16 h-16 bg-gray-300 rounded-full"></div>
                <div className="h-6 bg-gray-300 rounded w-3/4"></div>
                <div className="h-4 bg-gray-300 rounded w-1/2"></div>
            </div>
        </div>
    );

    // Sort dropdown component
    const SortDropdown = () => {
        const sortOptions = [
            { value: 'name-asc', label: '🔤 Name A-Z' },
            { value: 'name-desc', label: '🔤 Name Z-A' },
            { value: 'majors-desc', label: '📚 Most Majors' },
            { value: 'majors-asc', label: '📚 Least Majors' }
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

    if (loading) {
        return (
            <div className="w-full flex-col justify-between items-center">
                <div className="flex flex-col gap-10 lg:gap-20">
                    <Banner
                        bannerindex1image={BannerBg}
                        bannerTitleClassName="px-6 sm:px-12 lg:px-0 text-white font-bold text-4xl lg:text-5xl text-center lg:text-left leading-tight"
                        bannerTitle="Explore Academic Majors"
                        bannerSubTitleClassName="text-white font-semibold text-lg"
                        bannerSubTitle="Discover academic programs organized by category and find the perfect major for your future career."
                        buttonNavigation="/explore-majors#explore"
                        buttonClassName="mt-6 px-6 py-2 bg-primary text-black font-bold rounded-full hover:bg-tertiary hover:text-black transition-colors duration-500"
                        buttonName="Explore Major Categories">
                    </Banner>

                    <div id="explore" className="container mx-auto">
                        <div className="px-6 sm:px-12 lg:px-20 3xl:px-0 gap-20">
                            <div className="w-full flex flex-col justify-between items-center xl:items-start gap-10">
                                <div className="w-full flex flex-col xl:flex-row justify-between items-end gap-16">
                                    <div className="w-1/2 flex flex-col justify-between items-start gap-2">
                                        <h3 className="text-2xl sm:text-3xl text-black font-bold">Explore Major Categories</h3>
                                        <h4 className="text-lg text-black font-normal 2xl:max-w-2xl">
                                            Browse academic majors organized by category to find your ideal field of study.
                                        </h4>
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
                                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6 mb-8 w-full">
                                    {[...Array(12)].map((_, index) => (
                                        <CategorySkeleton key={index} />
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
                        onClick={loadMajorsAndUniversities}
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
                    bannerSubTitleClassName="text-white font-semibold text-lg text-center lg:text-left"
                    bannerSubTitle="Discover academic programs organized by category and find the perfect major for your future career."
                    buttonNavigation="/explore-majors#explore"
                    buttonClassName="mt-6 px-6 py-2 bg-primary text-black font-bold rounded-full hover:bg-tertiary hover:text-black transition-colors duration-500"
                    buttonName="Explore Major Categories">
                </Banner>

                <div id="explore" className="container mx-auto">
                    <div className="px-6 sm:px-12 lg:px-20 3xl:px-0 gap-20 mb-10">
                        <div className="w-full flex flex-col justify-between items-center xl:items-start gap-10">
                            {/* Header Section */}
                            <div className="w-full flex flex-col xl:flex-row justify-between items-end gap-16">
                                <div className="xl:w-1/2 flex flex-col justify-between items-start gap-2">
                                    <h3 className="text-2xl sm:text-3xl text-black font-bold">Explore Major Categories</h3>
                                    <h4 className="text-lg text-black font-normal 2xl:max-w-2xl">
                                        Browse academic majors organized by category. Click on a category to see available majors, then click on a major to see universities offering it.
                                    </h4>
                                    
                                    {/* Search Input */}
                                    <div className="w-full relative mt-5">
                                        <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg" />
                                        <input
                                            type="text"
                                            placeholder="Search major categories..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                        />
                                    </div>
                                </div>

                                <div className="w-full xl:w-1/2">
                                    <div className="flex flex-wrap justify-center xl:justify-end items-center gap-2">
                                        <span className="text-sm text-gray-500">Sort by:</span>
                                        <SortDropdown />
                                    </div>
                                </div>
                            </div>

                            {/* Results and Sorting Info */}
                            <div className="flex justify-between items-start gap-4 w-full">
                                <div className="flex flex-col justify-center items-start gap-1">
                                    <h3 className="text-xl text-black font-bold">
                                        {filteredCategories.length === 0 ? 'No categories found' : 
                                         `${filteredCategories.length} categor${filteredCategories.length === 1 ? 'y' : 'ies'} found`}
                                    </h3>
                                    {searchTerm && (
                                        <p className="text-sm text-gray-600">
                                            Search results for "{searchTerm}"
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Categories Grid */}
                            {filteredCategories.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 w-full">
                                    <FaBookOpen className="text-6xl text-gray-300 mb-4" />
                                    <h3 className="text-xl font-semibold text-gray-600 mb-2">
                                        {searchTerm ? 'No categories match your search' : 'No categories found'}
                                    </h3>
                                    <p className="text-gray-500 text-center max-w-md">
                                        {searchTerm 
                                            ? 'Try adjusting your search terms or browse all categories.'
                                            : 'No major categories are available at the moment.'
                                        }
                                    </p>
                                    {searchTerm && (
                                        <button
                                            onClick={() => setSearchTerm('')}
                                            className="mt-4 px-4 py-2 text-blue-600 hover:text-blue-800 font-medium"
                                        >
                                            Clear search
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-5 gap-6 mb-8 w-full">
                                    {displayedCategories.map((category, index) => {
                                        const majorCount = majorsData.get(category)?.length || 0;
                                        
                                        return (
                                            <motion.div
                                                key={category}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: index * 0.05 }}
                                                className="bg-white h-48 flex flex-col justify-between items-center rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 group"
                                                onClick={() => handleCategoryClick(category)}
                                            >
                                                <div className="flex flex-col justify-between items-center gap-2 w-full h-full p-4">
                                                    <div className="size-10 bg-secondary rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                                        <FaGraduationCap className="text-white text-lg" />
                                                    </div>
                                                    
                                                    <div className="text-center">
                                                        <h3 className="text-md font-bold text-gray-800 mb-1 group-hover:text-blue-600 transition-colors duration-300">
                                                            {category}
                                                        </h3>
                                                        <div className="flex items-center justify-center gap-2 text-gray-600 text-sm">
                                                            <FaList className="text-xs" />
                                                            <span>{majorCount} major{majorCount !== 1 ? 's' : ''}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                
                                                <div className="w-full bg-secondary cursor-pointer text-white text-center py-3 group-hover:from-blue-600 group-hover:to-purple-700 transition-all duration-300">
                                                    <span className="text-sm font-medium flex items-center justify-center gap-2">
                                                        View Majors <FaChevronRight className="text-xs" />
                                                    </span>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Pagination */}
                            <div className="flex flex-col items-center gap-4 w-full">
                                {/* Pagination Info */}
                                <div className="text-sm text-gray-500">
                                    Showing {startIndex + 1} to {Math.min(endIndex, filteredCategories.length)} of {filteredCategories.length} categories
                                </div>

                                {/* Pagination Controls */}
                                <div className="flex justify-center items-center gap-2">
                                    <button
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        disabled={currentPage === 1}
                                        className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <FiChevronLeft />
                                    </button>

                                    {getPageNumbers().map(pageNum => (
                                        <button
                                            key={pageNum}
                                            onClick={() => handlePageChange(pageNum)}
                                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                                pageNum === currentPage
                                                    ? 'bg-blue-500 text-white'
                                                    : 'border border-gray-300 hover:bg-gray-50'
                                            }`}
                                        >
                                            {pageNum}
                                        </button>
                                    ))}

                                    <button
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                        className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <FiChevronRight />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Category Modal - Shows majors in selected category */}
            <AnimatePresence>
                {isCategoryModalOpen && selectedCategory && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/80 bg-opacity-50 flex items-center justify-center p-4 z-50"
                        onClick={closeCategoryModal}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white rounded-2xl p-6 w-full max-w-4xl max-h-[80vh] overflow-hidden"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-800">
                                        {selectedCategory} Majors
                                    </h2>
                                    <p className="text-gray-600">
                                        {majorsData.get(selectedCategory)?.length || 0} majors available
                                    </p>
                                </div>
                                <button
                                    onClick={closeCategoryModal}
                                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                                >
                                    <FaTimes className="text-gray-500" />
                                </button>
                            </div>

                            <div className="overflow-y-auto max-h-[60vh]">
                                {majorsData.get(selectedCategory)?.length === 0 ? (
                                    <div className="text-center py-8">
                                        <FaGraduationCap className="text-4xl text-gray-300 mx-auto mb-4" />
                                        <p className="text-gray-500">No majors found in this category</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {majorsData.get(selectedCategory)?.map((major, index) => {
                                            const universityCount = universitiesData.get(major)?.length || 0;
                                            
                                            return (
                                                <motion.div
                                                    key={major}
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: index * 0.05 }}
                                                    className="bg-gray-50 p-4 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer border border-gray-200"
                                                    onClick={() => handleMajorClick(major)}
                                                >
                                                    <h3 className="font-semibold text-gray-800 mb-2">{major}</h3>
                                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                                        <FaUniversity className="text-xs" />
                                                        <span>{universityCount} universit{universityCount !== 1 ? 'ies' : 'y'}</span>
                                                    </div>
                                                    <div className="mt-2 text-xs text-blue-600 font-medium">
                                                        Click to view universities →
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Major Modal - Shows universities offering selected major */}
            <AnimatePresence>
                {isMajorModalOpen && selectedMajor && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/80 bg-opacity-50 flex items-center justify-center p-4 z-50"
                        onClick={closeMajorModal}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white rounded-2xl p-6 w-full max-w-5xl max-h-[80vh] overflow-hidden"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-800">
                                        Universities Offering {selectedMajor}
                                    </h2>
                                    <p className="text-gray-600">
                                        {universitiesData.get(selectedMajor)?.length || 0} universities found
                                    </p>
                                </div>
                                <button
                                    onClick={closeMajorModal}
                                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                                >
                                    <FaTimes className="text-gray-500" />
                                </button>
                            </div>

                            <div className="overflow-y-auto max-h-[60vh]">
                                {universitiesData.get(selectedMajor)?.length === 0 ? (
                                    <div className="text-center py-8">
                                        <FaUniversity className="text-4xl text-gray-300 mx-auto mb-4" />
                                        <p className="text-gray-500">No universities found offering this major</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {universitiesData.get(selectedMajor)?.map((university, index) => (
                                            <motion.div
                                                key={university.id}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: index * 0.05 }}
                                                className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all cursor-pointer"
                                                onClick={() => handleUniversityClick(university.id)}
                                            >
                                                <div className="flex items-start gap-4">
                                                    <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden">
                                                        {university.image ? (
                                                            <img
                                                                src={university.image}
                                                                alt={university.name}
                                                                className="w-full h-full object-cover"
                                                                onError={(e) => {
                                                                    e.target.style.display = 'none';
                                                                    e.target.nextSibling.style.display = 'flex';
                                                                }}
                                                            />
                                                        ) : null}
                                                        <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                                                            <FaUniversity className="text-white text-xl" />
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="flex-1">
                                                        <h3 className="font-semibold text-gray-800 mb-1">
                                                            {university.name}
                                                        </h3>
                                                        <p className="text-sm text-gray-600 mb-2">
                                                            {university.country}
                                                        </p>
                                                        {university.majorRanking && university.majorRanking !== 'N/A' && (
                                                            <div className="flex items-center gap-1 text-xs text-blue-600">
                                                                <FiStar className="text-xs" />
                                                                <span>Major Ranking: {university.majorRanking}</span>
                                                            </div>
                                                        )}
                                                        <div className="mt-2 text-xs text-blue-600 font-medium">
                                                            Click to view details →
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ExploreMajors;