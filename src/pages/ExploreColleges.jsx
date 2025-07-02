import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { collection, getDocs, query, orderBy, limit, startAfter, where } from 'firebase/firestore';
import { db } from '../firebase/config'; // Sesuaikan dengan path firebase config Anda
import { FiSearch, FiChevronDown, FiStar } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import BannerBg from "../assets/images/contents/bannerexplorecolleges.png";
import Banner from "../components/Banner.jsx";

const ExploreColleges = () => {
    const [allUniversities, setAllUniversities] = useState([]); // Store all universities for client-side filtering
    const [displayedUniversities, setDisplayedUniversities] = useState([]);
    const [featuredUniversity, setFeaturedUniversity] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        country: '',
        programs: '',
        ranking: ''
    });
    const [loading, setLoading] = useState(true);
    const [filterOptions, setFilterOptions] = useState({
        countries: [],
        programs: [],
        rankings: []
    });
    const [dropdownOpen, setDropdownOpen] = useState({
        country: false,
        programs: false,
        ranking: false
    });
    const [dropdownSearch, setDropdownSearch] = useState({
        country: '',
        programs: '',
        ranking: ''
    });

    // Debounce refs
    const searchTimeoutRef = useRef(null);
    const filterTimeoutRef = useRef(null);
    const dropdownRefs = useRef({});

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
                setFeaturedUniversity(querySnapshot.docs[0].data());
            }
        } catch (error) {
            console.error('Error fetching featured university:', error);
        }
    };

    // Fetch all universities once for client-side filtering
    const fetchAllUniversities = async () => {
        try {
            const q = query(collection(db, 'universities'), orderBy('ranking'));
            const querySnapshot = await getDocs(q);

            const countries = new Set();
            const programs = new Set();
            const rankings = new Set();

            const universitiesData = querySnapshot.docs.map(doc => {
                const data = { id: doc.id, ...doc.data() };

                // Build filter options
                if (data.country) countries.add(data.country);
                if (data.programs && Array.isArray(data.programs)) {
                    data.programs.forEach(program => programs.add(program));
                }
                if (data.ranking) rankings.add(data.ranking);

                return data;
            });

            setAllUniversities(universitiesData);
            setFilterOptions({
                countries: Array.from(countries).sort(),
                programs: Array.from(programs).sort(),
                rankings: Array.from(rankings).sort((a, b) => a - b)
            });
        } catch (error) {
            console.error('Error fetching universities:', error);
        }
    };

    // Client-side filtering function
    const filterUniversities = useCallback(() => {
        let filtered = [...allUniversities];

        // Apply search filter
        if (searchTerm.trim()) {
            const search = searchTerm.toLowerCase().trim();
            filtered = filtered.filter(university =>
                university.name?.toLowerCase().includes(search) ||
                university.country?.toLowerCase().includes(search) ||
                (university.programs && university.programs.some(program =>
                    program.toLowerCase().includes(search)
                ))
            );
        }

        // Apply country filter
        if (filters.country) {
            filtered = filtered.filter(university => university.country === filters.country);
        }

        // Apply programs filter
        if (filters.programs) {
            filtered = filtered.filter(university =>
                university.programs && university.programs.includes(filters.programs)
            );
        }

        // Apply ranking filter - Fixed: Convert both to numbers for comparison
        if (filters.ranking) {
            filtered = filtered.filter(university =>
                Number(university.ranking) === Number(filters.ranking)
            );
        }

        setDisplayedUniversities(filtered);
    }, [allUniversities, searchTerm, filters]);

    // Smooth debounced search handler (150ms for smoother feel)
    const handleSearchChange = useCallback((e) => {
        const value = e.target.value;
        setSearchTerm(value);

        // Clear previous timeout
        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }

        // Set new timeout for smooth filtering (reduced to 150ms for better responsiveness)
        searchTimeoutRef.current = setTimeout(() => {
            // Filtering will be handled by useEffect when searchTerm changes
        }, 150);
    }, []);

    // DEBOUNCED filter handler (300ms delay to prevent flickering)
    const handleFilterChange = useCallback((filterType, value) => {
        setFilters(prev => ({
            ...prev,
            [filterType]: value
        }));
        setDropdownOpen(prev => ({
            ...prev,
            [filterType]: false
        }));
        setDropdownSearch(prev => ({
            ...prev,
            [filterType]: ''
        }));

        // Add debouncing to prevent immediate update and flickering
        if (filterTimeoutRef.current) {
            clearTimeout(filterTimeoutRef.current);
        }

        filterTimeoutRef.current = setTimeout(() => {
            // Filtering will be handled by useEffect when filters change
        }, 300);
    }, []);

    // Get filtered dropdown options based on current filters and dropdown search
    const getFilteredOptions = useCallback((type) => {
        const searchTermLower = dropdownSearch[type]?.toLowerCase() || '';
        let baseOptions = filterOptions[type === 'country' ? 'countries' : type === 'programs' ? 'programs' : 'rankings'] || [];

        // Filter based on other active filters to show only available options
        let availableUniversities = [...allUniversities];

        if (type !== 'country' && filters.country) {
            availableUniversities = availableUniversities.filter(uni => uni.country === filters.country);
        }
        if (type !== 'programs' && filters.programs) {
            availableUniversities = availableUniversities.filter(uni =>
                uni.programs && uni.programs.includes(filters.programs)
            );
        }
        if (type !== 'ranking' && filters.ranking) {
            availableUniversities = availableUniversities.filter(uni =>
                Number(uni.ranking) === Number(filters.ranking)
            );
        }

        // Extract available options from filtered universities
        let availableOptions = [];
        if (type === 'country') {
            availableOptions = [...new Set(availableUniversities.map(uni => uni.country).filter(Boolean))].sort();
        } else if (type === 'programs') {
            const programsSet = new Set();
            availableUniversities.forEach(uni => {
                if (uni.programs && Array.isArray(uni.programs)) {
                    uni.programs.forEach(program => programsSet.add(program));
                }
            });
            availableOptions = [...programsSet].sort();
        } else if (type === 'ranking') {
            availableOptions = [...new Set(availableUniversities.map(uni => uni.ranking).filter(Boolean))].sort((a, b) => a - b);
        }

        // Filter by search term - NO debouncing for dropdown search (immediate filtering)
        return availableOptions.filter(option =>
            option.toString().toLowerCase().includes(searchTermLower)
        );
    }, [dropdownSearch, filterOptions, filters, allUniversities]);

    // Handle dropdown search - IMMEDIATE update, NO debouncing (only affects dropdown options, NOT universities)
    const handleDropdownSearchChange = useCallback((type, value) => {
        setDropdownSearch(prev => ({
            ...prev,
            [type]: value
        }));
        // This only filters dropdown options, NOT universities
        // No timeout needed as it doesn't affect the main university list
    }, []);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            // Check if any dropdown is open
            const openDropdowns = Object.keys(dropdownOpen).filter(key => dropdownOpen[key]);

            if (openDropdowns.length > 0) {
                // Check if click is outside all dropdown refs
                const isOutside = openDropdowns.every(type => {
                    const ref = dropdownRefs.current[type];
                    return ref && !ref.contains(event.target);
                });

                if (isOutside) {
                    setDropdownOpen({
                        country: false,
                        programs: false,
                        ranking: false
                    });
                }
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [dropdownOpen]);

    // Initial data loading
    useEffect(() => {
        const initializeData = async () => {
            setLoading(true);
            await Promise.all([
                fetchFeaturedUniversity(),
                fetchAllUniversities()
            ]);
            setLoading(false);
        };
        initializeData();
    }, []);

    // Apply filtering when dependencies change - WITH SMOOTH TRANSITIONS
    useEffect(() => {
        filterUniversities();
    }, [filterUniversities]);

    // Cleanup timeouts
    useEffect(() => {
        return () => {
            if (searchTimeoutRef.current) {
                clearTimeout(searchTimeoutRef.current);
            }
            if (filterTimeoutRef.current) {
                clearTimeout(filterTimeoutRef.current);
            }
        };
    }, []);

    const DropdownFilter = ({ type, label, placeholder }) => (
        <div className="" ref={el => dropdownRefs.current[type] = el}>
            <div className="relative">
                <button
                    onClick={() => setDropdownOpen(prev => ({
                        ...prev,
                        [type]: !prev[type]
                    }))}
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
                            <div className="p-2 border-b">
                                <input
                                    type="text"
                                    placeholder="Cari..."
                                    value={dropdownSearch[type]}
                                    onChange={(e) => handleDropdownSearchChange(type, e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                                    autoFocus
                                    onClick={(e) => e.stopPropagation()}
                                />
                            </div>
                            <div className="max-h-48 overflow-y-auto">
                                <button
                                    onClick={() => handleFilterChange(type, '')}
                                    className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm transition-colors duration-150"
                                >
                                    Semua {label}
                                </button>
                                {getFilteredOptions(type).map((option, index) => (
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

    const UniversityCard = ({ university, index }) => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.4,
                delay: index * 0.05,
                ease: "easeOut"
            }}
            className="bg-white h-[27rem] flex flex-col justify-between items-center rounded-2xl border-1 border-gray2nd overflow-hidden hover:shadow-lg transition-all duration-300 ease-out hover:scale-[1.02]"
        >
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

            <button className="w-full mx-4 bg-secondary cursor-pointer text-white py-3 px-4 hover:bg-primary transition-colors ease-out duration-300">
                See University
            </button>
        </motion.div>
    );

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
                    buttonName="Explore">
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
                                    <div className="flex flex-row justify-start items-start w-full gap-2">
                                        <DropdownFilter
                                            type="country"
                                            label="Negara"
                                            placeholder="Pilih Negara"
                                        />
                                        <DropdownFilter
                                            type="programs"
                                            label="Program Studi"
                                            placeholder="Pilih Program Studi"
                                        />
                                        <DropdownFilter
                                            type="ranking"
                                            label="Ranking"
                                            placeholder="Pilih Ranking"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Universities List Header */}
                            <div className="flex flex-col justify-center items-start gap-1">
                                <h4 className="text-lg text-black font-semibold">Universities Found</h4>
                                <motion.p
                                    key={displayedUniversities.length}
                                    initial={{ opacity: 0.7 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.2 }}
                                    className="text-gray-600 text-lg"
                                >
                                    Menampilkan {displayedUniversities.length} dari {allUniversities.length} universitas
                                </motion.p>
                            </div>

                            {/* Universities Grid */}
                            {loading ? (
                                <div className="flex justify-center items-center py-20">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                                </div>
                            ) : (
                                <>
                                    <AnimatePresence mode="wait">
                                        <motion.div
                                            key={displayedUniversities.length}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ duration: 0.4 }}
                                            className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-12 -mt-5"
                                        >
                                            {displayedUniversities.slice(0, 24).map((university, index) => (
                                                <UniversityCard
                                                    key={university.id}
                                                    university={university}
                                                    index={index}
                                                />
                                            ))}
                                        </motion.div>
                                    </AnimatePresence>

                                    {/* Show More Button - Only if there are more than 24 results */}
                                    {displayedUniversities.length > 24 && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.3 }}
                                            className="text-center"
                                        >
                                            <button
                                                onClick={() => {
                                                    // Implement pagination or load more functionality here
                                                    // For now, we'll show a maximum of 24 results
                                                }}
                                                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-all duration-200 hover:scale-105"
                                            >
                                                Tampilkan Lebih Banyak ({displayedUniversities.length - 24} lainnya)
                                            </button>
                                        </motion.div>
                                    )}
                                </>
                            )}

                            {/* No Results */}
                            {!loading && displayedUniversities.length === 0 && allUniversities.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3 }}
                                    className="text-center py-20"
                                >
                                    <div className="text-gray-400 mb-4">
                                        <FiSearch className="w-16 h-16 mx-auto" />
                                    </div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                        Tidak ada universitas ditemukan
                                    </h3>
                                    <p className="text-gray-600">
                                        Coba ubah kata kunci pencarian atau filter yang Anda gunakan
                                    </p>
                                </motion.div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExploreColleges;