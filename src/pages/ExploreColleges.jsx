
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { collection, getDocs, query, orderBy, limit, where } from 'firebase/firestore';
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

    // Debounce refs
    const dropdownRefs = useRef({});
    // REF untuk tracking dropdown state tanpa menyebabkan re-render
    const dropdownOpenRef = useRef({
        country: false,
        programs: false,
        ranking: false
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
            setDisplayedUniversities(universitiesData); // Set initial displayed universities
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

        // Apply ranking filter
        if (filters.ranking) {
            filtered = filtered.filter(university =>
                Number(university.ranking) === Number(filters.ranking)
            );
        }

        setDisplayedUniversities(filtered);
    }, [allUniversities, searchTerm, filters]);

    // Smooth debounced search handler
    const handleSearchChange = useCallback((e) => {
        const value = e.target.value;
        setSearchTerm(value);
        // Filter akan otomatis dipicu oleh useEffect dependency [searchTerm]
    }, []);

    // Filter handler - HANYA dipanggil saat memilih option
    const handleFilterChange = useCallback((filterType, value) => {
        // Update filter state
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

    // Get available options for dropdown - SIMPLIFIED tanpa search
    const getAvailableOptions = useMemo(() => {
        return {
            country: filterOptions.countries || [],
            programs: filterOptions.programs || [],
            ranking: filterOptions.rankings || []
        };
    }, [filterOptions]);

    // Dropdown toggle handler - HANYA toggle tanpa mempengaruhi filter
    const handleDropdownToggle = useCallback((type) => {
        // HANYA update dropdown state, TIDAK memicu filtering
        const newDropdownOpen = {
            ...dropdownOpenRef.current,
            [type]: !dropdownOpenRef.current[type]
        };
        dropdownOpenRef.current = newDropdownOpen;
        setDropdownOpen(newDropdownOpen);
    }, []);

    // Close dropdown when clicking outside - GUNAKAN REF untuk akses state
    useEffect(() => {
        const handleClickOutside = (event) => {
            // Gunakan REF untuk mendapatkan current state tanpa dependency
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
                        ranking: false
                    };

                    // Update ref dan state
                    dropdownOpenRef.current = newDropdownOpen;
                    setDropdownOpen(newDropdownOpen);
                }
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []); // TANPA dependency apapun!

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

    // Apply filtering HANYA ketika searchTerm atau filters berubah
    useEffect(() => {
        if (allUniversities.length > 0) {
            filterUniversities();
        }
    }, [searchTerm, filters, allUniversities, filterUniversities]);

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

    // UniversityCard TANPA motion untuk mencegah flickering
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

            <button className="w-full mx-4 bg-secondary cursor-pointer text-white py-3 px-4 hover:bg-primary transition-colors ease-out duration-300">
                See University
            </button>
        </div>
    );

    // Universities Grid - TANPA motion apapun
    const renderUniversitiesGrid = () => {
        if (loading) {
            return (
                <div className="flex justify-center items-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            );
        }

        if (displayedUniversities.length === 0 && allUniversities.length > 0) {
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
                {/* Grid universitas TANPA motion/AnimatePresence */}
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-12 -mt-5">
                    {displayedUniversities.slice(0, 24).map((university, index) => (
                        <UniversityCard
                            key={university.id}
                            university={university}
                            index={index}
                        />
                    ))}
                </div>

                {/* Show More Button */}
                {displayedUniversities.length > 24 && (
                    <div className="text-center">
                        <button
                            onClick={() => {
                                // Implement pagination or load more functionality here
                            }}
                            className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-all duration-200 hover:scale-105"
                        >
                            Tampilkan Lebih Banyak ({displayedUniversities.length - 24} lainnya)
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

                            {/* Universities List Header - TANPA motion */}
                            <div className="flex flex-col justify-center items-start gap-1">
                                <h4 className="text-lg text-black font-semibold">Universities Found</h4>
                                <p className="text-gray-600 text-lg">
                                    Menampilkan {displayedUniversities.length} dari {allUniversities.length} universitas
                                </p>
                            </div>

                            {/* Universities Grid - Gunakan fungsi render */}
                            {renderUniversitiesGrid()}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExploreColleges;