import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    collection,
    getDocs,
    query,
    orderBy
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { FiSearch, FiChevronDown, FiExternalLink, FiMapPin, FiCalendar, FiChevronLeft, FiChevronRight, FiFilter } from 'react-icons/fi';
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from 'motion/react';
import BannerBg from "../assets/images/contents/bannerexplorescholarships.png";
import Banner from "../components/Banner.jsx";
import { useActivityLogger } from '../hooks/useActivityLogger';

const ExploreScholarships = () => {
    const navigate = useNavigate();
    const { logSearch, logFilter, logPageView, logProfileView } = useActivityLogger();
    
    // Updated state management
    const [allScholarships, setAllScholarships] = useState([]);
    const [displayedScholarships, setDisplayedScholarships] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        country: '',
        type: ''
    });
    const [loading, setLoading] = useState(true);
    const [filterOptions, setFilterOptions] = useState({
        countries: [],
        types: []
    });
    const [dropdownOpen, setDropdownOpen] = useState({
        country: false,
        type: false,
        sort: false
    });

    // Sorting state
    const [sortOption, setSortOption] = useState('name-asc');

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalScholarships, setTotalScholarships] = useState(0);
    const [scholarshipsPerPage] = useState(15);

    // Refs
    const dropdownRefs = useRef({});
    const dropdownOpenRef = useRef({
        country: false,
        type: false,
        sort: false
    });

    // Skeleton loader component
    const SkeletonCard = () => (
        <div className="bg-white rounded-2xl border border-gray2nd overflow-hidden p-6 animate-pulse">
            <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                    <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
                <div className="ml-4 w-20 h-8 bg-gray-200 rounded-full"></div>
            </div>
            <div className="flex items-center gap-2 mb-3">
                <div className="w-4 h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            </div>
            <div className="space-y-2 mb-4">
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                <div className="h-4 bg-gray-200 rounded w-4/6"></div>
            </div>
            <div className="flex gap-2 mb-4">
                <div className="h-6 bg-gray-200 rounded-full w-16"></div>
                <div className="h-6 bg-gray-200 rounded-full w-20"></div>
                <div className="h-6 bg-gray-200 rounded-full w-14"></div>
            </div>
            <div className="h-12 bg-gray-200 rounded-lg"></div>
        </div>
    );

    // Fetch all scholarships and filter options
    const fetchAllScholarships = async () => {
        try {
            setLoading(true);
            const q = query(collection(db, 'scholarships'), orderBy('name'));
            const querySnapshot = await getDocs(q);

            const countries = new Set();
            const types = new Set();

            const scholarshipsData = querySnapshot.docs.map(doc => {
                const data = { id: doc.id, ...doc.data() };

                // Ensure eligibility is always an array
                if (data.eligibility && !Array.isArray(data.eligibility)) {
                    data.eligibility = [data.eligibility];
                } else if (!data.eligibility) {
                    data.eligibility = [];
                }

                // Build filter options
                if (data.country) countries.add(data.country);
                if (data.type) types.add(data.type);

                return data;
            });

            setAllScholarships(scholarshipsData);
            setDisplayedScholarships(scholarshipsData);
            setFilterOptions({
                countries: Array.from(countries).sort(),
                types: Array.from(types).sort()
            });
            setLoading(false);
        } catch (error) {
            console.error('Error fetching scholarships:', error);
            setLoading(false);
        }
    };

    // Sorting function
    const applySorting = (scholarships, sortType) => {
        const sortedScholarships = [...scholarships];
        
        switch (sortType) {
            case 'name-asc':
                return sortedScholarships.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
            case 'name-desc':
                return sortedScholarships.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
            case 'country-asc':
                return sortedScholarships.sort((a, b) => (a.country || '').localeCompare(b.country || ''));
            case 'country-desc':
                return sortedScholarships.sort((a, b) => (b.country || '').localeCompare(a.country || ''));
            case 'type-asc':
                return sortedScholarships.sort((a, b) => (a.type || '').localeCompare(b.type || ''));
            case 'type-desc':
                return sortedScholarships.sort((a, b) => (b.type || '').localeCompare(a.type || ''));
            case 'deadline-asc':
                return sortedScholarships.sort((a, b) => {
                    const dateA = a.deadline ? new Date(a.deadline) : new Date('9999-12-31');
                    const dateB = b.deadline ? new Date(b.deadline) : new Date('9999-12-31');
                    return dateA - dateB;
                });
            case 'deadline-desc':
                return sortedScholarships.sort((a, b) => {
                    const dateA = a.deadline ? new Date(a.deadline) : new Date('1900-01-01');
                    const dateB = b.deadline ? new Date(b.deadline) : new Date('1900-01-01');
                    return dateB - dateA;
                });
            case 'newest':
                return sortedScholarships.sort((a, b) => {
                    const dateA = a.createdAt ? new Date(a.createdAt.seconds * 1000) : new Date(0);
                    const dateB = b.createdAt ? new Date(b.createdAt.seconds * 1000) : new Date(0);
                    return dateB - dateA;
                });
            case 'popular':
                return sortedScholarships.sort((a, b) => {
                    const popularityA = a.views || a.popularity || 0;
                    const popularityB = b.views || b.popularity || 0;
                    return popularityB - popularityA;
                });
            default:
                return sortedScholarships;
        }
    };

    // Fetch filter options (currently unused as it's handled in fetchAllScholarships)
    // const fetchFilterOptions = async () => {
    //     try {
    //         const q = query(collection(db, 'scholarships'), orderBy('name'));
    //         const querySnapshot = await getDocs(q);

    //         const countries = new Set();
    //         const types = new Set();

    //         querySnapshot.docs.forEach(doc => {
    //             const data = doc.data();
    //             if (data.country) countries.add(data.country);
    //             if (data.type) types.add(data.type);
    //         });

    //         setFilterOptions({
    //             countries: Array.from(countries).sort(),
    //             types: Array.from(types).sort()
    //         });
    //     } catch (error) {
    //         console.error('Error fetching filter options:', error);
    //     }
    // };

    // Filtering & pagination client-side
    useEffect(() => {
        if (allScholarships.length === 0) return; // Don't process if no data yet
        
        setLoading(true);
        let filtered = [...allScholarships];

        // Search
        if (searchTerm.trim()) {
            const search = searchTerm.toLowerCase().trim();
            filtered = filtered.filter(scholarship =>
                scholarship.name?.toLowerCase().includes(search) ||
                scholarship.country?.toLowerCase().includes(search) ||
                scholarship.description?.toLowerCase().includes(search) ||
                scholarship.type?.toLowerCase().includes(search) ||
                (scholarship.eligibility && scholarship.eligibility.some(item =>
                    item.toLowerCase().includes(search)
                )));
        }
        // Country
        if (filters.country) {
            filtered = filtered.filter(scholarship => scholarship.country === filters.country);
        }
        // Type
        if (filters.type) {
            filtered = filtered.filter(scholarship => scholarship.type === filters.type);
        }

        // Apply sorting
        filtered = applySorting(filtered, sortOption);

        const totalCount = filtered.length;
        const calculatedTotalPages = Math.ceil(totalCount / scholarshipsPerPage);
        
        setTotalScholarships(totalCount);
        setTotalPages(calculatedTotalPages);

        // Pagination
        const startIdx = (currentPage - 1) * scholarshipsPerPage;
        const endIdx = startIdx + scholarshipsPerPage;
        setDisplayedScholarships(filtered.slice(startIdx, endIdx));
        
        console.log('Pagination Debug:', {
            totalCount,
            calculatedTotalPages,
            currentPage,
            scholarshipsPerPage,
            displayedCount: filtered.slice(startIdx, endIdx).length
        });
        
        setLoading(false);
    }, [allScholarships, searchTerm, filters, scholarshipsPerPage, currentPage, sortOption]);

    // Reset page ke 1 jika filter/search berubah
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, filters, sortOption]);

    // Fetch all scholarships on mount
    useEffect(() => {
        fetchAllScholarships();
        // Log page view when component mounts
        logPageView('explore-scholarships', 'scholarship');
    }, [logPageView]);

    // Handle page change
    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages && newPage !== currentPage) {
            setCurrentPage(newPage);
        }
    };

    // Search handler with debounce
    const handleSearchChange = useCallback((e) => {
        const value = e.target.value;
        setSearchTerm(value);
        
        // Log search activity when user types
        if (value.trim() && value.length > 2) {
            logSearch(value.trim(), 'scholarship');
        }
    }, [logSearch]);

    // Filter handler
    const handleFilterChange = useCallback((filterType, value) => {
        setFilters(prev => ({
            ...prev,
            [filterType]: value
        }));

        // Log filter activity
        if (value) {
            logFilter(filterType, value, 'scholarship');
        }

        // Close dropdown
        const newDropdownOpen = {
            ...dropdownOpenRef.current,
            [filterType]: false
        };
        dropdownOpenRef.current = newDropdownOpen;
        setDropdownOpen(newDropdownOpen);
    }, [logFilter]);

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
        logFilter('sort', sortType, 'scholarship');
    }, [logFilter]);

    // Dropdown toggle handler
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
                const isOutside = openDropdowns.every(type => {
                    const ref = dropdownRefs.current[type];
                    return ref && !ref.contains(event.target);
                });

                if (isOutside) {
                    const newDropdownOpen = {
                        country: false,
                        type: false,
                        sort: false
                    };
                    dropdownOpenRef.current = newDropdownOpen;
                    setDropdownOpen(newDropdownOpen);
                }
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Helper: apakah sedang filter/search? (currently unused)
    // const isClientSide = useMemo(() => {
    //     return searchTerm.trim() || filters.country || filters.type;
    // }, [searchTerm, filters]);

    // Updated Dropdown Filter Component
    const DropdownFilter = ({ type, label, placeholder }) => (
        <div className="" ref={el => dropdownRefs.current[type] = el}>
            <div className="relative">
                <button
                    onClick={() => handleDropdownToggle(type)}
                    className="px-4 py-3 border border-gray2nd rounded-full bg-white flex justify-between items-center gap-8 hover:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary w-auto"
                >
                    <span className={filters[type] ? 'text-gray-900' : 'text-gray-500'}>
                        {filters[type] || placeholder}
                    </span>
                    <FiChevronDown className={`transform transition-transform duration-200 ${dropdownOpen[type] ? 'rotate-180' : ''}`} />
                </button>

                {dropdownOpen[type] && (
                    <div className="absolute z-50 w-full mt-2 bg-white border border-gray-300 rounded-lg shadow-xl max-h-60 overflow-hidden opacity-100 transform scale-100 transition-all duration-150 ease-out">
                        <div className="max-h-60 overflow-y-auto">
                            <button
                                onClick={() => handleFilterChange(type, '')}
                                className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm transition-colors duration-150"
                            >
                                All {label}
                            </button>
                            {getAvailableOptions[type].map((option, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleFilterChange(type, option)}
                                    className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm transition-colors duration-150"
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );

    // Sort dropdown component
    const SortDropdown = () => {
        const sortOptions = [
            { value: 'name-asc', label: '🔤 Name A-Z' },
            { value: 'name-desc', label: '🔤 Name Z-A' },
            { value: 'country-asc', label: '🌍 Country A-Z' },
            { value: 'country-desc', label: '🌍 Country Z-A' },
            { value: 'type-asc', label: '📋 Type A-Z' },
            { value: 'type-desc', label: '📋 Type Z-A' },
            { value: 'deadline-asc', label: '📅 Deadline (Soon First)' },
            { value: 'deadline-desc', label: '📅 Deadline (Late First)' },
            { value: 'newest', label: '🆕 Newest Added' },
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

    // Scholarship Card Component
    const ScholarshipCard = ({ scholarship }) => {
        try {
            // Safety checks for scholarship data
            if (!scholarship || !scholarship.name) {
                return null;
            }

            return (
            <div className="bg-white rounded-2xl border border-gray2nd overflow-hidden hover:shadow-lg transition-all duration-300 ease-out hover:scale-[1.02] flex flex-col">
                <div className="p-6 flex-1">
                    <div className="flex items-start justify-between mb-4">
                        <h3 className="font-bold text-xl text-gray-900 line-clamp-2 flex-1">
                            {scholarship.name || 'Untitled Scholarship'}
                        </h3>
                        <div className="ml-4 flex-shrink-0">
                            <span className="px-3 py-1 bg-secondary text-white text-sm rounded-full">
                                {scholarship.type || 'N/A'}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 mb-3">
                        <FiMapPin className="text-gray-500 w-4 h-4" />
                        <span className="text-gray-700 font-medium">{scholarship.country || 'N/A'}</span>
                    </div>

                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                        {scholarship.description || 'No description available.'}
                    </p>

                    {scholarship.eligibility && Array.isArray(scholarship.eligibility) && scholarship.eligibility.length > 0 && (
                        <div className="mb-4">
                            <p className="text-sm font-medium text-gray-700 mb-2">Eligibility:</p>
                            <div className="flex flex-col gap-2">
                                {(Array.isArray(scholarship.eligibility) ? scholarship.eligibility : []).slice(0, 3).map((item, index) => (
                                    <span key={index} className="px-3 py-2 bg-gray-100 text-black text-xs rounded-xl">
                                        {typeof item === 'string' ? item : String(item || '')}
                                    </span>
                                ))}
                                {(Array.isArray(scholarship.eligibility) ? scholarship.eligibility : []).length > 3 && (
                                    <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                                        +{(Array.isArray(scholarship.eligibility) ? scholarship.eligibility : []).length - 3} more
                                    </span>
                                )}
                            </div>
                        </div>
                    )}

                    {scholarship.deadline && (
                        <div className="flex items-center gap-2 mb-4">
                            <FiCalendar className="text-gray-500 w-4 h-4" />
                            <span className="text-gray-600 text-sm">
                                Deadline: {new Date(scholarship.deadline).toLocaleDateString()}
                            </span>
                        </div>
                    )}
                </div>

                <div className="p-6 pt-0">
                    <button
                        onClick={() => {
                            // Log scholarship profile view
                            logProfileView(scholarship.id, 'scholarship');
                            navigate(`/scholarship/${scholarship.id}`);
                        }}
                        className="w-full bg-secondary cursor-pointer text-white py-3 px-4 rounded-lg font-medium hover:bg-primary transition-colors ease duration-300 flex items-center justify-center gap-2"
                    >
                        View Details
                        <FiExternalLink className="w-4 h-4" />
                    </button>
                </div>
            </div>
            );
        } catch (error) {
            console.error('Error rendering ScholarshipCard:', error, scholarship);
            return (
                <div className="bg-red-50 rounded-2xl border border-red-200 p-6">
                    <p className="text-red-600 text-sm">Error displaying scholarship data</p>
                </div>
            );
        }
    };

    // Get available options for dropdown
    const getAvailableOptions = useMemo(() => {
        return {
            country: filterOptions.countries || [],
            type: filterOptions.types || []
        };
    }, [filterOptions]);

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

    // Updated render scholarships grid
    const renderScholarshipsGrid = () => {
        if (loading) {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 xl:mb-20">
                    {[...Array(12)].map((_, index) => (
                        <SkeletonCard key={index} />
                    ))}
                </div>
            );
        }

        if (displayedScholarships.length === 0 && totalScholarships === 0) {
            return (
                <div className="text-center py-20">
                    <div className="text-gray-400 mb-4">
                        <FiSearch className="w-16 h-16 mx-auto" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        No scholarships found
                    </h3>
                    <p className="text-gray-600">
                        Try adjusting your search keywords or filters
                    </p>
                </div>
            );
        }

        return (
            <>
                {/* Scholarships Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 xl:mb-20">
                    {displayedScholarships.map((scholarship) => (
                        <ScholarshipCard
                            key={scholarship.id}
                            scholarship={scholarship}
                        />
                    ))}
                </div>

                {/* Pagination - Always show when there are scholarships */}
                {totalScholarships > 0 && (
                    <div className="flex flex-col justify-center items-center gap-4 mb-10 xl:mb-20 w-full">
                        {/* Pagination Info */}
                        <div className="text-sm text-gray-600">
                            Showing {((currentPage - 1) * scholarshipsPerPage) + 1} - {Math.min(currentPage * scholarshipsPerPage, totalScholarships)} from {totalScholarships} scholarships
                        </div>

                        {/* Pagination Controls - Always show when there are scholarships */}
                        <div className="flex items-center space-x-2">
                            {/* Previous Button */}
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

                            {/* Page Numbers */}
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

                            {/* Next Button */}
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
        );
    };

    return (
        <div className="w-full flex-col justify-between items-center">
            <div className="flex flex-col gap-10 lg:gap-20">
                <Banner
                    bannerindex1image={BannerBg}
                    bannerTitleClassName="px-6 sm:px-12 lg:px-0 text-white font-bold text-4xl lg:text-5xl text-center lg:text-left leading-tight"
                    bannerTitle="Discover Your Dream Scholarship"
                    bannerSubTitleClassName="text-white font-semibold text-lg text-center xl:text-left px-6"
                    bannerSubTitle="Find the perfect scholarship opportunities from around the world, tailored to your academic goals and background."
                    buttonNavigation="/explore-scholarships#explore"
                    buttonClassName="mt-6 px-6 py-2 bg-primary text-black font-bold rounded-full hover:bg-tertiary hover:text-black transition-colors duration-500"
                    buttonName="Explore Scholarships">
                </Banner>

                <div id="explore" className="container mx-auto">
                    <div className="px-6 sm:px-12 lg:px-20 3xl:px-0">
                        <div className="w-full flex flex-col xl:flex-row justify-between items-center xl:items-end gap-10">
                            <div className="w-full xl:w-1/2 flex flex-col justify-between items-start gap-2">
                                <h3 className="text-2xl sm:text-3xl text-black font-bold">
                                    Explore Available Scholarships
                                </h3>

                                <h4 className="text-lg text-black font-normal 2xl:max-w-2xl">
                                    Find scholarships that match your profile and academic goals.
                                    From full-ride scholarships to specialized grants, discover opportunities
                                    that can help fund your education.
                                </h4>

                                {/* Search Bar */}
                                <div className="w-full relative mt-5">
                                    <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-black w-5 h-5" />
                                    <input
                                        type="text"
                                        placeholder="Search scholarships, countries, or types..."
                                        value={searchTerm}
                                        onChange={handleSearchChange}
                                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-full text-lg focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary transition-all duration-200"
                                    />
                                </div>
                            </div>

                            <div className="w-full xl:w-1/2">
                                {/* Filters */}
                                <div className="flex flex-row justify-center xl:justify-end items-center w-full gap-2">
                                    <DropdownFilter
                                        type="country"
                                        label="Countries"
                                        placeholder="Country"
                                    />
                                    <DropdownFilter
                                        type="type"
                                        label="Types"
                                        placeholder="Type"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Scholarships Count and Sort */}
                        <div className="flex flex-col xl:flex-row justify-between items-start gap-4 my-10">
                            <div className="flex flex-col justify-center items-start gap-1">
                                <h4 className="text-lg text-black font-semibold">Scholarships</h4>
                                <p className="text-gray-600 text-sm">
                                    Showing {displayedScholarships.length} scholarships (Page {currentPage} from {totalPages})
                                </p>
                                {sortOption !== 'name-asc' && (
                                    <p className="text-blue-600 text-xs">
                                        Sorted by: {(() => {
                                            const currentSort = [
                                                { value: 'name-asc', label: 'Name A-Z' },
                                                { value: 'name-desc', label: 'Name Z-A' },
                                                { value: 'country-asc', label: 'Country A-Z' },
                                                { value: 'country-desc', label: 'Country Z-A' },
                                                { value: 'type-asc', label: 'Type A-Z' },
                                                { value: 'type-desc', label: 'Type Z-A' },
                                                { value: 'deadline-asc', label: 'Deadline (Soon First)' },
                                                { value: 'deadline-desc', label: 'Deadline (Late First)' },
                                                { value: 'newest', label: 'Newest Added' },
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

                        {/* Scholarships Grid with pagination */}
                        {renderScholarshipsGrid()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExploreScholarships;