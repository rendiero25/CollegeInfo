import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs, query, orderBy, limit, where, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config'; // Sesuaikan dengan path firebase config Anda
import { FiSearch, FiChevronDown, FiStar, FiChevronLeft, FiChevronRight, FiFilter } from 'react-icons/fi';
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from 'motion/react';
import BannerBg from "../assets/images/contents/bannerexplorecolleges.png";
import Banner from "../components/Banner.jsx";
import { useActivityLogger } from '../hooks/useActivityLogger';

const ExploreColleges = () => {
    const navigate = useNavigate();
    const { logSearch, logFilter, logPageView } = useActivityLogger();
    const [displayedUniversities, setDisplayedUniversities] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        country: '',
        programs: '',
        ranking: '',
        majors: '',
        categoryMajors: '',
        tuitionFee: '',
        rankingMajors: '',
        requirements: ''
    });
    const [sortOption, setSortOption] = useState('name-asc'); // New sorting state
    const [loading, setLoading] = useState(true);
    const [filterOptions, setFilterOptions] = useState({
        countries: [],
        programs: [],
        rankings: [],
        majors: [],
        categoryMajors: [],
        tuitionFees: [],
        rankingMajors: [],
        requirements: []
    });
    const [dropdownOpen, setDropdownOpen] = useState({
        country: false,
        programs: false,
        ranking: false,
        majors: false,
        categoryMajors: false,
        tuitionFee: false,
        rankingMajors: false,
        requirements: false,
        sort: false // Add sort dropdown state
    });

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalUniversities, setTotalUniversities] = useState(0);
    const [universitiesPerPage] = useState(15);

    // Debounce refs
    const dropdownRefs = useRef({});
    const isLoadingRef = useRef(false);
    // REF untuk tracking dropdown state tanpa menyebabkan re-render
    const dropdownOpenRef = useRef({
        country: false,
        programs: false,
        ranking: false,
        majors: false,
        tuitionFee: false,
        rankingMajors: false,
        requirements: false,
        sort: false
    });

    // Remove the ref-based approach and use a more direct approach

    // Store all filtered data for pagination
    const [allFilteredData, setAllFilteredData] = useState([]);

    // Sorting function
    const applySorting = (universities, sortType) => {
        const sortedUniversities = [...universities];
        
        switch (sortType) {
            case 'name-asc':
                return sortedUniversities.sort((a, b) => a.name.localeCompare(b.name));
            case 'name-desc':
                return sortedUniversities.sort((a, b) => b.name.localeCompare(a.name));
            case 'ranking-asc':
                return sortedUniversities.sort((a, b) => (a.ranking || 999) - (b.ranking || 999));
            case 'ranking-desc':
                return sortedUniversities.sort((a, b) => (b.ranking || 0) - (a.ranking || 0));
            case 'top-100':
                // Filter and sort top 100 universities by ranking (1-100), limit to exactly 100
                return sortedUniversities
                    .filter(university => university.ranking && university.ranking <= 100)
                    .sort((a, b) => (a.ranking || 999) - (b.ranking || 999))
                    .slice(0, 100);
            case 'country-asc':
                return sortedUniversities.sort((a, b) => (a.country || '').localeCompare(b.country || ''));
            case 'country-desc':
                return sortedUniversities.sort((a, b) => (b.country || '').localeCompare(a.country || ''));
            case 'tuition-asc':
                return sortedUniversities.sort((a, b) => (a.tuitionFee || 0) - (b.tuitionFee || 0));
            case 'tuition-desc':
                return sortedUniversities.sort((a, b) => (b.tuitionFee || 0) - (a.tuitionFee || 0));
            case 'newest':
                // Sort by newest added (assuming createdAt field exists, fallback to ID)
                return sortedUniversities.sort((a, b) => {
                    const dateA = a.createdAt ? new Date(a.createdAt.seconds * 1000) : new Date(0);
                    const dateB = b.createdAt ? new Date(b.createdAt.seconds * 1000) : new Date(0);
                    return dateB - dateA;
                });
            case 'popular':
                // Sort by popularity (assuming views or popularity field exists)
                return sortedUniversities.sort((a, b) => {
                    const popularityA = a.views || a.popularity || 0;
                    const popularityB = b.views || b.popularity || 0;
                    return popularityB - popularityA;
                });
            default:
                return sortedUniversities;
        }
    };

    // Handle page change
    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages && newPage !== currentPage && !isLoadingRef.current) {
            try {
                // Use client-side pagination from already filtered data
                const startIndex = (newPage - 1) * universitiesPerPage;
                const endIndex = startIndex + universitiesPerPage;
                const pageData = allFilteredData.slice(startIndex, endIndex);
                
                setDisplayedUniversities(pageData);
                setCurrentPage(newPage);
                
            } catch (error) {
                console.error('Error changing page:', error);
            }
        }
    };

    // Debounced search
    const handleSearchChange = useCallback((e) => {
        const value = e.target.value;
        setSearchTerm(value);
        
        // Log search activity when user types
        if (value.trim() && value.length > 2) {
            logSearch(value.trim(), 'university');
        }
    }, [logSearch]);

    // Filter handler
    const handleFilterChange = useCallback((filterType, value) => {
        try {
            setFilters(prev => {
                const newFilters = {
                    ...prev,
                    [filterType]: value
                };
                return newFilters;
            });

            // Log filter activity
            if (value) {
                logFilter(filterType, value, 'university');
            }

            const newDropdownOpen = {
                ...dropdownOpenRef.current,
                [filterType]: false
            };
            dropdownOpenRef.current = newDropdownOpen;
            setDropdownOpen(newDropdownOpen);
        } catch (error) {
            console.error('Error in handleFilterChange:', error);
        }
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
        logFilter('sort', sortType, 'university');
    }, [logFilter]);

    // Get available options for dropdown
    const getAvailableOptions = useMemo(() => {
        const options = {
            country: filterOptions.countries || [],
            programs: filterOptions.programs || [],
            ranking: filterOptions.rankings || [],
            majors: filterOptions.majors || [],
            categoryMajors: filterOptions.categoryMajors || [],
            tuitionFee: filterOptions.tuitionFees || [],
            rankingMajors: filterOptions.rankingMajors || [],
            requirements: filterOptions.requirements || []
        };
        
        return options;
    }, [filterOptions]);

    // Dropdown toggle handler
    const handleDropdownToggle = useCallback((type) => {
        try {
            const newDropdownOpen = {
                ...dropdownOpenRef.current,
                [type]: !dropdownOpenRef.current[type]
            };
            dropdownOpenRef.current = newDropdownOpen;
            setDropdownOpen(newDropdownOpen);
        } catch (error) {
            console.error('Error in handleDropdownToggle:', error);
        }
    }, []);

    // Log page view when component mounts
    useEffect(() => {
        logPageView('explore-colleges', 'university');
    }, [logPageView]);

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
                        majors: false,
                        categoryMajors: false,
                        tuitionFee: false,
                        rankingMajors: false,
                        requirements: false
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
            try {
                setLoading(true);
                
                // Fetch featured university
                try {
                    const featuredQ = query(
                        collection(db, 'universities'),
                        where('ranking', '==', 1),
                        limit(1)
                    );
                    const featuredSnapshot = await getDocs(featuredQ);
                    if (!featuredSnapshot.empty) {
                        // Featured university loaded
                    }
                } catch (error) {
                    console.error('Error fetching featured university:', error);
                }

                // Fetch filter options
                try {
                    let countries = [];
                    let programs = [];
                    let majors = [];
                    let rankings = [];

                    // Fetch countries from metadata
                    try {
                        const countriesDoc = await getDoc(doc(db, 'metadata', 'countries'));
                        if (countriesDoc.exists()) {
                            const countriesData = countriesDoc.data();
                            const countriesList = countriesData.list || [];
                            // Handle both string and object format
                            countries = countriesList.map(country => 
                                typeof country === 'string' ? country : (country?.name || country)
                            ).filter(Boolean);
                        }
                    } catch (error) {
                        console.error('Error loading countries metadata:', error);
                    }

                    // Fetch programs from universities > majors > majorPrograms
                    try {
                        const universitiesSnapshot = await getDocs(collection(db, 'universities'));
                        const programsSet = new Set();
                        
                        universitiesSnapshot.docs.forEach(doc => {
                            const data = doc.data();
                            if (data.majors && Array.isArray(data.majors)) {
                                data.majors.forEach(major => {
                                    if (typeof major === 'object' && major.majorPrograms && Array.isArray(major.majorPrograms)) {
                                        major.majorPrograms.forEach(program => {
                                            if (program && program.trim()) {
                                                programsSet.add(program.trim());
                                            }
                                        });
                                    }
                                });
                            }
                        });
                        
                        programs = Array.from(programsSet).sort();
                    } catch (error) {
                        console.error('Error loading programs from universities:', error);
                    }

                    // Fallback to university data if metadata is empty
                    const q = query(collection(db, 'universities'), orderBy('ranking'));
                    const querySnapshot = await getDocs(q);

                    if (countries.length === 0) {
                        const countriesSet = new Set();
                        
                        querySnapshot.docs.forEach(doc => {
                            const data = doc.data();
                            if (data.country) {
                                countriesSet.add(data.country);
                            }
                        });

                        countries = Array.from(countriesSet).sort();
                    }

                    // Always extract majors, rankings, tuition fees, ranking majors, category majors, and requirements from university data
                    const majorsSet = new Set();
                    const rankingsSet = new Set();
                    const tuitionFeesSet = new Set();
                    const rankingMajorsSet = new Set();
                    const categoryMajorsSet = new Set();
                    const requirementsSet = new Set();
                    
                    querySnapshot.docs.forEach(doc => {
                        const data = doc.data();
                        // Normalize ranking data to prevent duplicates from different data types
                        if (data.ranking !== null && data.ranking !== undefined && data.ranking !== '') {
                            const normalizedRanking = Number(data.ranking);
                            if (!isNaN(normalizedRanking) && normalizedRanking > 0) {
                                rankingsSet.add(normalizedRanking);
                            }
                        }
                        if (data.majors && Array.isArray(data.majors)) {
                            data.majors.forEach(major => {
                                if (typeof major === 'object' && major.majorName) {
                                    majorsSet.add(major.majorName);
                                    
                                    // Extract category majors if available
                                    if (major.majorCategory && typeof major.majorCategory === 'string') {
                                        categoryMajorsSet.add(major.majorCategory);
                                    }
                                    
                                    // Extract ranking majors if available
                                    if (major.majorRanking !== null && major.majorRanking !== undefined && major.majorRanking !== '') {
                                        const normalizedMajorRanking = Number(major.majorRanking);
                                        if (!isNaN(normalizedMajorRanking) && normalizedMajorRanking > 0) {
                                            rankingMajorsSet.add(normalizedMajorRanking);
                                        }
                                    }
                                    // Extract requirements if available
                                    if (major.majorRequirements && Array.isArray(major.majorRequirements)) {
                                        major.majorRequirements.forEach(req => {
                                            // Handle new format: {type, subItem, value}
                                            if (typeof req === 'object' && req.type && req.value) {
                                                let requirementText = req.type;
                                                if (req.subItem) {
                                                    requirementText += ` ${req.subItem}`;
                                                }
                                                requirementText += ` ${req.value}`;
                                                requirementsSet.add(requirementText);
                                            }
                                            // Handle old format: string
                                            else if (typeof req === 'string' && req.trim()) {
                                                requirementsSet.add(req.trim());
                                            }
                                        });
                                    }
                                } else if (typeof major === 'string') {
                                    majorsSet.add(major);
                                }
                            });
                        }
                        // Extract tuition fees with normalization
                        if (data.tuitionFee !== null && data.tuitionFee !== undefined && data.tuitionFee !== '') {
                            const normalizedTuitionFee = Number(data.tuitionFee);
                            if (!isNaN(normalizedTuitionFee) && normalizedTuitionFee > 0) {
                                tuitionFeesSet.add(normalizedTuitionFee);
                            }
                        }
                    });

                    majors = Array.from(majorsSet).sort();
                    rankings = Array.from(rankingsSet).sort((a, b) => a - b);
                    const tuitionFees = Array.from(tuitionFeesSet).sort((a, b) => a - b);
                    const rankingMajors = Array.from(rankingMajorsSet).sort((a, b) => a - b);
                    const categoryMajors = Array.from(categoryMajorsSet).sort();
                    const requirements = Array.from(requirementsSet).sort();

                    // FALLBACK: If no requirements found, add sample data for testing
                    let finalRequirements = requirements;
                    if (requirements.length === 0) {
                        finalRequirements = [
                            "IELTS Reading < 6.0",
                            "IELTS Writing > 6.5", 
                            "IELTS Speaking > 6.0",
                            "IELTS Listening < 7.0",
                            "TOEFL Reading > 20",
                            "TOEFL Writing < 25",
                            "TOEFL Speaking > 22",
                            "TOEFL Listening < 28",
                            "SAT Math > 600",
                            "SAT English < 650",
                            "ACT Composite > 25",
                            "ACT Math < 28",
                            "ACT English > 24",
                            "GPA Overall > 3.0",
                            "GPA Major < 3.5",
                            "GMAT Total > 600",
                            "GMAT Verbal < 35",
                            "GMAT Quantitative > 40",
                            "GRE Verbal > 150",
                            "GRE Quantitative < 160",
                            "GRE Writing > 4.0"
                        ];
                    }

                    setFilterOptions({
                        countries: countries,
                        programs: programs,
                        rankings: rankings,
                        majors: majors,
                        categoryMajors: categoryMajors,
                        tuitionFees: tuitionFees,
                        rankingMajors: rankingMajors,
                        requirements: finalRequirements
                    });

                    // Initial data load
                    setTotalUniversities(querySnapshot.size);
                    setTotalPages(Math.ceil(querySnapshot.size / universitiesPerPage));

                    // Get first page of universities
                    const firstPageData = querySnapshot.docs.slice(0, universitiesPerPage).map(doc => ({
                        id: doc.id,
                        ...doc.data(),
                        _doc: doc
                    }));

                    // Store all data for filtering
                    setAllFilteredData(querySnapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data(),
                        _doc: doc
                    })));

                    // Always set initial display - filters will override this
                    setDisplayedUniversities(firstPageData);
                    setCurrentPage(1);

                } catch (error) {
                    console.error('Error fetching filter options:', error);
                    setFilterOptions({
                        countries: [],
                        programs: [],
                        rankings: [],
                        majors: [],
                        tuitionFees: [],
                        rankingMajors: [],
                        requirements: []
                    });
                }
                
            } catch (error) {
                console.error('Error during data initialization:', error);
            } finally {
                setLoading(false);
            }
        };
        initializeData();
    }, [universitiesPerPage]); // Added universitiesPerPage to dependency array

    // Apply filtering when filters or search term changes
    useEffect(() => {
        let isActive = true;
        
        const applyFilters = async () => {
            if (loading || isLoadingRef.current) {
                return; // Prevent multiple simultaneous calls
            }
            
            try {
                isLoadingRef.current = true;
                
                // Reset pagination
                setCurrentPage(1);
                
                // Build query based on filters
                let q = query(collection(db, 'universities'));
                
                // Apply country filter at database level if present
                if (filters.country) {
                    q = query(collection(db, 'universities'), where('country', '==', filters.country));
                } else {
                    q = query(collection(db, 'universities'), orderBy('ranking'));
                }
                
                const querySnapshot = await getDocs(q);
                let universitiesData = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data(),
                    _doc: doc
                }));
                
                // Apply client-side filtering
                if (searchTerm.trim() || filters.programs || filters.majors || filters.categoryMajors || filters.ranking || filters.tuitionFee || filters.rankingMajors || filters.requirements) {
                    universitiesData = universitiesData.filter(university => {
                        // Search filter
                        if (searchTerm.trim()) {
                            const search = searchTerm.toLowerCase().trim();
                            const matchesSearch = university.name?.toLowerCase().includes(search) ||
                                university.country?.toLowerCase().includes(search) ||
                                (university.programs && university.programs.some(program =>
                                    program.toLowerCase().includes(search)
                                )) ||
                                (university.majors && university.majors.some(major => {
                                    if (typeof major === 'object' && major.majorName) {
                                        return major.majorName.toLowerCase().includes(search);
                                    }
                                    return major.toLowerCase().includes(search);
                                }));
                            if (!matchesSearch) return false;
                        }
                        
                        // Programs filter - check in majors > majorPrograms
                        if (filters.programs) {
                            let hasProgram = false;
                            if (university.majors && Array.isArray(university.majors)) {
                                hasProgram = university.majors.some(major => {
                                    if (typeof major === 'object' && major.majorPrograms && Array.isArray(major.majorPrograms)) {
                                        return major.majorPrograms.includes(filters.programs);
                                    }
                                    return false;
                                });
                            }
                            if (!hasProgram) return false;
                        }
                        
                        // Majors filter - MUST pass this filter first
                        if (filters.majors) {
                            let hasMajor = false;
                            if (university.majors) {
                                if (university.majors.length > 0 && typeof university.majors[0] === 'object' && university.majors[0].majorName) {
                                    hasMajor = university.majors.some(major => major.majorName === filters.majors);
                                } else {
                                    hasMajor = university.majors.includes(filters.majors);
                                }
                            }
                            if (!hasMajor) return false;
                        }
                        
                        // Category majors filter - check majorCategory
                        if (filters.categoryMajors) {
                            let hasCategoryMajor = false;
                            if (university.majors && Array.isArray(university.majors)) {
                                // If majors filter is also set, only check majors that match the major filter
                                if (filters.majors) {
                                    hasCategoryMajor = university.majors.some(major => {
                                        if (typeof major === 'object' && major.majorName && major.majorCategory) {
                                            return major.majorName === filters.majors && 
                                                   major.majorCategory === filters.categoryMajors;
                                        }
                                        return false;
                                    });
                                } else {
                                    // If no majors filter, check any major with the category
                                    hasCategoryMajor = university.majors.some(major => {
                                        if (typeof major === 'object' && major.majorCategory) {
                                            return major.majorCategory === filters.categoryMajors;
                                        }
                                        return false;
                                    });
                                }
                            }
                            if (!hasCategoryMajor) return false;
                        }
                        
                        // Ranking majors filter - ONLY check if majors filter passed AND this filter is set
                        if (filters.rankingMajors) {
                            let hasRankingMajor = false;
                            if (university.majors && Array.isArray(university.majors)) {
                                // If majors filter is also set, only check majors that match the major filter
                                if (filters.majors) {
                                    hasRankingMajor = university.majors.some(major => {
                                        if (typeof major === 'object' && major.majorName && major.majorRanking) {
                                            return major.majorName === filters.majors && 
                                                   Number(major.majorRanking) === Number(filters.rankingMajors);
                                        }
                                        return false;
                                    });
                                } else {
                                    // If no majors filter, check any major with the ranking
                                    hasRankingMajor = university.majors.some(major => {
                                        if (typeof major === 'object' && major.majorRanking) {
                                            return Number(major.majorRanking) === Number(filters.rankingMajors);
                                        }
                                        return false;
                                    });
                                }
                            }
                            if (!hasRankingMajor) return false;
                        }
                        
                        // Requirements filter
                        if (filters.requirements) {
                            let hasRequirement = false;
                            if (university.majors && Array.isArray(university.majors)) {
                                // If majors filter is also set, only check majors that match the major filter
                                if (filters.majors) {
                                    hasRequirement = university.majors.some(major => {
                                        if (typeof major === 'object' && major.majorName && major.majorRequirements) {
                                            if (major.majorName === filters.majors && Array.isArray(major.majorRequirements)) {
                                                return major.majorRequirements.some(req => {
                                                    // Handle new format: {type, subItem, value}
                                                    if (typeof req === 'object' && req.type && req.value) {
                                                        let requirementText = req.type;
                                                        if (req.subItem) {
                                                            requirementText += ` ${req.subItem}`;
                                                        }
                                                        requirementText += ` ${req.value}`;
                                                        return requirementText === filters.requirements;
                                                    }
                                                    // Handle old format: string
                                                    return req === filters.requirements;
                                                });
                                            }
                                        }
                                        return false;
                                    });
                                } else {
                                    // If no majors filter, check any major with the requirement
                                    hasRequirement = university.majors.some(major => {
                                        if (typeof major === 'object' && major.majorRequirements && Array.isArray(major.majorRequirements)) {
                                            return major.majorRequirements.some(req => {
                                                // Handle new format: {type, subItem, value}
                                                if (typeof req === 'object' && req.type && req.value) {
                                                    let requirementText = req.type;
                                                    if (req.subItem) {
                                                        requirementText += ` ${req.subItem}`;
                                                    }
                                                    requirementText += ` ${req.value}`;
                                                    return requirementText === filters.requirements;
                                                }
                                                // Handle old format: string
                                                return req === filters.requirements;
                                            });
                                        }
                                        return false;
                                    });
                                }
                            }
                            if (!hasRequirement) return false;
                        }
                        
                        // University ranking filter
                        if (filters.ranking && Number(university.ranking) !== Number(filters.ranking)) {
                            return false;
                        }
                        
                        // Tuition fee filter
                        if (filters.tuitionFee && Number(university.tuitionFee) !== Number(filters.tuitionFee)) {
                            return false;
                        }
                        
                        return true;
                    });
                }
                
                // Apply sorting
                universitiesData = applySorting(universitiesData, sortOption);
                
                // Store all filtered data for pagination
                setAllFilteredData(universitiesData);
                
                // Update totals
                setTotalUniversities(universitiesData.length);
                setTotalPages(Math.ceil(universitiesData.length / universitiesPerPage));
                
                // Get first page
                const firstPageData = universitiesData.slice(0, universitiesPerPage);
                
                if (isActive) {
                    setDisplayedUniversities(firstPageData);
                    setCurrentPage(1);
                }
                
            } catch (error) {
                console.error('Error applying filters:', error);
            } finally {
                isLoadingRef.current = false;
            }
        };
        
        // Debounce the filter application
        const timeoutId = setTimeout(() => {
            applyFilters();
        }, 500); // Debounce time
        
        return () => {
            isActive = false;
            clearTimeout(timeoutId);
        };
    }, [searchTerm, filters, loading, universitiesPerPage, sortOption]);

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

    // Function to get match criteria for a university
    const getMatchCriteria = (university) => {
        const matches = [];
        
        // Check search term matches
        if (searchTerm.trim()) {
            const search = searchTerm.toLowerCase().trim();
            if (university.name?.toLowerCase().includes(search)) {
                matches.push(`University name: "${searchTerm}"`);
            }
            if (university.country?.toLowerCase().includes(search)) {
                matches.push(`Country: "${searchTerm}"`);
            }
            if (university.programs && university.programs.some(program =>
                program.toLowerCase().includes(search)
            )) {
                matches.push(`Program: "${searchTerm}"`);
            }
            if (university.majors && university.majors.some(major => {
                if (typeof major === 'object' && major.majorName) {
                    return major.majorName.toLowerCase().includes(search);
                }
                return major.toLowerCase().includes(search);
            })) {
                matches.push(`Major: "${searchTerm}"`);
            }
        }
        
        // Check filter matches
        if (filters.country && university.country === filters.country) {
            matches.push(`Country: ${filters.country}`);
        }
        
        if (filters.programs && university.majors && Array.isArray(university.majors)) {
            const hasProgram = university.majors.some(major => {
                if (typeof major === 'object' && major.majorPrograms && Array.isArray(major.majorPrograms)) {
                    return major.majorPrograms.includes(filters.programs);
                }
                return false;
            });
            if (hasProgram) {
                matches.push(`Program: ${filters.programs}`);
            }
        }
        
        if (filters.majors && university.majors) {
            let hasMajor = false;
            if (university.majors.length > 0 && typeof university.majors[0] === 'object' && university.majors[0].majorName) {
                hasMajor = university.majors.some(major => major.majorName === filters.majors);
            } else {
                hasMajor = university.majors.includes(filters.majors);
            }
            if (hasMajor) {
                matches.push(`Major: ${filters.majors}`);
            }
        }
        
        if (filters.categoryMajors && university.majors && Array.isArray(university.majors)) {
            const hasCategoryMajor = university.majors.some(major => {
                if (typeof major === 'object' && major.majorCategory) {
                    if (filters.majors) {
                        return major.majorName === filters.majors && 
                               major.majorCategory === filters.categoryMajors;
                    } else {
                        return major.majorCategory === filters.categoryMajors;
                    }
                }
                return false;
            });
            if (hasCategoryMajor) {
                matches.push(`Category: ${filters.categoryMajors}`);
            }
        }
        
        if (filters.ranking && Number(university.ranking) === Number(filters.ranking)) {
            matches.push(`University Ranking: #${filters.ranking}`);
        }
        
        if (filters.tuitionFee && Number(university.tuitionFee) === Number(filters.tuitionFee)) {
            matches.push(`Tuition Fee: $${filters.tuitionFee.toLocaleString()}`);
        }
        
        if (filters.rankingMajors && university.majors && Array.isArray(university.majors)) {
            const hasRankingMajor = university.majors.some(major => {
                if (typeof major === 'object' && major.majorRanking) {
                    if (filters.majors) {
                        return major.majorName === filters.majors && 
                               Number(major.majorRanking) === Number(filters.rankingMajors);
                    } else {
                        return Number(major.majorRanking) === Number(filters.rankingMajors);
                    }
                }
                return false;
            });
            if (hasRankingMajor) {
                matches.push(`Major Ranking: #${filters.rankingMajors}`);
            }
        }
        
        if (filters.requirements && university.majors && Array.isArray(university.majors)) {
            const hasRequirement = university.majors.some(major => {
                if (typeof major === 'object' && major.majorRequirements && Array.isArray(major.majorRequirements)) {
                    if (filters.majors && major.majorName !== filters.majors) {
                        return false;
                    }
                    return major.majorRequirements.some(req => {
                        if (typeof req === 'object' && req.type && req.value) {
                            let requirementText = req.type;
                            if (req.subItem) {
                                requirementText += ` ${req.subItem}`;
                            }
                            requirementText += ` ${req.value}`;
                            return requirementText === filters.requirements;
                        }
                        return req === filters.requirements;
                    });
                }
                return false;
            });
            if (hasRequirement) {
                matches.push(`Requirement: ${filters.requirements}`);
            }
        }
        
        return matches;
    };

    const DropdownFilter = ({ type, label, placeholder }) => {
        const availableOptions = getAvailableOptions[type] || [];
        
        // Add safety checks for state
        const isOpen = dropdownOpen[type] || false;
        const currentFilter = filters[type] || '';
        
        return (
            <div className="" ref={el => dropdownRefs.current[type] = el}>
                <div className="relative">
                    <button
                        onClick={() => handleDropdownToggle(type)}
                        className="px-4 py-3 border border-gray2nd rounded-full bg-white flex justify-between items-center gap-8 hover:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary w-auto "
                    >
                        <span className={currentFilter ? 'text-gray-900' : 'text-gray-500'}>
                            {currentFilter || placeholder}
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
                                    <button
                                        onClick={() => handleFilterChange(type, '')}
                                        className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm transition-colors duration-150"
                                    >
                                        Semua {label}
                                    </button>
                                    {availableOptions.length > 0 ? (
                                        availableOptions.map((option, index) => {
                                            // Handle different data types properly
                                            let optionValue, optionDisplay;
                                            
                                            if (typeof option === 'string' || typeof option === 'number') {
                                                optionValue = option.toString();
                                                optionDisplay = option.toString();
                                            } else if (typeof option === 'object' && option !== null) {
                                                optionValue = option?.name || option?.value || 'Unknown';
                                                optionDisplay = option?.name || option?.value || 'Unknown';
                                            } else {
                                                optionValue = 'Unknown';
                                                optionDisplay = 'Unknown';
                                            }
                                            
                                            return (
                                                <button
                                                    key={`${type}-${index}-${optionValue}`}
                                                    onClick={() => handleFilterChange(type, optionValue)}
                                                    className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm transition-colors duration-150"
                                                >
                                                    {optionDisplay}
                                                </button>
                                            );
                                        })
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
    };

    // Sort dropdown component
    const SortDropdown = () => {
        const sortOptions = [
            { value: 'name-asc', label: '🔤 Name A-Z' },
            { value: 'name-desc', label: '🔤 Name Z-A' },
            { value: 'ranking-asc', label: '🏆 Best Ranking First' },
            { value: 'ranking-desc', label: '📉 Worst Ranking First' },
            { value: 'top-100', label: '🎯 Top 100' },
            { value: 'country-asc', label: '🌍 Country A-Z' },
            { value: 'country-desc', label: '🌍 Country Z-A' },
            { value: 'tuition-asc', label: '💰 Tuition Low to High' },
            { value: 'tuition-desc', label: '💰 Tuition High to Low' },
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

    // Skeleton component for loading state
    const UniversitySkeleton = () => (
        <div className="bg-white h-[27rem] flex flex-col justify-between items-center rounded-2xl border-1 border-gray2nd overflow-hidden animate-pulse">
            <div className="flex flex-col justify-between items-start gap-2 w-full">
                <div className="relative w-full">
                    {/* Image skeleton */}
                    <div className="w-full h-50 bg-gray-200"></div>
                    {/* Rating badge skeleton */}
                    <div className="absolute top-2 right-2 bg-gray-200 rounded-full p-3 w-16 h-10"></div>
                </div>

                <div className="p-4 flex flex-col justify-between items-start gap-2 w-full">
                    <div className="flex flex-col justify-between items-start gap-1 w-full">
                        {/* University name skeleton */}
                        <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                        {/* Country skeleton */}
                        <div className="h-5 bg-gray-200 rounded w-1/2 mt-1"></div>
                        {/* Description skeleton */}
                        <div className="h-4 bg-gray-200 rounded w-full mt-1"></div>
                        <div className="h-4 bg-gray-200 rounded w-5/6 mt-1"></div>
                    </div>
                </div>
            </div>

            {/* Button skeleton */}
            <button className="w-full mx-4 bg-gray-200 text-transparent py-3 px-4 transition-colors ease-out duration-300 mb-4 rounded">
                See University
            </button>
        </div>
    );

    const UniversityCard = ({ university }) => (
        <div className="bg-white h-full min-h-[27rem] flex flex-col justify-between items-center rounded-2xl border-1 border-gray2nd overflow-hidden hover:shadow-lg transition-all duration-300 ease-out hover:scale-[1.02]">
            <div className="flex flex-col justify-between items-start gap-2 flex-grow">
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

                <div className="p-4 flex flex-col justify-between items-start gap-2 flex-grow">
                    <div className="flex flex-col justify-between items-start gap-1 flex-grow">
                        <h3 className="font-bold text-lg line-clamp-2">{university.name}</h3>
                        <p className="text-black font-sm font-semibold">{university.country}</p>
                        <p className="text-xs font-reguler text-black line-clamp-3">{university.description}</p>
                        
                        {/* Match Criteria Section */}
                        {(() => {
                            const matches = getMatchCriteria(university);
                            return matches.length > 0 && (
                                <div className="w-full mt-3 pt-3 border-t border-gray-200">
                                    <p className="text-xs font-semibold text-green-600 mb-2">✓ Matches your filters:</p>
                                    <div className="flex flex-wrap gap-1">
                                        {matches.slice(0, 2).map((match, index) => (
                                            <span 
                                                key={index}
                                                className="inline-block bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full"
                                            >
                                                {match}
                                            </span>
                                        ))}
                                        {matches.length > 2 && (
                                            <span className="inline-block bg-blue-100 text-blue-600 text-xs px-2 py-1 rounded-full">
                                                +{matches.length - 2} more
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })()}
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
        try {
            if (loading) {
                return (
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8 w-full">
                        {Array.from({ length: 9 }).map((_, index) => (
                            <UniversitySkeleton key={index} />
                        ))}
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
                    {/* Grid universitas */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
                        {displayedUniversities.map((university) => (
                            <UniversityCard
                                key={university.id}
                                university={university}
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
        } catch (error) {
            console.error('Error rendering universities grid:', error);
            return (
                <div className="text-center py-20">
                    <div className="text-red-500 mb-4">
                        <FiSearch className="w-16 h-16 mx-auto" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        Oops! Something went wrong
                    </h3>
                    <p className="text-gray-600">
                        Please try refreshing the page or contact support if the problem persists.
                    </p>
                </div>
            );
        }
    };

    return (
        <div className="w-full flex-col justify-between items-center">
            {(() => {
                try {
                    return (
                        <div className="flex flex-col gap-10 lg:gap-20">
                            <Banner
                                bannerindex1image={BannerBg}
                                bannerTitleClassName="px-6 sm:px-12 lg:px-0 text-white font-bold text-4xl lg:text-5xl text-center lg:text-left leading-tight"
                                bannerTitle="Start Your Global Education Journey"
                                bannerSubTitleClassName="text-white font-semibold text-lg text-center xl:text-left px-6"
                                bannerSubTitle="Use our smart filters to explore universities by location, subject, or scholarship — all in one place."
                                buttonNavigation="/explore-colleges#explore"
                                buttonClassName="mt-6 px-6 py-2 bg-primary text-black font-bold rounded-full hover:bg-tertiary hover:text-black transition-colors duration-500"
                                buttonName="Explore Universities">
                            </Banner>

                            <div id="explore" className="container mx-auto">
                                <div className="px-6 sm:px-12 lg:px-20 3xl:px-0 gap-20">
                                    <div className="w-full flex flex-col justify-between items-center xl:items-start gap-10">
                                        <div className="w-full flex flex-col xl:flex-row justify-between items-end gap-16">
                                            <div className="xl:w-1/2 flex flex-col justify-between items-start gap-2">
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

                                            <div className="w-full">
                                                {/* Filters */}
                                                <div className="flex flex-wrap justify-end items-center gap-2 w-fit">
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
                                                        type="categoryMajors"
                                                        label="Category Majors"
                                                        placeholder="Category Majors"
                                                    />
                                                    <DropdownFilter
                                                        type="ranking"
                                                        label="Ranking University"
                                                        placeholder="Ranking University"
                                                    />
                                                    <DropdownFilter
                                                        type="tuitionFee"
                                                        label="Tuition Fee"
                                                        placeholder="Tuition Fee"
                                                    />
                                                    <DropdownFilter
                                                        type="rankingMajors"
                                                        label="Ranking Majors"
                                                        placeholder="Ranking Majors"
                                                    />
                                                    <DropdownFilter
                                                        type="requirements"
                                                        label="Requirements"
                                                        placeholder="Requirements"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Universities List Header */}
                                        <div className="flex flex-col md:flex-row justify-between gap-4 w-full items-start">
                                            <div className="flex flex-col justify-center items-start gap-1">
                                                <h4 className="text-lg text-black font-semibold">Universities</h4>

                                                <p className="text-gray-600 text-sm">
                                                    Showing {displayedUniversities.length} universities (Page {currentPage} from {totalPages})
                                                </p>

                                                {sortOption !== 'name-asc' && (
                                                    <p className="text-blue-600 text-xs">
                                                        Sorted by: {(() => {
                                                            const currentSort = [
                                                                { value: 'name-asc', label: 'Name A-Z' },
                                                                { value: 'name-desc', label: 'Name Z-A' },
                                                                { value: 'ranking-asc', label: 'Best Ranking First' },
                                                                { value: 'ranking-desc', label: 'Worst Ranking First' },
                                                                { value: 'top-100', label: 'Top 100 Universities' },
                                                                { value: 'country-asc', label: 'Country A-Z' },
                                                                { value: 'country-desc', label: 'Country Z-A' },
                                                                { value: 'tuition-asc', label: 'Tuition Low to High' },
                                                                { value: 'tuition-desc', label: 'Tuition High to Low' },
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

                                        {/* Universities Grid with pagination */}
                                        {renderUniversitiesGrid()}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                } catch (error) {
                    console.error('Error rendering ExploreColleges:', error);
                    return (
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

                            <div className="container mx-auto">
                                <div className="px-6 sm:px-12 lg:px-20 3xl:px-0 gap-20">
                                    <div className="text-center py-20">
                                        <div className="text-red-500 mb-4">
                                            <FiSearch className="w-16 h-16 mx-auto" />
                                        </div>
                                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                            Oops! Something went wrong
                                        </h3>
                                        <p className="text-gray-600">
                                            Please try refreshing the page or contact support if the problem persists.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                }
            })()}
        </div>
    );
};

export default ExploreColleges;