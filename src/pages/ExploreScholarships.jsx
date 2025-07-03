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
import { motion, AnimatePresence } from 'framer-motion';
import BannerBg from "../assets/images/contents/bannerexplorecolleges.png";
import Banner from "../components/Banner.jsx";

const ExploreScholarships = () => {
    // State management
    const [scholarships, setScholarships] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        country: '',
        type: '',
        eligibility: ''
    });
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [filterOptions, setFilterOptions] = useState({
        countries: [],
        types: [],
        eligibilities: []
    });
    const [dropdownOpen, setDropdownOpen] = useState({
        country: false,
        type: false,
        eligibility: false
    });

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [totalScholarships, setTotalScholarships] = useState(0);
    const [lastDoc, setLastDoc] = useState(null);
    const [hasMore, setHasMore] = useState(true);
    const scholarshipsPerPage = 15;

    // Refs
    const dropdownRefs = useRef({});
    const dropdownOpenRef = useRef({
        country: false,
        type: false,
        eligibility: false
    });

    // Fetch filter options (only once)
    const fetchFilterOptions = async () => {
        try {
            const q = query(collection(db, 'scholarships'));
            const querySnapshot = await getDocs(q);

            const countries = new Set();
            const types = new Set();
            const eligibilities = new Set();

            querySnapshot.docs.forEach(doc => {
                const data = doc.data();

                if (data.country) countries.add(data.country);
                if (data.type) types.add(data.type);
                if (data.eligibility && Array.isArray(data.eligibility)) {
                    data.eligibility.forEach(item => eligibilities.add(item));
                }
            });

            setFilterOptions({
                countries: Array.from(countries).sort(),
                types: Array.from(types).sort(),
                eligibilities: Array.from(eligibilities).sort()
            });

            // Set total for pagination calculation
            setTotalScholarships(querySnapshot.size);
        } catch (error) {
            console.error('Error fetching filter options:', error);
        }
    };

    // Build Firestore query based on filters
    const buildQuery = useCallback(() => {
        let q = collection(db, 'scholarships');

        // Apply filters
        const conditions = [];

        if (filters.country) {
            conditions.push(where('country', '==', filters.country));
        }

        if (filters.type) {
            conditions.push(where('type', '==', filters.type));
        }

        if (filters.eligibility) {
            conditions.push(where('eligibility', 'array-contains', filters.eligibility));
        }

        // Apply search term (note: Firestore has limited text search capabilities)
        // For better search, consider using Algolia or client-side filtering
        if (searchTerm.trim()) {
            // This is a simple approach - you might want to implement full-text search
            // For now, we'll do client-side filtering after fetching
        }

        // Build query with conditions
        if (conditions.length > 0) {
            q = query(q, ...conditions, orderBy('name'), limit(scholarshipsPerPage));
        } else {
            q = query(q, orderBy('name'), limit(scholarshipsPerPage));
        }

        return q;
    }, [filters, searchTerm]);

    // Fetch scholarships with pagination
    const fetchScholarships = async (page = 1, isLoadMore = false) => {
        try {
            if (isLoadMore) {
                setLoadingMore(true);
            } else {
                setLoading(true);
                setScholarships([]);
            }

            let q = buildQuery();

            // Add pagination if not first page
            if (page > 1 && lastDoc) {
                q = query(q, startAfter(lastDoc));
            }

            const querySnapshot = await getDocs(q);

            if (querySnapshot.empty) {
                setHasMore(false);
                return;
            }

            const newScholarships = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            // Filter by search term client-side (since Firestore doesn't support full-text search)
            let filteredScholarships = newScholarships;
            if (searchTerm.trim()) {
                const search = searchTerm.toLowerCase();
                filteredScholarships = newScholarships.filter(scholarship =>
                    scholarship.name?.toLowerCase().includes(search) ||
                    scholarship.country?.toLowerCase().includes(search) ||
                    scholarship.description?.toLowerCase().includes(search) ||
                    scholarship.type?.toLowerCase().includes(search) ||
                    (scholarship.eligibility && scholarship.eligibility.some(item =>
                        item.toLowerCase().includes(search)
                    ))
                );
            }

            if (isLoadMore) {
                setScholarships(prev => [...prev, ...filteredScholarships]);
            } else {
                setScholarships(filteredScholarships);
            }

            // Update pagination state
            setLastDoc(querySnapshot.docs[querySnapshot.docs.length - 1]);
            setHasMore(querySnapshot.docs.length === scholarshipsPerPage);

        } catch (error) {
            console.error('Error fetching scholarships:', error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    };

    // Search handler
    const handleSearchChange = useCallback((e) => {
        const value = e.target.value;
        setSearchTerm(value);
        setCurrentPage(1);
        setLastDoc(null);
        setHasMore(true);
    }, []);

    // Filter handler
    const handleFilterChange = useCallback((filterType, value) => {
        setFilters(prev => ({
            ...prev,
            [filterType]: value
        }));

        // Reset pagination
        setCurrentPage(1);
        setLastDoc(null);
        setHasMore(true);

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
            const nextPage = currentPage + 1;
            setCurrentPage(nextPage);
            fetchScholarships(nextPage, true);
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
                        type: false,
                        eligibility: false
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
        const initializeData = async () => {
            await fetchFilterOptions();
            await fetchScholarships();
        };
        initializeData();
    }, []);

    // Fetch scholarships when filters or search change
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchScholarships();
        }, 300); // Debounce search

        return () => clearTimeout(timeoutId);
    }, [searchTerm, filters, buildQuery]);

    // Get available options for dropdown
    const getAvailableOptions = useMemo(() => {
        return {
            country: filterOptions.countries || [],
            type: filterOptions.types || [],
            eligibility: filterOptions.eligibilities || []
        };
    }, [filterOptions]);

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

                <AnimatePresence>
                    {dropdownOpen[type] && (
                        <motion.div
                            initial={{ opacity: 0, y: -10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.95 }}
                            transition={{ duration: 0.15, ease: "easeOut" }}
                            className="absolute z-50 w-full mt-2 bg-white border border-gray-300 rounded-lg shadow-xl max-h-60 overflow-hidden"
                        >
                            <div className="max-h-60 overflow-y-auto">
                                <button
                                    onClick={() => handleFilterChange(type, '')}
                                    className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm transition-colors duration-150"
                                >
                                    Semua {label}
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
                        </motion.div>
                    )}
                </AnimatePresence>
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
                <div className="flex justify-center items-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary"></div>
                </div>
            );
        }

        if (scholarships.length === 0) {
            return (
                <div className="text-center py-20">
                    <div className="text-gray-400 mb-4">
                        <FiSearch className="w-16 h-16 mx-auto" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        Tidak ada beasiswa ditemukan
                    </h3>
                    <p className="text-gray-600">
                        Coba ubah kata kunci pencarian atau filter yang Anda gunakan
                    </p>
                </div>
            );
        }

        return (
            <>
                {/* Scholarships Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {scholarships.map((scholarship) => (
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
                                            label="Negara"
                                            placeholder="Pilih Negara"
                                        />
                                        <DropdownFilter
                                            type="type"
                                            label="Jenis Beasiswa"
                                            placeholder="Pilih Jenis"
                                        />
                                        <DropdownFilter
                                            type="eligibility"
                                            label="Eligibilitas"
                                            placeholder="Pilih Eligibilitas"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Scholarships Count */}
                            <div className="flex flex-col justify-center items-start gap-1">
                                <h4 className="text-lg text-black font-semibold">Scholarships Found</h4>
                                <p className="text-gray-600 text-lg">
                                    Showing {scholarships.length} scholarships
                                    {(searchTerm || filters.country || filters.type || filters.eligibility) &&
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