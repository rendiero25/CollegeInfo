import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
    collection,
    getDocs,
    query,
    orderBy,
    limit,
    startAfter,
    where,
    documentId
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { FiSearch, FiChevronDown, FiExternalLink, FiMapPin, FiCalendar } from 'react-icons/fi';
import BannerBg from "../assets/images/contents/bannerexplorescholarships.png";
import Banner from "../components/Banner.jsx";

const ExploreScholarships = () => {
    // State management
    const [allScholarships, setAllScholarships] = useState([]);
    const [displayedScholarships, setDisplayedScholarships] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        country: '',
        type: ''
    });
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [filterOptions, setFilterOptions] = useState({
        countries: [],
        types: []
    });
    const [dropdownOpen, setDropdownOpen] = useState({
        country: false,
        type: false
    });

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const scholarshipsPerPage = 15;

    // Refs
    const dropdownRefs = useRef({});
    const dropdownOpenRef = useRef({
        country: false,
        type: false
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

        } catch (error) {
            console.error('Error fetching scholarships:', error);
        } finally {
            setLoading(false);
        }
    };

    // Client-side filtering function
    const filterScholarships = useCallback(() => {
        let filtered = [...allScholarships];

        // Apply search filter
        if (searchTerm.trim()) {
            const search = searchTerm.toLowerCase().trim();
            filtered = filtered.filter(scholarship =>
                scholarship.name?.toLowerCase().includes(search) ||
                scholarship.country?.toLowerCase().includes(search) ||
                scholarship.description?.toLowerCase().includes(search) ||
                scholarship.type?.toLowerCase().includes(search) ||
                (scholarship.eligibility && scholarship.eligibility.some(item =>
                    item.toLowerCase().includes(search)
                ))
            );
        }

        // Apply country filter
        if (filters.country) {
            filtered = filtered.filter(scholarship => scholarship.country === filters.country);
        }

        // Apply type filter
        if (filters.type) {
            filtered = filtered.filter(scholarship => scholarship.type === filters.type);
        }

        setDisplayedScholarships(filtered);
        setCurrentPage(1);
        setHasMore(filtered.length > scholarshipsPerPage);
    }, [allScholarships, searchTerm, filters]);

    // Search handler with debounce
    const handleSearchChange = useCallback((e) => {
        const value = e.target.value;
        setSearchTerm(value);
    }, []);

    // Filter handler
    const handleFilterChange = useCallback((filterType, value) => {
        setFilters(prev => ({
            ...prev,
            [filterType]: value
        }));

        // Close dropdown
        const newDropdownOpen = {
            ...dropdownOpenRef.current,
            [filterType]: false
        };
        dropdownOpenRef.current = newDropdownOpen;
        setDropdownOpen(newDropdownOpen);
    }, []);

    // Dropdown toggle handler
    const handleDropdownToggle = useCallback((type) => {
        const newDropdownOpen = {
            ...dropdownOpenRef.current,
            [type]: !dropdownOpenRef.current[type]
        };
        dropdownOpenRef.current = newDropdownOpen;
        setDropdownOpen(newDropdownOpen);
    }, []);

    // Load more handler
    const handleLoadMore = () => {
        if (hasMore && !loadingMore) {
            setLoadingMore(true);
            setTimeout(() => {
                const nextPage = currentPage + 1;
                setCurrentPage(nextPage);
                setHasMore(displayedScholarships.length > nextPage * scholarshipsPerPage);
                setLoadingMore(false);
            }, 500);
        }
    };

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
                        type: false
                    };
                    dropdownOpenRef.current = newDropdownOpen;
                    setDropdownOpen(newDropdownOpen);
                }
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Initial data loading
    useEffect(() => {
        fetchAllScholarships();
    }, []);

    // Apply filtering when search term or filters change
    useEffect(() => {
        if (allScholarships.length > 0) {
            const timeoutId = setTimeout(() => {
                filterScholarships();
            }, 300); // Debounce search

            return () => clearTimeout(timeoutId);
        }
    }, [searchTerm, filters, allScholarships, filterScholarships]);

    // Get available options for dropdown
    const getAvailableOptions = useMemo(() => {
        return {
            country: filterOptions.countries || [],
            type: filterOptions.types || []
        };
    }, [filterOptions]);

    // Get paginated scholarships
    const paginatedScholarships = useMemo(() => {
        const startIndex = 0;
        const endIndex = currentPage * scholarshipsPerPage;
        return displayedScholarships.slice(startIndex, endIndex);
    }, [displayedScholarships, currentPage, scholarshipsPerPage]);

    // Dropdown Filter Component
    const DropdownFilter = ({ type, label, placeholder }) => (
        <div className="" ref={el => dropdownRefs.current[type] = el}>
            <div className="relative">
                <button
                    onClick={() => handleDropdownToggle(type)}
                    className="px-4 py-3 border border-gray2nd rounded-full bg-white flex justify-between items-center gap-2 hover:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary w-full min-w-[200px]"
                >
                    <span className={filters[type] ? 'text-gray-900' : 'text-gray-500'}>
                        {filters[type] || placeholder}
                    </span>
                    <FiChevronDown className={`transform transition-transform duration-200 ${dropdownOpen[type] ? 'rotate-180' : ''}`} />
                </button>

                {dropdownOpen[type] && (
                    <div className="absolute z-50 w-full mt-2 bg-white border border-gray-300 rounded-lg shadow-xl max-h-60 overflow-hidden">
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

    // Scholarship Card Component
    const ScholarshipCard = ({ scholarship }) => (
        <div className="bg-white rounded-2xl border border-gray2nd overflow-hidden hover:shadow-lg transition-all duration-300 ease-out hover:scale-[1.02] flex flex-col">
            <div className="p-6 flex-1">
                <div className="flex items-start justify-between mb-4">
                    <h3 className="font-bold text-xl text-gray-900 line-clamp-2 flex-1">
                        {scholarship.name}
                    </h3>
                    <div className="ml-4 flex-shrink-0">
                        <span className="px-3 py-1 bg-secondary text-white text-sm rounded-full">
                            {scholarship.type}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-2 mb-3">
                    <FiMapPin className="text-gray-500 w-4 h-4" />
                    <span className="text-gray-700 font-medium">{scholarship.country}</span>
                </div>

                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {scholarship.description}
                </p>

                {scholarship.eligibility && scholarship.eligibility.length > 0 && (
                    <div className="mb-4">
                        <p className="text-sm font-medium text-gray-700 mb-2">Eligibility:</p>
                        <div className="flex flex-wrap gap-2">
                            {scholarship.eligibility.slice(0, 3).map((item, index) => (
                                <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                                    {item}
                                </span>
                            ))}
                            {scholarship.eligibility.length > 3 && (
                                <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                                    +{scholarship.eligibility.length - 3} more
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
                <a
                    href={scholarship.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-secondary text-white py-3 px-4 rounded-lg font-medium hover:bg-primary transition-colors ease-out duration-300 flex items-center justify-center gap-2"
                >
                    Apply Now
                    <FiExternalLink className="w-4 h-4" />
                </a>
            </div>
        </div>
    );

    // Render scholarships grid
    const renderScholarshipsGrid = () => {
        if (loading) {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {[...Array(6)].map((_, index) => (
                        <SkeletonCard key={index} />
                    ))}
                </div>
            );
        }

        if (paginatedScholarships.length === 0) {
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
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {paginatedScholarships.map((scholarship) => (
                        <ScholarshipCard
                            key={scholarship.id}
                            scholarship={scholarship}
                        />
                    ))}
                </div>

                {/* Load More Button */}
                {hasMore && (
                    <div className="text-center">
                        <button
                            onClick={handleLoadMore}
                            disabled={loadingMore}
                            className="bg-secondary text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 mx-auto"
                        >
                            {loadingMore ? (
                                <>
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                    Loading...
                                </>
                            ) : (
                                `Load More Scholarships`
                            )}
                        </button>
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
                    bannerSubTitleClassName="text-white font-semibold text-lg"
                    bannerSubTitle="Find the perfect scholarship opportunities from around the world, tailored to your academic goals and background."
                    buttonNavigation="/explore-scholarships#explore"
                    buttonClassName="mt-6 px-6 py-2 bg-primary text-black font-bold rounded-full hover:bg-tertiary hover:text-black transition-colors duration-500"
                    buttonName="Explore Scholarships">
                </Banner>

                <div id="explore" className="container mx-auto">
                    <div className="px-6 sm:px-12 lg:px-20 3xl:px-0">
                        <div className="w-full flex flex-col justify-between items-center xl:items-start gap-10">
                            <div className="w-full flex flex-col xl:flex-row justify-between items-end gap-16">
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
                                    <div className="flex flex-col sm:flex-row justify-start items-start w-full gap-2">
                                        <DropdownFilter
                                            type="country"
                                            label="Countries"
                                            placeholder="Select Country"
                                        />
                                        <DropdownFilter
                                            type="type"
                                            label="Types"
                                            placeholder="Select Type"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Scholarships Count */}
                            <div className="flex flex-col justify-center items-start gap-1">
                                <h4 className="text-lg text-black font-semibold">Scholarships Found</h4>
                                <p className="text-gray-600 text-lg">
                                    Showing {paginatedScholarships.length} of {displayedScholarships.length} scholarships
                                    {(searchTerm || filters.country || filters.type) &&
                                        ` matching your criteria`
                                    }
                                </p>
                            </div>

                            {/* Scholarships Grid */}
                            {renderScholarshipsGrid()}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExploreScholarships;