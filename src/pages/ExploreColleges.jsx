
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs, query, orderBy, limit, where, startAfter, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config'; // Sesuaikan dengan path firebase config Anda
import { FiSearch, FiChevronDown, FiStar, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { AnimatePresence } from 'framer-motion';
import BannerBg from "../assets/images/contents/bannerexplorecolleges.png";
import Banner from "../components/Banner.jsx";

const ExploreColleges = () => {
    const navigate = useNavigate();
    const [displayedUniversities, setDisplayedUniversities] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        country: '',
        programs: '',
        ranking: '',
        majors: ''
    });
    const [loading, setLoading] = useState(true);
    const [filterOptions, setFilterOptions] = useState({
        countries: [],
        programs: [],
        rankings: [],
        majors: []
    });
    const [dropdownOpen, setDropdownOpen] = useState({
        country: false,
        programs: false,
        ranking: false,
        majors: false
    });

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalUniversities, setTotalUniversities] = useState(0);
    const [paginationLoading, setPaginationLoading] = useState(false);
    const [universitiesPerPage] = useState(15);
    const [lastVisibleDoc, setLastVisibleDoc] = useState(null);
    const [firstVisibleDoc, setFirstVisibleDoc] = useState(null);
    const [pageDocuments, setPageDocuments] = useState({}); // Store documents for each page

    // Debounce refs
    const dropdownRefs = useRef({});
    // REF untuk tracking dropdown state tanpa menyebabkan re-render
    const dropdownOpenRef = useRef({
        country: false,
        programs: false,
        ranking: false,
        majors: false
    });

    // Fetch featured university
    const fetchFeaturedUniversity = async () => {
        try {
            const q = query(
                collection(db, 'universities'),
                where('ranking', '==', 1),
                limit(1)
            );
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                setFeaturedUniversityData(querySnapshot.docs[0].data());
            }
        } catch (error) {
            console.error('Error fetching featured university:', error);
        }
    };

    // Fetch total count for pagination
    const fetchTotalCount = async () => {
        try {
            let q = query(collection(db, 'universities'));

            // Apply filters to count query
            if (filters.country) {
                q = query(q, where('country', '==', filters.country));
            }
            // Note: Firestore doesn't support array-contains with multiple where clauses efficiently
            // For complex filtering, we might need to fetch all and filter client-side for count

            const querySnapshot = await getDocs(q);
            let filteredCount = querySnapshot.size;

            // Apply client-side filtering for programs, majors, search and ranking if needed
            if (filters.programs || filters.majors || searchTerm || filters.ranking) {
                const docs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                const filtered = docs.filter(university => {
                    // Apply search filter
                    if (searchTerm.trim()) {
                        const search = searchTerm.toLowerCase().trim();
                        const matchesSearch = university.name?.toLowerCase().includes(search) ||
                            university.country?.toLowerCase().includes(search) ||
                            (university.programs && university.programs.some(program =>
                                program.toLowerCase().includes(search)
                            )) ||
                            (university.majors && university.majors.some(major => {
                                // Handle new format: {majorName, majorRanking}
                                if (typeof major === 'object' && major.majorName) {
                                    return major.majorName.toLowerCase().includes(search);
                                }
                                // Handle old format: string
                                return major.toLowerCase().includes(search);
                            }));
                        if (!matchesSearch) return false;
                    }

                    // Apply programs filter
                    if (filters.programs) {
                        if (!university.programs || !university.programs.includes(filters.programs)) {
                            return false;
                        }
                    }

                    // Apply majors filter
                    if (filters.majors) {
                        let hasMajor = false;
                        if (university.majors) {
                            // Handle new format: array of {majorName, majorRanking}
                            if (university.majors.length > 0 && typeof university.majors[0] === 'object' && university.majors[0].majorName) {
                                hasMajor = university.majors.some(major => major.majorName === filters.majors);
                            } else {
                                // Handle old format: array of strings
                                hasMajor = university.majors.includes(filters.majors);
                            }
                        }
                        if (!hasMajor) {
                            return false;
                        }
                    }

                    // Apply ranking filter
                    if (filters.ranking) {
                        if (Number(university.ranking) !== Number(filters.ranking)) {
                            return false;
                        }
                    }

                    return true;
                });
                filteredCount = filtered.length;
            }

            setTotalUniversities(filteredCount);
            setTotalPages(Math.ceil(filteredCount / universitiesPerPage));
        } catch (error) {
            console.error('Error fetching total count:', error);
        }
    };

    // Fetch universities for specific page
    const fetchUniversitiesPage = async (page, direction = 'next') => {
        try {
            setPaginationLoading(true);

            let q = query(
                collection(db, 'universities'),
                orderBy('ranking'),
                limit(universitiesPerPage)
            );

            // Apply basic filters that Firestore supports
            if (filters.country) {
                q = query(
                    collection(db, 'universities'),
                    where('country', '==', filters.country),
                    orderBy('ranking'),
                    limit(universitiesPerPage)
                );
            }

            // Handle pagination with startAfter
            if (page > 1) {
                const startDoc = direction === 'next' ? lastVisibleDoc : pageDocuments[page - 1]?.firstDoc;
                if (startDoc) {
                    q = query(q, startAfter(startDoc));
                }
            }

            const querySnapshot = await getDocs(q);
            let universitiesData = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                _doc: doc // Store document reference for pagination
            }));

            // Apply client-side filtering for complex filters
            if (filters.programs || filters.majors || searchTerm || filters.ranking) {
                universitiesData = universitiesData.filter(university => {
                    // Apply search filter
                    if (searchTerm.trim()) {
                        const search = searchTerm.toLowerCase().trim();
                        const matchesSearch = university.name?.toLowerCase().includes(search) ||
                            university.country?.toLowerCase().includes(search) ||
                            (university.programs && university.programs.some(program =>
                                program.toLowerCase().includes(search)
                            )) ||
                            (university.majors && university.majors.some(major => {
                                // Handle new format: {majorName, majorRanking}
                                if (typeof major === 'object' && major.majorName) {
                                    return major.majorName.toLowerCase().includes(search);
                                }
                                // Handle old format: string
                                return major.toLowerCase().includes(search);
                            }));
                        if (!matchesSearch) return false;
                    }

                    // Apply programs filter
                    if (filters.programs) {
                        if (!university.programs || !university.programs.includes(filters.programs)) {
                            return false;
                        }
                    }

                    // Apply majors filter
                    if (filters.majors) {
                        let hasMajor = false;
                        if (university.majors) {
                            // Handle new format: array of {majorName, majorRanking}
                            if (university.majors.length > 0 && typeof university.majors[0] === 'object' && university.majors[0].majorName) {
                                hasMajor = university.majors.some(major => major.majorName === filters.majors);
                            } else {
                                // Handle old format: array of strings
                                hasMajor = university.majors.includes(filters.majors);
                            }
                        }
                        if (!hasMajor) {
                            return false;
                        }
                    }

                    // Apply ranking filter
                    if (filters.ranking) {
                        if (Number(university.ranking) !== Number(filters.ranking)) {
                            return false;
                        }
                    }

                    return true;
                });
            }

            // Store pagination info
            if (querySnapshot.docs.length > 0) {
                setLastVisibleDoc(querySnapshot.docs[querySnapshot.docs.length - 1]);
                setFirstVisibleDoc(querySnapshot.docs[0]);

                // Store page documents for navigation
                setPageDocuments(prev => ({
                    ...prev,
                    [page]: {
                        firstDoc: querySnapshot.docs[0],
                        lastDoc: querySnapshot.docs[querySnapshot.docs.length - 1]
                    }
                }));
            }

            setDisplayedUniversities(universitiesData);
            setCurrentPage(page);
        } catch (error) {
            console.error('Error fetching universities page:', error);
        } finally {
            setPaginationLoading(false);
        }
    };

    // Updated filter options fetching from metadata collections
    const fetchFilterOptions = async () => {
        try {
            console.log('Starting to fetch filter options from metadata...');

            // Initialize with empty arrays
            let countries = [];
            let programs = [];
            let majors = [];
            let rankings = [];

            // Fetch countries from metadata collection
            try {
                const countriesDoc = await getDoc(doc(db, 'metadata', 'countries'));
                if (countriesDoc.exists()) {
                    const countriesData = countriesDoc.data();
                    countries = countriesData.list || [];
                    console.log('Countries loaded from metadata:', countries.length);
                } else {
                    console.log('Countries metadata document not found, falling back to university data');
                }
            } catch (error) {
                console.error('Error loading countries metadata:', error);
            }

            // Fetch programs from metadata collection (using programss as programs)
            try {
                const programsDoc = await getDoc(doc(db, 'metadata', 'programs'));
                if (programsDoc.exists()) {
                    const programsData = programsDoc.data();
                    programs = programsData.list || [];
                    console.log('Programs loaded from metadata:', programs.length);
                } else {
                    console.log('Programs metadata document not found, falling back to university data');
                }
            } catch (error) {
                console.error('Error loading programs metadata:', error);
            }

            // If metadata is empty or not found, fallback to extracting from university data
            if (countries.length === 0 || programs.length === 0) {
                console.log('Fallback: extracting filter options from university data...');

                const q = query(collection(db, 'universities'), orderBy('ranking'));
                const querySnapshot = await getDocs(q);

                const countriesSet = new Set();
                const programsSet = new Set();
                const majorsSet = new Set();
                const rankingsSet = new Set();

                querySnapshot.docs.forEach(doc => {
                    const data = doc.data();

                    // Extract countries if not loaded from metadata
                    if (countries.length === 0 && data.country) {
                        countriesSet.add(data.country);
                    }

                    // Extract programs if not loaded from metadata
                    if (programs.length === 0 && data.programs && Array.isArray(data.programs)) {
                        data.programs.forEach(program => programsSet.add(program));
                    }

                    // Always extract majors from university data
                    if (data.majors && Array.isArray(data.majors)) {
                        data.majors.forEach(major => {
                            // Handle new format: {majorName, majorRanking}
                            if (typeof major === 'object' && major.majorName) {
                                majorsSet.add(major.majorName);
                            } else if (typeof major === 'string') {
                                // Handle old format: string
                                majorsSet.add(major);
                            }
                        });
                    }

                    // Always extract rankings from university data
                    if (data.ranking) {
                        rankingsSet.add(data.ranking);
                    }
                });

                // Use fallback data if metadata was empty
                if (countries.length === 0) {
                    countries = Array.from(countriesSet).sort();
                    console.log('Countries extracted from university data:', countries.length);
                }

                if (programs.length === 0) {
                    programs = Array.from(programsSet).sort();
                    console.log('Programs extracted from university data:', programs.length);
                }

                // Always use majors from university data
                majors = Array.from(majorsSet).sort();
                console.log('Majors extracted from university data:', majors.length);
                console.log('Majors list:', majors);

                // Always use rankings from university data (more dynamic)
                rankings = Array.from(rankingsSet).sort((a, b) => a - b);
                console.log('Rankings extracted from university data:', rankings.length);
            } else {
                // Still need to get rankings and majors from university data as they're dynamic
                const q = query(collection(db, 'universities'), orderBy('ranking'));
                const querySnapshot = await getDocs(q);

                const rankingsSet = new Set();
                const majorsSet = new Set();
                querySnapshot.docs.forEach(doc => {
                    const data = doc.data();
                    if (data.ranking) {
                        rankingsSet.add(data.ranking);
                    }
                    // Always extract majors from university data
                    if (data.majors && Array.isArray(data.majors)) {
                        data.majors.forEach(major => {
                            // Handle new format: {majorName, majorRanking}
                            if (typeof major === 'object' && major.majorName) {
                                majorsSet.add(major.majorName);
                            } else if (typeof major === 'string') {
                                // Handle old format: string
                                majorsSet.add(major);
                            }
                        });
                    }
                });

                rankings = Array.from(rankingsSet).sort((a, b) => a - b);
                majors = Array.from(majorsSet).sort();
                console.log('Rankings extracted from university data:', rankings.length);
                console.log('Majors extracted from university data:', majors.length);
                console.log('Majors list:', majors);
            }

            // Set the filter options
            setFilterOptions({
                countries: countries,
                programs: programs,
                rankings: rankings,
                majors: majors
            });

            console.log('Filter options set successfully:', {
                countriesCount: countries.length,
                programsCount: programs.length,
                rankingsCount: rankings.length,
                majorsCount: majors.length
            });

        } catch (error) {
            console.error('Error fetching filter options:', error);
            // Set empty arrays as fallback
            setFilterOptions({
                countries: [],
                programs: [],
                rankings: [],
                majors: []
            });
        }
    };

    // Handle page change
    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages && newPage !== currentPage) {
            fetchUniversitiesPage(newPage);
        }
    };

    // Handle filter/search changes
    const handleFiltersChange = useCallback(async () => {
        setCurrentPage(1);
        setPageDocuments({});
        setLastVisibleDoc(null);
        setFirstVisibleDoc(null);

        await fetchTotalCount();
        await fetchUniversitiesPage(1);
    }, [searchTerm, filters, universitiesPerPage]);

    // Debounced search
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

        const newDropdownOpen = {
            ...dropdownOpenRef.current,
            [filterType]: false
        };
        dropdownOpenRef.current = newDropdownOpen;
        setDropdownOpen(newDropdownOpen);
    }, []);

    // Get available options for dropdown
    const getAvailableOptions = useMemo(() => {
        return {
            country: filterOptions.countries || [],
            programs: filterOptions.programs || [],
            ranking: filterOptions.rankings || [],
            majors: filterOptions.majors || []
        };
    }, [filterOptions]);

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
                        programs: false,
                        ranking: false,
                        majors: false
                    };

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

    // Initial data loading
    useEffect(() => {
        const initializeData = async () => {
            setLoading(true);
            await Promise.all([
                fetchFeaturedUniversity(),
                fetchFilterOptions()
            ]);
            await fetchTotalCount();
            await fetchUniversitiesPage(1);
            setLoading(false);
        };
        initializeData();
    }, []);

    // Apply filtering when filters or search term changes
    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            if (!loading) {
                handleFiltersChange();
            }
        }, 500); // 500ms debounce for search

        return () => clearTimeout(debounceTimer);
    }, [searchTerm, filters, handleFiltersChange, loading]);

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

    const DropdownFilter = ({ type, label, placeholder }) => (
        <div className="" ref={el => dropdownRefs.current[type] = el}>
            <div className="relative">
                <button
                    onClick={() => handleDropdownToggle(type)}
                    className="px-4 py-3 border border-gray2nd rounded-full bg-white flex justify-between items-center gap-8 hover:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary w-auto "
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
                                {getAvailableOptions[type] && getAvailableOptions[type].length > 0 ? (
                                    getAvailableOptions[type].map((option, index) => (
                                        <button
                                            key={index}
                                            onClick={() => handleFilterChange(type, option)}
                                            className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm transition-colors duration-150"
                                        >
                                            {option}
                                        </button>
                                    ))
                                ) : (
                                    <div className="px-4 py-2 text-sm text-gray-500 italic">
                                        No {label.toLowerCase()} available
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );

    const UniversityCard = ({ university, index }) => (
        <div className="bg-white h-[27rem] flex flex-col justify-between items-center rounded-2xl border-1 border-gray2nd overflow-hidden hover:shadow-lg transition-all duration-300 ease-out hover:scale-[1.02]">
            <div className="flex flex-col justify-between items-start gap-2">
                <div className="relative w-full">
                    <img
                        src={university.image || '/placeholder-university.jpg'}
                        alt={university.name}
                        className="w-full h-50 object-cover"
                    />
                    <div className="absolute top-2 right-2 bg-secondary text-white rounded-full p-3 flex items-center gap-1">
                        <FiStar className="size-3" />
                        <span className="text-sm font-semibold">{university.ranking}</span>
                    </div>
                </div>

                <div className="p-4 flex flex-col justify-between items-start gap-2">
                    <div className="flex flex-col justify-between items-start gap-1">
                        <h3 className="font-bold text-lg line-clamp-2">{university.name}</h3>
                        <p className="text-black font-sm font-semibold">{university.country}</p>
                        <p className="text-xs font-reguler text-black">{university.description}</p>
                    </div>
                </div>
            </div>

            <button 
                className="w-full mx-4 bg-secondary cursor-pointer text-white py-3 px-4 hover:bg-primary transition-colors ease-out duration-300"
                onClick={() => navigate(`/university/${university.id}`)}
            >
                See University
            </button>
        </div>
    );

    // Universities Grid with pagination
    const renderUniversitiesGrid = () => {
        if (loading) {
            return (
                <div className="flex justify-center items-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            );
        }

        if (displayedUniversities.length === 0 && totalUniversities === 0) {
            return (
                <div className="text-center py-20">
                    <div className="text-gray-400 mb-4">
                        <FiSearch className="w-16 h-16 mx-auto" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        Tidak ada universitas ditemukan
                    </h3>
                    <p className="text-gray-600">
                        Coba ubah kata kunci pencarian atau filter yang Anda gunakan
                    </p>
                </div>
            );
        }

        return (
            <>
                {/* Loading overlay for pagination */}
                {paginationLoading && (
                    <div className="fixed inset-0 bg-white bg-opacity-75 flex justify-center items-center z-50">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                )}

                {/* Grid universitas */}
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
                    {displayedUniversities.map((university, index) => (
                        <UniversityCard
                            key={university.id}
                            university={university}
                            index={index}
                        />
                    ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex flex-col justify-center items-center gap-4 mb-10 xl:mb-20 w-full">
                        {/* Pagination Info */}
                        <div className="text-sm text-gray-600">
                            Showing {((currentPage - 1) * universitiesPerPage) + 1} - {Math.min(currentPage * universitiesPerPage, totalUniversities)} from {totalUniversities} universities
                        </div>

                        {/* Pagination Controls */}
                        <div className="flex items-center space-x-2">
                            {/* Previous Button */}
                            <button
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1 || paginationLoading}
                                className={`px-4 py-2 cursor-pointer rounded-lg border transition-colors ${
                                    currentPage === 1 || paginationLoading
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
                                    disabled={paginationLoading}
                                    className={`px-4 py-2 cursor-pointer rounded-lg border transition-colors ${
                                        currentPage === pageNum
                                            ? 'border-blue-500 bg-blue-500 text-white'
                                            : paginationLoading
                                                ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                                : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    {pageNum}
                                </button>
                            ))}

                            {/* Next Button */}
                            <button
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages || paginationLoading}
                                className={`px-4 py-2 cursor-pointer rounded-lg border transition-colors ${
                                    currentPage === totalPages || paginationLoading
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
                    bannerTitle="Start Your Global Education Journey"
                    bannerSubTitleClassName="text-white font-semibold text-lg"
                    bannerSubTitle="Use our smart filters to explore universities by location, subject, or scholarship — all in one place."
                    buttonNavigation="/explore-colleges#explore"
                    buttonClassName="mt-6 px-6 py-2 bg-primary text-black font-bold rounded-full hover:bg-tertiary hover:text-black transition-colors duration-500"
                    buttonName="Explore Universities">
                </Banner>

                <div id="explore" className="container mx-auto">
                    <div className="px-6 sm:px-12 lg:px-20 3xl:px-0 gap-20">
                        <div className="w-full flex flex-col justify-between items-center xl:items-start gap-10">
                            <div className="w-full flex flex-col xl:flex-row justify-between items-end gap-16">
                                <div className="w-1/2 flex flex-col justify-between items-start gap-2">
                                    <h3 className="text-2xl sm:text-3xl text-black font-bold">Explore the Best Universities</h3>

                                    <h4 className="text-lg text-black font-normal 2xl:max-w-2xl">
                                        Find your dream university from thousands of the best and most prestigious
                                        institutions across the globe, tailored to your goals and interests.
                                    </h4>

                                    {/* Search Bar */}
                                    <div className="w-full relative mt-5">
                                        <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-black w-5 h-5" />
                                        <input
                                            type="text"
                                            placeholder="Search for universities, countries, or study programs..."
                                            value={searchTerm}
                                            onChange={handleSearchChange}
                                            className="w-full pl-12 pr-4 py-2 border border-gray-300 rounded-full text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                        />
                                    </div>
                                </div>

                                <div className="w-1/2">
                                    {/* Filters */}
                                    <div className="flex flex-wrap justify-end items-center gap-2">
                                        <DropdownFilter
                                            type="country"
                                            label="Negara"
                                            placeholder="Country"
                                        />
                                        <DropdownFilter
                                            type="programs"
                                            label="Program Studi"
                                            placeholder="Programs"
                                        />
                                        <DropdownFilter
                                            type="majors"
                                            label="Jurusan"
                                            placeholder="Majors"
                                        />
                                        <DropdownFilter
                                            type="ranking"
                                            label="Ranking"
                                            placeholder="Ranking"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Universities List Header */}
                            <div className="flex flex-col justify-center items-start gap-1">
                                <h4 className="text-lg text-black font-semibold">Universities</h4>
                                <p className="text-gray-600 text-lg">
                                    Showing {displayedUniversities.length} universities (Page {currentPage} from {totalPages})
                                </p>
                            </div>

                            {/* Universities Grid with pagination */}
                            {renderUniversitiesGrid()}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExploreColleges;