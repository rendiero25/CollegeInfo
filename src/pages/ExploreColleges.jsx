
import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, limit, startAfter, where } from 'firebase/firestore';
import { db } from '../firebase/config'; // Sesuaikan dengan path firebase config Anda
import { FiSearch, FiChevronDown, FiStar } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const ExploreColleges = () => {
    const [universities, setUniversities] = useState([]);
    const [featuredUniversity, setFeaturedUniversity] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        country: '',
        programs: '',
        ranking: ''
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [totalUniversities, setTotalUniversities] = useState(0);
    const [lastDoc, setLastDoc] = useState(null);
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

    const ITEMS_PER_PAGE = 24;

    // Fetch featured university (based on preferences or ranking 1)
    const fetchFeaturedUniversity = async () => {
        try {
            // First try to get university with highest preferences
            // For now, we'll get the one with ranking 1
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

    // Fetch filter options
    const fetchFilterOptions = async () => {
        try {
            const q = query(collection(db, 'universities'));
            const querySnapshot = await getDocs(q);

            const countries = new Set();
            const programs = new Set();
            const rankings = new Set();

            querySnapshot.forEach((doc) => {
                const data = doc.data();
                if (data.country) countries.add(data.country);
                if (data.programs && Array.isArray(data.programs)) {
                    data.programs.forEach(program => programs.add(program));
                }
                if (data.ranking) rankings.add(data.ranking);
            });

            setFilterOptions({
                countries: Array.from(countries).sort(),
                programs: Array.from(programs).sort(),
                rankings: Array.from(rankings).sort((a, b) => a - b)
            });
            setTotalUniversities(querySnapshot.size);
        } catch (error) {
            console.error('Error fetching filter options:', error);
        }
    };

    // Fetch universities with pagination
    const fetchUniversities = async (page = 1, resetData = false) => {
        setLoading(true);
        try {
            let q = query(collection(db, 'universities'), orderBy('ranking'));

            // Apply filters
            if (filters.country) {
                q = query(q, where('country', '==', filters.country));
            }

            if (page > 1 && lastDoc && !resetData) {
                q = query(q, startAfter(lastDoc), limit(ITEMS_PER_PAGE));
            } else {
                q = query(q, limit(ITEMS_PER_PAGE));
            }

            const querySnapshot = await getDocs(q);
            const universitiesData = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            if (resetData || page === 1) {
                setUniversities(universitiesData);
            } else {
                setUniversities(prev => [...prev, ...universitiesData]);
            }

            setLastDoc(querySnapshot.docs[querySnapshot.docs.length - 1]);
        } catch (error) {
            console.error('Error fetching universities:', error);
        } finally {
            setLoading(false);
        }
    };

    // Filter universities based on search and filters
    const filteredUniversities = universities.filter(university => {
        const matchesSearch = university.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            university.country.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCountry = !filters.country || university.country === filters.country;
        const matchesPrograms = !filters.programs ||
            (university.programs && university.programs.includes(filters.programs));
        const matchesRanking = !filters.ranking || university.ranking.toString() === filters.ranking;

        return matchesSearch && matchesCountry && matchesPrograms && matchesRanking;
    });

    // Filter dropdown options based on search
    const getFilteredOptions = (type) => {
        const searchTerm = dropdownSearch[type].toLowerCase();
        return filterOptions[type === 'country' ? 'countries' : type === 'programs' ? 'programs' : 'rankings']
            .filter(option => option.toString().toLowerCase().includes(searchTerm));
    };

    useEffect(() => {
        fetchFeaturedUniversity();
        fetchFilterOptions();
        fetchUniversities();
    }, []);

    useEffect(() => {
        fetchUniversities(1, true);
        setCurrentPage(1);
    }, [filters]);

    const handleFilterChange = (filterType, value) => {
        setFilters(prev => ({
            ...prev,
            [filterType]: value
        }));
        setDropdownOpen(prev => ({
            ...prev,
            [filterType]: false
        }));
    };

    const handleLoadMore = () => {
        const nextPage = currentPage + 1;
        setCurrentPage(nextPage);
        fetchUniversities(nextPage);
    };

    const DropdownFilter = ({ type, label, placeholder }) => (
        <div className="relative">
            <button
                onClick={() => setDropdownOpen(prev => ({
                    ...prev,
                    [type]: !prev[type]
                }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-left flex items-center justify-between hover:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
                <span className={filters[type] ? 'text-gray-900' : 'text-gray-500'}>
                    {filters[type] || placeholder}
                </span>
                <FiChevronDown className={`transform transition-transform ${dropdownOpen[type] ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
                {dropdownOpen[type] && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-hidden"
                    >
                        <div className="p-2 border-b">
                            <input
                                type="text"
                                placeholder="Cari..."
                                value={dropdownSearch[type]}
                                onChange={(e) => setDropdownSearch(prev => ({
                                    ...prev,
                                    [type]: e.target.value
                                }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div className="max-h-48 overflow-y-auto">
                            <button
                                onClick={() => handleFilterChange(type, '')}
                                className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm"
                            >
                                Semua {label}
                            </button>
                            {getFilteredOptions(type).map((option, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleFilterChange(type, option)}
                                    className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm"
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );

    const UniversityCard = ({ university }) => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300"
        >
            <div className="relative">
                <img
                    src={university.image || '/placeholder-university.jpg'}
                    alt={university.name}
                    className="w-full h-48 object-cover"
                />
                <div className="absolute top-2 right-2 bg-secondary text-white rounded-full p-2 flex items-center gap-1">
                    <FiStar className="w-4 h-4" />
                    <span className="text-sm font-semibold">{university.ranking}</span>
                </div>
            </div>
            <div className="p-4 flex flex-col justify-between items-start">
                <h3 className="font-bold text-lg mb-2 line-clamp-2">{university.name}</h3>
                <p className="text-gray-600 mb-2">{university.country}</p>
                <div className="mb-4 flex-grow">
                    <p className="text-sm text-gray-700">
                        {university.programs && university.programs.length > 0 && (
                            <>
                                {university.programs.slice(0, 2).join(', ')}
                                {university.programs.length > 2 && ', etc'}
                            </>
                        )}
                    </p>
                </div>
                <button className="w-full bg-secondary text-white py-2 px-4 rounded-lg hover:bg-primary transition-colors ease duration-500">
                    See University
                </button>
            </div>
        </motion.div>
    );

    return (
        <div className="container mx-auto">
            <div className="px-6 sm:px-12 lg:px-20 3xl:px-0">
                <div className="flex flex-col justify-between items-center gap-20">
                    <div className="flex flex-col justify-between items-center text-center mt-10 2xl:mt-20 gap-4">
                        <h1 className="text-4xl 2xl:text-7xl font-bold text-gray-900 mb-4">
                            Explore the Best Universities
                        </h1>
                        <p className="text-lg text-black font-normal 2xl:max-w-2xl">
                            Find your dream university from thousands of the best and most prestigious
                            institutions across the globe, tailored to your goals and interests.
                        </p>
                    </div>

                    {/* Search Bar */}
                    <div className="relative w-full -mt-10">
                        <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search for universities, countries, or study programs..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Featured University */}
                    {featuredUniversity && (
                        <div className="-mt-10">
                            <div className="flex flex-col lg:flex-row lg:max-w-5xl justify-between items-center gap-8">
                                <div className="lg:w-1/2">
                                    <img
                                        src={featuredUniversity.image || '/placeholder-university.jpg'}
                                        alt={featuredUniversity.name}
                                        className="w-[30rem] h-70 object-cover rounded-3xl shadow-2xl"
                                    />
                                </div>

                                <div className="flex flex-col justify-between items-start gap-2 lg:w-1/2">
                                    <div className="flex items-center gap-2">
                                        <FiStar className="text-yellow-500 w-6 h-6" />
                                        <span className="text-xl font-bold text-secondary">
                                            Universities with the most interest
                                        </span>
                                    </div>

                                    <h2 className="text-3xl font-bold text-black">
                                        {featuredUniversity.name}
                                    </h2>

                                    <p className="text-black text-md leading-relaxed">
                                        {featuredUniversity.description}
                                    </p>

                                    <button className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors duration-200">
                                        See University
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Filters */}
                    <div className="bg-white rounded-lg mb-8 w-full">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

                    {/* Universities List Header */}
                    <div className="flex flex-col justify-center items-start gap-1 mb-10">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">
                            Semua Universitas
                        </h2>
                        <p className="text-gray-600 text-lg">
                            Menampilkan {filteredUniversities.length} dari {totalUniversities} universitas
                        </p>
                    </div>

                    {/* Universities Grid */}
                    {loading && universities.length === 0 ? (
                        <div className="flex justify-center items-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6 mb-12">
                                {filteredUniversities.map((university) => (
                                    <UniversityCard key={university.id} university={university} />
                                ))}
                            </div>

                            {/* Load More Button */}
                            {filteredUniversities.length >= ITEMS_PER_PAGE && (
                                <div className="text-center">
                                    <button
                                        onClick={handleLoadMore}
                                        disabled={loading}
                                        className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                                    >
                                        {loading ? (
                                            <>
                                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white inline-block mr-2"></div>
                                                Memuat...
                                            </>
                                        ) : (
                                            'Muat Lebih Banyak'
                                        )}
                                    </button>
                                </div>
                            )}
                        </>
                    )}

                    {/* No Results */}
                    {!loading && filteredUniversities.length === 0 && (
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
                    )}
                </div>
                {/* Header Section */}

            </div>
        </div>
    );
};

export default ExploreColleges;