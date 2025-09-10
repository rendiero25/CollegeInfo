import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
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
import { FiSearch, FiStar, FiChevronDown, FiChevronLeft, FiChevronRight, FiCheck, FiList, FiFilter } from 'react-icons/fi';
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
    const [allMajorsData, setAllMajorsData] = useState([]); // all majors with metadata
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
    const [dropdownOpen, setDropdownOpen] = useState({ 
        sort: false,
        categoryMajors: false,
        country: false,
        university: false,
        universityRanking: false,
        tuitionFee: false,
        programs: false,
        rankingMajors: false,
        requirements: false
    });
    
    // Filter state - Progressive waterfall system
    const [filters, setFilters] = useState({
        region: [],
        country: [],
        programs: [],
        rankingMajor: [],
        major: [],
        faculty: [],
        universities: [],
        tuitionFee: [],
        scholarships: []
    });
    
    const [filterOptions, setFilterOptions] = useState({
        regions: [],
        countries: [],
        programs: [],
        rankingMajors: [],
        majors: [],
        faculties: [],
        universities: [],
        tuitionFees: [],
        scholarships: []
    });
    
    // Store all filtered data and universities for cascade filtering
    const [allFilteredData, setAllFilteredData] = useState([]);
    const [allUniversities, setAllUniversities] = useState([]);
    
    // Refs
    const dropdownRefs = useRef({});
    const dropdownOpenRef = useRef({ 
        sort: false,
        region: false,
        country: false,
        programs: false,
        rankingMajor: false,
        major: false,
        faculty: false,
        universities: false,
        tuitionFee: false,
        scholarships: false
    });

    const [activeFilters, setActiveFilters] = useState({
        region: true,
        country: true,
        programs: true,
        rankingMajor: true,
        universities: true,
        faculty: true,
        major: true,
        tuitionFee: true,
        scholarships: true
    });

    const clearAllFilters = () => {
        setSearchTerm('');
        setFilters({
            region: [],
            country: [],
            programs: [],
            rankingMajor: [],
            universities: [],
            faculty: [],
            major: [],
            tuitionFee: [],
            scholarships: []
        });
        setSortOption('default');
        
        // Reset active filters but keep them enabled
        setActiveFilters({
            region: true,
            country: true,
            programs: true,
            rankingMajor: true,
            universities: true,
            faculty: true,
            major: true,
            tuitionFee: true,
            scholarships: true
        });
    };

    // Progressive waterfall filter system - Sequential order
    const getFilterOrder = useCallback(() => {
        // Return filter order for sequential cascade system:
        // Region → Country → Programs → Ranking University → University → Faculty → Major → Tuition Fee → Scholarship
        return [
            'region',       // Geographic filter
            'country',      // Country filter
            'programs',     // Program type
            'rankingMajor', // University ranking
            'universities', // University selection
            'faculty',      // Faculty/department
            'major',        // Specific major
            'tuitionFee',   // Financial consideration
            'scholarships'  // Scholarship availability
        ];
    }, []);

    // Helper functions for filter enabling logic
    const hasSelection = useCallback((filterType) => {
        return filters[filterType] && filters[filterType].length > 0;
    }, [filters]);

    const hasAllSelected = useCallback((filterType) => {
        const allOptions = filterOptions[`${filterType}s`] || [];
        return filters[filterType] && 
               filters[filterType].length > 0 && 
               filters[filterType].length === allOptions.length;
    }, [filters, filterOptions]);

    // Check if filter should be enabled (progressive cascade)
    const isFilterEnabled = useCallback((filterType) => {
        // Enable Major filter only if Faculty is selected
        if (filterType === 'major') {
            return activeFilters.faculty && hasSelection('faculty');
        }

        switch (filterType) {
            case 'region':
                return true; // Always enabled as first filter

            case 'country':
                return hasSelection('region') || hasAllSelected('region');

            case 'programs':
                return hasSelection('country') || hasAllSelected('country');

            case 'rankingMajor':
                return hasSelection('programs') || hasAllSelected('programs');

            case 'universities':
                return hasSelection('rankingMajor') || hasAllSelected('rankingMajor');

            case 'faculty':
                return hasSelection('universities') || hasAllSelected('universities');

            case 'major':
                return hasSelection('rankingMajor') || hasAllSelected('rankingMajor');

            case 'tuitionFee':
                return hasSelection('major') || hasAllSelected('major');

            case 'scholarships':
                return hasSelection('tuitionFee') || hasAllSelected('tuitionFee');
                
            default:
                return true;
        }
    }, [activeFilters, hasSelection, hasAllSelected]);

    // Get available options with progressive filtering
    const getAvailableOptions = useMemo(() => {
        // Helper function to progressively filter majors WITHOUT current filter applied
        const getProgressivelyFilteredMajorsForOptions = (excludeFilter = null) => {
            if (!allMajorsData || allMajorsData.length === 0) {
                return [];
            }
            
            return allMajorsData.filter(major => {
                const normalizeString = (str) => {
                    return str && typeof str === 'string' ? str.trim() : '';
                };
                
                // Region filter (progressive)
                if (excludeFilter !== 'region' && filters.region.length > 0) {
                    const majorRegion = normalizeString(major.region);
                    if (!majorRegion || !filters.region.includes(majorRegion)) {
                        return false;
                    }
                }
                
                // Country filter (progressive)
                if (excludeFilter !== 'country' && filters.country.length > 0) {
                    const majorCountry = normalizeString(major.country);
                    if (!majorCountry || !filters.country.includes(majorCountry)) {
                        return false;
                    }
                }
                
                // Programs filter (progressive)
                if (excludeFilter !== 'programs' && filters.programs.length > 0) {
                    const majorPrograms = major.majorPrograms || [];
                    const hasMatchingProgram = filters.programs.some(program => 
                        majorPrograms.some(mProgram => 
                            normalizeString(mProgram) === normalizeString(program)
                        )
                    );
                    if (!hasMatchingProgram) {
                        return false;
                    }
                }
                
                // University Ranking filter (progressive)
                if (excludeFilter !== 'rankingMajor' && filters.rankingMajor.length > 0) {
                    // Get university ranking from universityRanking field (consistent with filterMajors function)
                    const universityRanking = major.universityRanking;
                    if (universityRanking === 'N/A' || universityRanking === null || universityRanking === undefined) return false;
                    
                    const rankingNum = Number(universityRanking);
                    if (isNaN(rankingNum)) return false; // Skip if not a valid number
                    
                    const passesRanking = filters.rankingMajor.some(selectedRange => {
                        switch (selectedRange) {
                            case '< 10':
                                return rankingNum < 10;
                            case '11 - 50':
                                return rankingNum >= 11 && rankingNum <= 50;
                            case '51 - 100':
                                return rankingNum >= 51 && rankingNum <= 100;
                            case '101 - 200':
                                return rankingNum >= 101 && rankingNum <= 200;
                            case '201 - 300':
                                return rankingNum >= 201 && rankingNum <= 300;
                            case '> 300':
                                return rankingNum > 300;
                            default:
                                return false;
                        }
                    });
                    
                    if (!passesRanking) return false;
                }
                
                // Major filter (progressive)
                if (excludeFilter !== 'major' && filters.major.length > 0) {
                    const majorName = normalizeString(major.majorName);
                    if (!majorName || !filters.major.some(name => 
                        normalizeString(name) === majorName)) {
                        return false;
                    }
                }
                
                // Faculty filter (progressive)
                if (excludeFilter !== 'faculty' && filters.faculty.length > 0) {
                    const majorFaculty = normalizeString(major.majorCategory);
                    if (!majorFaculty || !filters.faculty.some(faculty => 
                        normalizeString(faculty) === majorFaculty)) {
                        return false;
                    }
                }
                
                // Universities filter (progressive)
                if (excludeFilter !== 'universities' && filters.universities.length > 0) {
                    const universityName = normalizeString(major.universityName);
                    if (!universityName || !filters.universities.some(name => 
                        normalizeString(name) === universityName)) {
                        return false;
                    }
                }
                
                // Tuition Fee filter (progressive)
                if (excludeFilter !== 'tuitionFee' && filters.tuitionFee.length > 0) {
                    const tuitionFee = Number(major.universityTuitionFee || major.majorTuitionFee || 0);
                    if (isNaN(tuitionFee)) return false;
                    
                    const passesAnyRange = filters.tuitionFee.some(selectedRange => {
                        switch (selectedRange) {
                            case '< $10,000':
                                return tuitionFee < 10000;
                            case '$10,000 - $30,000':
                                return tuitionFee >= 10000 && tuitionFee <= 30000;
                            case '$30,000 - $50,000':
                                return tuitionFee >= 30000 && tuitionFee <= 50000;
                            case '> $50,000':
                                return tuitionFee > 50000;
                            default:
                                return false;
                        }
                    });
                    
                    if (!passesAnyRange) return false;
                }
                
                // Scholarships filter (progressive)
                if (excludeFilter !== 'scholarships' && filters.scholarships.length > 0) {
                    const scholarships = major.scholarships || [];
                    const hasMatchingScholarship = filters.scholarships.some(scholarship => 
                        scholarships.some(mScholarship => {
                            let scholarshipType = null;
                            if (typeof mScholarship === 'object') {
                                scholarshipType = mScholarship.type || mScholarship.name;
                            } else if (typeof mScholarship === 'string') {
                                scholarshipType = mScholarship;
                            }
                            return scholarshipType && normalizeString(scholarshipType) === normalizeString(scholarship);
                        })
                    );
                    if (!hasMatchingScholarship) {
                        return false;
                    }
                }
                
                return true;
            });
        };

        // Extract unique values from filtered data
        const getUniqueValues = (field, dataArray = null) => {
            const data = dataArray || allMajorsData || [];
            const values = new Set();
            
            data.forEach(major => {
                let value = null;
                switch (field) {
                    case 'regions':
                        value = major.region;
                        break;
                    case 'countries':
                        value = major.country;
                        break;
                    case 'programs':
                        if (major.majorPrograms && Array.isArray(major.majorPrograms)) {
                            major.majorPrograms.forEach(program => {
                                if (program && typeof program === 'string') {
                                    values.add(program);
                                }
                            });
                            return;
                        } else if (major.majorPrograms && typeof major.majorPrograms === 'string') {
                            values.add(major.majorPrograms);
                            return;
                        }
                        break;
                    case 'majors':
                        value = major.majorName;
                        break;
                    case 'faculties':
                        value = major.majorCategory;
                        break;
                    case 'universities':
                        value = major.universityName;
                        break;
                    case 'scholarships':
                        if (major.scholarships && Array.isArray(major.scholarships)) {
                            major.scholarships.forEach(scholarship => {
                                if (typeof scholarship === 'object') {
                                    values.add(scholarship.type || scholarship.name);
                                } else if (typeof scholarship === 'string') {
                                    values.add(scholarship);
                                }
                            });
                            return;
                        }
                        break;
                    default:
                        break;
                }
                
                if (value && typeof value === 'string' && value.trim()) {
                    values.add(value.trim());
                }
            });
            
            return Array.from(values).sort();
        };

        // Return progressive options
        const options = {
            regions: getUniqueValues('regions'),
            // Country options (show based on selected regions, but EXCLUDE current country filter)
            countries: filters.region.length > 0 
                ? getUniqueValues('countries', getProgressivelyFilteredMajorsForOptions('country'))
                : getUniqueValues('countries'),
            programs: getUniqueValues('programs', getProgressivelyFilteredMajorsForOptions('programs')),
            rankingMajors: ['< 10', '11 - 50', '51 - 100', '101 - 200', '201 - 300', '> 300'],
            majors: getUniqueValues('majors', getProgressivelyFilteredMajorsForOptions('major')),
            faculties: getUniqueValues('faculties', getProgressivelyFilteredMajorsForOptions('faculty')),
            universities: getUniqueValues('universities', getProgressivelyFilteredMajorsForOptions('universities')),
            tuitionFees: ['< $10,000', '$10,000 - $30,000', '$30,000 - $50,000', '> $50,000'],
            scholarships: getUniqueValues('scholarships', getProgressivelyFilteredMajorsForOptions('scholarships'))
        };

        return options;
    }, [allMajorsData, filters]);

    // Filter handler with progressive waterfall cascade system
    const handleFilterChange = useCallback((filterType, value, isMultiple = true) => {
        try {
            const filterOrder = getFilterOrder();
            const currentIndex = filterOrder.indexOf(filterType);
            
            setFilters(prev => {
                const newFilters = { ...prev };
                
                if (isMultiple && Array.isArray(newFilters[filterType])) {
                    // Handle multiple selection
                    if (value === '') {
                        // Clear all selections
                        newFilters[filterType] = [];
                    } else {
                        // Toggle selection
                        const currentArray = newFilters[filterType];
                        if (currentArray.includes(value)) {
                            // Remove if already selected
                            newFilters[filterType] = currentArray.filter(item => item !== value);
                        } else {
                            // Add if not selected
                            newFilters[filterType] = [...currentArray, value];
                        }
                    }
                } else {
                    // Handle single selection
                    newFilters[filterType] = value;
                }
                
                // Reset subsequent filters when current filter changes significantly
                if (currentIndex !== -1) {
                    const shouldResetSubsequent = 
                        (isMultiple && newFilters[filterType].length === 0) ||
                        (!isMultiple && (!newFilters[filterType] || newFilters[filterType] === ''));
                    
                    if (shouldResetSubsequent) {
                        filterOrder.slice(currentIndex + 1).forEach(subsequentFilter => {
                            if (Array.isArray(newFilters[subsequentFilter])) {
                                newFilters[subsequentFilter] = [];
                            } else {
                                newFilters[subsequentFilter] = '';
                            }
                        });
                    }
                }
                
                return newFilters;
            });
            
            // Close dropdown after selection
            setDropdownOpen(prev => ({ ...prev, [filterType]: false }));
            
        } catch (error) {
            console.error('Error updating filter:', error);
        }
    }, [getFilterOrder]);

    // Update filter options when available options change
    useEffect(() => {
        setFilterOptions(getAvailableOptions);
    }, [getAvailableOptions]);

    // Handle sort change
    const handleSortChange = useCallback((sortType) => {
        setSortOption(sortType);
        setDropdownOpen(prev => ({ ...prev, sort: false }));
        
        // Log activity if user is authenticated
        if (currentUser) {
            log({
                type: 'filter',
                filterType: 'sort',
                filterValue: sortType,
                targetType: 'major'
            });
        }
    }, [setSortOption, log, currentUser]);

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
            
            // Fetch scholarships from scholarships collection (same as ExploreColleges)
            console.log('🎓 Loading scholarships from scholarships collection...');
            let scholarshipsFromCollection = [];
            try {
                const scholarshipsSnapshot = await getDocs(collection(db, 'scholarships'));
                const scholarshipsSet = new Set();
                
                scholarshipsSnapshot.docs.forEach(doc => {
                    const data = doc.data();
                    // Menggunakan field 'name' dari collection scholarships
                    if (data.name && typeof data.name === 'string' && data.name.trim()) {
                        scholarshipsSet.add(data.name.trim());
                    }
                });
                
                scholarshipsFromCollection = Array.from(scholarshipsSet).sort();
                console.log('🎓 Loaded scholarships from collection:', scholarshipsFromCollection);
                console.log('🎓 Scholarships collection size:', scholarshipsSnapshot.size);
            } catch (error) {
                console.error('Error loading scholarships from collection:', error);
            }
            
            // Fetch programs from universities > majors > majorPrograms (same as ExploreColleges)
            console.log('🔍 Extracting programs from universities > majors > majorPrograms...');
            const universitiesCollection = collection(db, 'universities');
            const snapshot = await getDocs(universitiesCollection);
            const programsSet = new Set();
            
            snapshot.docs.forEach(doc => {
                const data = doc.data();
                if (data.majors && Array.isArray(data.majors)) {
                    data.majors.forEach(major => {
                        if (typeof major === 'object' && major.majorPrograms && Array.isArray(major.majorPrograms)) {
                            major.majorPrograms.forEach(program => {
                                if (program && program.trim && program.trim()) {
                                    programsSet.add(program.trim());
                                }
                            });
                        }
                    });
                }
            });
            
            const extractedPrograms = Array.from(programsSet).sort();
            console.log('📋 Programs extracted:', extractedPrograms.length, 'unique programs');
            console.log('📋 Sample programs:', extractedPrograms.slice(0, 10));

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
                                majorCategory: majorCategory,
                                ranking: university.ranking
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

            // Create all majors list with detailed metadata (each major from each university)
            const allMajors = [];
            
            snapshot.docs.forEach(doc => {
                const data = doc.data();
                const university = {
                    id: doc.id,
                    name: data.name || 'Unknown University',
                    country: data.country || 'Unknown',
                    ranking: data.ranking || 'N/A',
                    image: typeof data.image === 'string' ? data.image : (data.image?.url || ''),
                    url: data.url || '',
                    website: data.website || ''
                };

                if (data.majors && Array.isArray(data.majors)) {
                    data.majors.forEach(major => {
                        let majorData = {
                            majorName: '',
                            majorCategory: 'Other',
                            majorRanking: 'N/A',
                            majorDescription: '',
                            majorPrograms: [],
                            majorRequirements: [],
                            majorTuitionFee: '',
                            majorUrl: ''
                        };

                        // Handle both old format (string) and new format (object)
                        if (typeof major === 'string') {
                            majorData.majorName = major;
                        } else if (typeof major === 'object' && major.majorName) {
                            majorData = {
                                majorName: major.majorName || '',
                                majorCategory: major.majorCategory || 'Other',
                                majorRanking: major.majorRanking && !isNaN(Number(major.majorRanking)) ? Number(major.majorRanking) : 'N/A',
                                majorDescription: major.majorDescription || '',
                                majorPrograms: major.majorPrograms || [],
                                majorRequirements: major.majorRequirements || [],
                                majorTuitionFee: major.majorTuitionFee || '',
                                majorUrl: major.majorUrl || ''
                            };
                            
                            // Debug programs data extraction
                            if (major.majorPrograms && Array.isArray(major.majorPrograms) && major.majorPrograms.length > 0) {
                                console.log(`✅ Found programs for ${major.majorName} at ${data.name}:`, major.majorPrograms);
                            } else if (major.majorPrograms) {
                                console.log(`⚠️ Programs field exists but not array for ${major.majorName}:`, major.majorPrograms, typeof major.majorPrograms);
                            } else {
                                console.log(`❌ No programs for ${major.majorName} at ${data.name}`);
                            }
                        }

                        if (majorData.majorName) {
                        // Create unique major entry for each university
                        allMajors.push({
                            id: `${university.id}-${majorData.majorName.replace(/\s+/g, '-').toLowerCase()}`,
                            ...majorData,
                            university: university,
                            country: university.country,
                            region: data.region || 'Unknown', // Add region from university data
                            universityName: university.name,
                            universityId: university.id,
                            universityUrl: university.url || university.website,
                            universityRanking: university.ranking,
                            universityTuitionFee: data.tuitionFee || 'N/A',
                            scholarships: data.scholarships || [] // Add university scholarships to major
                        });
                        }
                    });
                }
            });

            // Sort all majors by name
            allMajors.sort((a, b) => a.majorName.localeCompare(b.majorName));

            // Extract filter options from universities data
            const categoryMajorsSet = new Set();
            const majorsSet = new Set();
            // programsSet already declared above
            const rankingMajorsSet = new Set();
            const requirementsSet = new Set();
            const regionsSet = new Set();
            const countriesSet = new Set();
            const universitiesSet = new Set();
            const universityRankingsSet = new Set();
            const tuitionFeesSet = new Set();
            // scholarshipsSet tidak diperlukan lagi karena diambil dari collection terpisah

            snapshot.docs.forEach(doc => {
                const data = doc.data();
                
                // Extract regions
                if (data.region) {
                    regionsSet.add(data.region);
                }
                
                // Extract countries
                if (data.country) {
                    countriesSet.add(data.country);
                }
                
                // Extract university name
                if (data.name) {
                    universitiesSet.add(data.name);
                }
                
                // Extract university ranking
                if (data.ranking && !isNaN(Number(data.ranking))) {
                    universityRankingsSet.add(Number(data.ranking));
                }
                
                // Extract tuition fee
                if (data.tuitionFee && !isNaN(Number(data.tuitionFee))) {
                    tuitionFeesSet.add(Number(data.tuitionFee));
                }
                
                if (data.majors && Array.isArray(data.majors)) {
                    data.majors.forEach(major => {
                        if (typeof major === 'object' && major.majorName) {
                            // Category majors
                            if (major.majorCategory) {
                                categoryMajorsSet.add(major.majorCategory);
                            }
                            
                            // Majors
                            majorsSet.add(major.majorName);
                            
                            // Programs
                            if (major.majorPrograms && Array.isArray(major.majorPrograms)) {
                                console.log('Found programs for major:', major.majorName, 'programs:', major.majorPrograms);
                                major.majorPrograms.forEach(program => {
                                    if (typeof program === 'string') {
                                        programsSet.add(program);
                                    }
                                });
                            } else {
                                console.log('No programs for major:', major.majorName, 'majorPrograms:', major.majorPrograms);
                            }
                            
                            // Ranking majors
                            if (major.majorRanking && !isNaN(Number(major.majorRanking))) {
                                const rankingNumber = Number(major.majorRanking);
                                rankingMajorsSet.add(rankingNumber);
                                console.log('Added ranking:', rankingNumber, 'for major:', major.majorName, 'at university:', data.name);
                            } else {
                                console.log('Skipped ranking for major:', major.majorName, 'ranking value:', major.majorRanking, 'type:', typeof major.majorRanking);
                            }
                            
                            // Requirements
                            if (major.majorRequirements && Array.isArray(major.majorRequirements)) {
                                major.majorRequirements.forEach(req => {
                                    if (typeof req === 'object' && req.type && req.value) {
                                        let requirementText = req.type;
                                        if (req.subItem) {
                                            requirementText += ` ${req.subItem}`;
                                        }
                                        requirementText += ` ${req.value}`;
                                        requirementsSet.add(requirementText);
                                    } else if (typeof req === 'string' && req.trim()) {
                                        requirementsSet.add(req.trim());
                                    }
                                });
                            }
                        } else if (typeof major === 'string') {
                            majorsSet.add(major);
                        }
                    });
                }
            });

            // Set filter options
            setFilterOptions({
                regions: Array.from(regionsSet).sort(),
                categoryMajors: Array.from(categoryMajorsSet).sort(),
                countries: Array.from(countriesSet).sort(),
                universities: Array.from(universitiesSet).sort(),
                universityRankings: Array.from(universityRankingsSet).sort((a, b) => a - b),
                tuitionFees: Array.from(tuitionFeesSet).sort((a, b) => a - b),
                programs: extractedPrograms, // Use pre-extracted programs from universities > majors > majorPrograms
                rankingMajors: Array.from(rankingMajorsSet).sort((a, b) => a - b),
                requirements: Array.from(requirementsSet).sort(),
                scholarships: scholarshipsFromCollection // Use scholarships from collection
            });

            console.log('🔍 PROGRAMS DEBUG:');
            console.log('Pre-extracted Programs count:', extractedPrograms.length);
            console.log('Pre-extracted Programs:', extractedPrograms);
            console.log('Programs Set size from majors loop:', programsSet.size);
            console.log('Programs from majors loop:', Array.from(programsSet).sort());
            console.log('Sample major with programs:', allMajors.find(m => m.majorPrograms && m.majorPrograms.length > 0));

            console.log('🎓 SCHOLARSHIPS DEBUG:');
            console.log('Scholarships from collection:', scholarshipsFromCollection);
            console.log('Scholarships count:', scholarshipsFromCollection.length);
            console.log('Sample major with scholarships:', allMajors.find(m => m.scholarships && m.scholarships.length > 0));

            console.log('Ranking Majors Options:', Array.from(rankingMajorsSet).sort((a, b) => a - b));
            console.log('Sample major with ranking:', allMajors.find(m => m.majorRanking !== 'N/A'));
            console.log('All majors sample (first 5):', allMajors.slice(0, 5).map(m => ({
                name: m.majorName,
                ranking: m.majorRanking,
                type: typeof m.majorRanking,
                university: m.universityName,
                scholarships: m.scholarships
            })));

            setMajorCategories(categories);
            setMajorsData(majorsDataMap);
            setAllMajorsData(allMajors);
            setUniversitiesData(universitiesMap);
            
            console.log('Loaded categories:', categories.length);
            console.log('Loaded majors data:', majorsDataMap);
            console.log('Loaded all majors:', allMajors.length);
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

    const applySortingToMajors = useCallback((majorsArray, sortType) => {
        const sortedMajors = [...majorsArray];
        
        switch (sortType) {
            case 'name-asc':
                return sortedMajors.sort((a, b) => a.majorName.localeCompare(b.majorName));
            case 'name-desc':
                return sortedMajors.sort((a, b) => b.majorName.localeCompare(a.majorName));
            case 'majors-desc':
                return sortedMajors.sort((a, b) => {
                    const rankingA = a.universityRanking === 'N/A' ? 999 : parseInt(a.universityRanking);
                    const rankingB = b.universityRanking === 'N/A' ? 999 : parseInt(b.universityRanking);
                    return rankingA - rankingB; // Lower ranking number = better rank
                });
            case 'majors-asc':
                return sortedMajors.sort((a, b) => {
                    const rankingA = a.universityRanking === 'N/A' ? 999 : parseInt(a.universityRanking);
                    const rankingB = b.universityRanking === 'N/A' ? 999 : parseInt(b.universityRanking);
                    return rankingB - rankingA; // Higher ranking number = worse rank
                });
            default:
                return sortedMajors;
        }
    }, []);

    const filterMajors = useCallback(() => {
        let result = allMajorsData;
        
        // Apply search filter
        if (searchTerm.trim()) {
            result = allMajorsData.filter(major =>
                major.majorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                major.majorCategory.toLowerCase().includes(searchTerm.toLowerCase()) ||
                major.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
                major.universityName.toLowerCase().includes(searchTerm.toLowerCase())
            );
            // Only log search if user is authenticated
            if (currentUser) {
                logSearch(searchTerm, 'majors');
            }
        }
        
        // Apply filters based on major criteria
        if (filters.categoryMajors && filters.categoryMajors.length > 0) {
            result = result.filter(major => 
                filters.categoryMajors.includes(major.majorCategory)
            );
        }
        
        // Apply region filter
        if (filters.region && filters.region.length > 0) {
            result = result.filter(major => 
                filters.region.includes(major.region)
            );
        }

        // Apply country filter
        if (filters.country && filters.country.length > 0) {
            result = result.filter(major => 
                filters.country.includes(major.country)
            );
        }

        // Apply major filter
        if (filters.major && filters.major.length > 0) {
            result = result.filter(major => 
                filters.major.includes(major.majorName)
            );
        }

        // Apply faculty filter
        if (filters.faculty && filters.faculty.length > 0) {
            result = result.filter(major => 
                filters.faculty.includes(major.majorCategory)
            );
        }

        // Apply universities filter
        if (filters.universities && filters.universities.length > 0) {
            result = result.filter(major => 
                filters.universities.includes(major.universityName)
            );
        }
        
        // Apply tuition fee filter
        if (filters.tuitionFee && filters.tuitionFee.length > 0) {
            result = result.filter(major => {
                const tuitionFee = Number(major.universityTuitionFee);
                if (isNaN(tuitionFee)) return false;
                
                return filters.tuitionFee.some(selectedRange => {
                    switch (selectedRange) {
                        case '< $10,000':
                            return tuitionFee < 10000;
                        case '$10,000 - $30,000':
                            return tuitionFee >= 10000 && tuitionFee <= 30000;
                        case '$30,000 - $50,000':
                            return tuitionFee >= 30000 && tuitionFee <= 50000;
                        case '> $50,000':
                            return tuitionFee > 50000;
                        default:
                            return false;
                    }
                });
            });
        }
        
        if (filters.programs && filters.programs.length > 0) {
            result = result.filter(major => {
                return major.majorPrograms && major.majorPrograms.some(program =>
                    filters.programs.includes(program)
                );
            });
        }
        
        if (filters.rankingMajor && filters.rankingMajor.length > 0) {
            console.log('=== UNIVERSITY RANKING FILTER DEBUG ===');
            console.log('Filter values:', filters.rankingMajor);
            
            result = result.filter(major => {
                // Handle 'N/A' rankings
                if (major.universityRanking === 'N/A' || major.universityRanking === null || major.universityRanking === undefined) {
                    console.log('Skipping - No university ranking for:', major.universityName);
                    return false; // Don't include N/A rankings in numeric filters
                }
                
                // Convert ranking to number
                const rankingNum = Number(major.universityRanking);
                if (isNaN(rankingNum)) {
                    console.log('Invalid ranking value:', major.universityRanking, 'for university:', major.universityName);
                    return false;
                }
                
                // Check if the university's ranking matches any of the selected ranges
                const matches = filters.rankingMajor.some(selectedRange => {
                    switch (selectedRange) {
                        case '< 10':
                            return rankingNum < 10;
                        case '11 - 50':
                            return rankingNum >= 11 && rankingNum <= 50;
                        case '51 - 100':
                            return rankingNum >= 51 && rankingNum <= 100;
                        case '101 - 200':
                            return rankingNum >= 101 && rankingNum <= 200;
                        case '201 - 300':
                            return rankingNum >= 201 && rankingNum <= 300;
                        case '> 300':
                            return rankingNum > 300;
                        default:
                            console.log('Unknown range:', selectedRange);
                            return false;
                    }
                });
                
                if (matches) {
                    console.log('✓ Match - University:', major.universityName, '| Ranking:', rankingNum, '| Matched filter:', filters.rankingMajor);
                }
                
                return matches;
            });
            
            console.log('Results after university ranking filter:', result.length);
            console.log('Sample results:', result.slice(0, 3).map(r => ({
                university: r.universityName,
                ranking: r.universityRanking,
                major: r.majorName
            })));
            console.log('=== END UNIVERSITY RANKING FILTER ===');
        }

        // Apply scholarships filter
        if (filters.scholarships && filters.scholarships.length > 0) {
            console.log('🎓 Applying scholarships filter:', filters.scholarships);
            result = result.filter(major => {
                console.log(`🎓 Checking major ${major.majorName} scholarships:`, major.scholarships);
                
                const scholarships = major.scholarships || [];
                const hasMatchingScholarship = filters.scholarships.some(scholarship => 
                    scholarships.some(mScholarship => {
                        // Handle different scholarship data structures
                        let scholarshipName = null;
                        
                        if (typeof mScholarship === 'string') {
                            // Direct string scholarship name
                            scholarshipName = mScholarship;
                        } else if (typeof mScholarship === 'object' && mScholarship !== null) {
                            // Object with various possible fields
                            scholarshipName = mScholarship.name || 
                                            mScholarship.scholarshipName || 
                                            mScholarship.type ||
                                            (mScholarship.scholarshipsid && mScholarship.scholarshipsid.type) ||
                                            mScholarship;
                        }
                        
                        const isMatch = scholarshipName && scholarship && 
                                       scholarshipName.toString().toLowerCase() === scholarship.toString().toLowerCase();
                        console.log(`🎓 Scholarship "${scholarshipName}" matches filter "${scholarship}":`, isMatch);
                        return isMatch;
                    })
                );
                
                console.log(`🎓 Major ${major.majorName} has matching scholarship:`, hasMatchingScholarship);
                return hasMatchingScholarship;
            });
            console.log('🎓 Filtered majors after scholarships filter:', result.length);
        }
        
        // if (filters.requirements && filters.requirements.length > 0) {
        //     result = result.filter(major => {
        //         return major.majorRequirements && major.majorRequirements.some(req =>
        //             filters.requirements.includes(req)
        //         );
        //     });
        // }
        
        // Apply sorting
        result = applySortingToMajors(result, sortOption);
        
        return result;
    }, [allMajorsData, searchTerm, sortOption, filters, applySortingToMajors, logSearch, currentUser]);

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

    const handleMajorInfoClick = (major) => {
        // Open major detail page in new tab
        const url = `/major/${major.universityId}/${encodeURIComponent(major.majorName)}`;
        window.open(url, '_blank');
        
        // Only log if user is authenticated
        if (currentUser) {
            log({
                type: 'click',
                targetType: 'major_detail',
                targetId: major.id,
                metadata: {
                    majorName: major.majorName,
                    universityName: major.universityName,
                    majorCategory: major.majorCategory,
                    openedInNewTab: true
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

    // Function to get match criteria for a major
    const getMatchCriteria = (major) => {
        const matches = [];
        
        // Check search term matches
        if (searchTerm.trim()) {
            const search = searchTerm.toLowerCase().trim();
            if (major.majorName?.toLowerCase().includes(search)) {
                matches.push(`"${searchTerm}"`);
            }
            if (major.universityName?.toLowerCase().includes(search)) {
                matches.push(`"${searchTerm}"`);
            }
            if (major.country?.toLowerCase().includes(search)) {
                matches.push(`"${searchTerm}"`);
            }
            if (major.majorCategory?.toLowerCase().includes(search)) {
                matches.push(`"${searchTerm}"`);
            }
        }
        
        // Check filter matches
        if (filters.region && filters.region.length > 0 && filters.region.includes(major.region)) {
            matches.push(`${major.region}`);
        }
        
        if (filters.country && filters.country.length > 0 && filters.country.includes(major.country)) {
            matches.push(`${major.country}`);
        }
        
        if (filters.universities && filters.universities.length > 0 && filters.universities.includes(major.universityName)) {
            matches.push(`${major.universityName}`);
        }
        
        if (filters.programs && filters.programs.length > 0 && major.majorPrograms && Array.isArray(major.majorPrograms)) {
            const matchingPrograms = [];
            major.majorPrograms.forEach(program => {
                if (filters.programs.includes(program) && !matchingPrograms.includes(program)) {
                    matchingPrograms.push(program);
                }
            });
            if (matchingPrograms.length > 0) {
                matches.push(`${matchingPrograms.join(', ')}`);
            }
        }
        
        if (filters.major && filters.major.length > 0 && filters.major.includes(major.majorName)) {
            matches.push(`${major.majorName}`);
        }
        
        if (filters.faculty && filters.faculty.length > 0 && filters.faculty.includes(major.majorFaculty)) {
            matches.push(`${major.majorFaculty}`);
        }
        
        if (filters.scholarships && filters.scholarships.length > 0 && major.scholarships && Array.isArray(major.scholarships)) {
            const matchingScholarships = [];
            major.scholarships.forEach(scholarship => {
                let scholarshipName = null;
                
                if (typeof scholarship === 'string') {
                    scholarshipName = scholarship;
                } else if (typeof scholarship === 'object' && scholarship !== null) {
                    scholarshipName = scholarship.name || 
                                    scholarship.scholarshipName || 
                                    scholarship.type ||
                                    (scholarship.scholarshipsid && scholarship.scholarshipsid.type) ||
                                    scholarship;
                }
                
                if (scholarshipName && filters.scholarships.includes(scholarshipName) && !matchingScholarships.includes(scholarshipName)) {
                    matchingScholarships.push(scholarshipName);
                }
            });
            if (matchingScholarships.length > 0) {
                matches.push(`${matchingScholarships.join(', ')}`);
            }
        }
        
        if (filters.rankingMajor && filters.rankingMajor.length > 0) {
            const majorRanking = Number(major.majorRanking);
            if (majorRanking && majorRanking !== 'N/A' && filters.rankingMajor.includes(majorRanking)) {
                matches.push(`${majorRanking}`);
            }
        }
        
        if (filters.tuitionFee && filters.tuitionFee.length > 0 && major.tuitionFee) {
            const tuitionFeeNum = parseFloat(major.tuitionFee.toString().replace(/[^0-9.]/g, ''));
            if (!isNaN(tuitionFeeNum)) {
                const matchingRanges = filters.tuitionFee.filter(selectedRange => {
                    switch (selectedRange) {
                        case '< 5000':
                            return tuitionFeeNum < 5000;
                        case '5001 - 10000':
                            return tuitionFeeNum >= 5001 && tuitionFeeNum <= 10000;
                        case '10001 - 25000':
                            return tuitionFeeNum >= 10001 && tuitionFeeNum <= 25000;
                        case '25001 - 50000':
                            return tuitionFeeNum >= 25001 && tuitionFeeNum <= 50000;
                        case '> 50000':
                            return tuitionFeeNum > 50000;
                        default:
                            return false;
                    }
                });
                
                if (matchingRanges.length > 0) {
                    matches.push(`${matchingRanges.join(', ')}`);
                }
            }
        }
        
        return matches;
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

    // Get filtered and sorted majors
    const filteredMajors = filterMajors();

    // Pagination
    const totalPages = Math.ceil(filteredMajors.length / categoriesPerPage);
    const startIndex = (currentPage - 1) * categoriesPerPage;
    const endIndex = startIndex + categoriesPerPage;
    const displayedMajors = filteredMajors.slice(startIndex, endIndex);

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

    // DropdownFilter component with progressive waterfall support
    const DropdownFilter = ({ type, label, placeholder, enabled = true }) => {
        const availableOptions = filterOptions[
            type === 'rankingMajor' ? 'rankingMajors' : 
            type === 'faculty' ? 'faculties' : 
            type === 'major' ? 'majors' : 
            type === 'country' ? 'countries' :
            type === 'programs' ? 'programs' :
            type === 'tuitionFee' ? 'tuitionFees' :
            type === 'universities' ? 'universities' :
            type === 'scholarships' ? 'scholarships' :
            type + 's'] || [];
            
        
        // Debug programs dropdown
        if (type === 'programs') {
            console.log('🔍 Programs DropdownFilter Debug:');
            console.log('  filterOptions:', filterOptions);
            console.log('  filterOptions.programs:', filterOptions.programs);
            console.log('  availableOptions:', availableOptions);
            console.log('  availableOptions.length:', availableOptions.length);
            console.log('  enabled:', enabled);
        }
        
        // Debug scholarships dropdown
        if (type === 'scholarships') {
            console.log('🎓 Scholarships DropdownFilter Debug:');
            console.log('  filterOptions:', filterOptions);
            console.log('  filterOptions.scholarships:', filterOptions.scholarships);
            console.log('  availableOptions:', availableOptions);
            console.log('  availableOptions.length:', availableOptions.length);
            console.log('  enabled:', enabled);
        }
        
        // Add safety checks for state
        const isOpen = dropdownOpen[type] || false;
        const currentFilter = filters[type];
        
        // Determine display text based on filter type
        const getDisplayText = () => {
            if (Array.isArray(currentFilter)) {
                if (currentFilter.length === 0) return placeholder;
                if (currentFilter.length === 1) return currentFilter[0];
                return `${currentFilter[0]} (+${currentFilter.length - 1} more)`;
            } else {
                return currentFilter || placeholder;
            }
        };
        
        const displayText = getDisplayText();
        const hasSelection = Array.isArray(currentFilter) ? currentFilter.length > 0 : !!currentFilter;
        
        // Multiple selection filters
        const multipleFilters = ['region', 'country', 'programs', 'rankingMajor', 'major', 'faculty', 'universities', 'tuitionFee', 'scholarships'];
        const isMultipleFilter = multipleFilters.includes(type);

        // Select All/Clear All handlers
        const handleSelectAll = () => {
            const allValues = availableOptions.map(option => {
                if (typeof option === 'string' || typeof option === 'number') {
                    return option.toString();
                } else if (typeof option === 'object' && option !== null) {
                    return option?.name || option?.value || 'Unknown';
                } else {
                    return 'Unknown';
                }
            });
            
            if (Array.isArray(currentFilter) && currentFilter.length === allValues.length) {
                // Deselect all
                setFilters(prev => ({ ...prev, [type]: [] }));
            } else {
                // Select all
                setFilters(prev => ({ ...prev, [type]: allValues }));
            }
        };

        const handleClearAll = () => {
            setFilters(prev => ({ ...prev, [type]: [] }));
        };
        
        return (
            <div className="" ref={el => dropdownRefs.current[type] = el}>
                <div className="relative">
                    <button
                        onClick={() => enabled && handleDropdownToggle(type)}
                        disabled={!enabled}
                        className={`px-4 py-3 border rounded-full bg-white flex justify-between items-center gap-2 focus:outline-none focus:ring-2 focus:ring-secondary w-auto transition-all duration-200 ${
                            enabled 
                                ? 'border-gray2nd hover:border-secondary cursor-pointer' 
                                : 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-50'
                        }`}
                    >
                        <span className={`${hasSelection ? 'text-gray-900' : enabled ? 'text-gray-500' : 'text-gray-400'}`}>
                            {displayText} 
                        </span>
                        <FiChevronDown className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''} ${enabled ? 'text-gray-500' : 'text-gray-300'}`} />
                    </button>

                    <AnimatePresence>
                        {isOpen && enabled && (
                            <motion.div
                                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                transition={{ duration: 0.15, ease: "easeOut" }}
                                className={`absolute z-50 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden transition-all duration-200 ease-in-out transform origin-top-right min-w-full whitespace-nowrap ${
                                    isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
                                }`}
                            >
                                {/* Multiple selection header (ExploreColleges style) */}
                                {isMultipleFilter && (
                                    <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
                                        <div className="text-sm font-medium text-gray-700" style={{ whiteSpace: 'nowrap' }}>
                                            📌 Multiple selection - Choose multiple {label.toLowerCase()}
                                        </div>
                                    </div>
                                )}

                                {/* Control buttons (ExploreColleges style) */}
                                {isMultipleFilter && (
                                    <div className="px-2 py-2 bg-gray-50 border-b border-gray-200 flex gap-2">
                                        <button
                                            onClick={handleClearAll}
                                            className="text-xs px-2 py-1 text-red-600 hover:text-red-700 transition-colors"
                                            style={{ whiteSpace: 'nowrap' }}
                                        >
                                            ✕ Clear All
                                        </button>
                                        <button
                                            onClick={handleSelectAll}
                                            className="text-xs px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                                            style={{ whiteSpace: 'nowrap' }}
                                        >
                                            {Array.isArray(currentFilter) && currentFilter.length > 0 && currentFilter.length === availableOptions.length 
                                                ? '☑ Deselect All' 
                                                : '☐ Select All'}
                                        </button>
                                    </div>
                                )}

                                <div className="max-h-60 overflow-y-auto">
                                    <button
                                        onClick={() => {
                                            handleFilterChange(type, '', isMultipleFilter);
                                            // Close dropdown for single selection filters
                                            if (!isMultipleFilter) {
                                                setDropdownOpen(prev => ({ ...prev, [type]: false }));
                                            }
                                        }}
                                        className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm transition-colors duration-150"
                                    >
                                        All {label}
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
                                            
                                            // Check if this option is selected
                                            const isSelected = Array.isArray(currentFilter) 
                                                ? currentFilter.includes(optionValue)
                                                : currentFilter === optionValue;
                                            
                                            return (
                                                <button
                                                    key={`${type}-${index}-${optionValue}`}
                                                    onClick={() => {
                                                        handleFilterChange(type, optionValue, isMultipleFilter);
                                                        // Close dropdown for single selection filters
                                                        if (!isMultipleFilter) {
                                                            setDropdownOpen(prev => ({ ...prev, [type]: false }));
                                                        }
                                                    }}
                                                    className={`w-full px-4 py-2 text-left text-sm transition-colors duration-150 flex items-center gap-2 whitespace-normal break-words ${
                                                        isSelected 
                                                            ? 'bg-blue-50 text-blue-700 hover:bg-blue-100' 
                                                            : 'hover:bg-gray-100'
                                                    }`}
                                                    style={{ whiteSpace: 'nowrap' }}
                                                >
                                                    {/* Checkbox icon (ExploreColleges style) */}
                                                    {isMultipleFilter && (
                                                        <span className="text-sm">
                                                            {isSelected ? '☑' : '☐'}
                                                        </span>
                                                    )}
                                                    <span className={isSelected && isMultipleFilter ? 'font-semibold' : 'font-normal'}>
                                                        {optionDisplay}
                                                    </span>
                                                    {/* Check icon for single selection */}
                                                    {isSelected && !isMultipleFilter && (
                                                        <FiCheck className="text-blue-600 w-4 h-4 ml-auto" />
                                                    )}
                                                </button>
                                            );
                                        })
                                    ) : (
                                        <div className="px-4 py-2 text-sm text-gray-500">
                                            No options available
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
            { value: 'majors-desc', label: '⭐ Best Ranking' },
            { value: 'majors-asc', label: '⭐ Worst Ranking' }
        ];

        const currentSortLabel = sortOptions.find(option => option.value === sortOption)?.label || 'Sort by';
        const isOpen = dropdownOpen.sort || false;

        return (
            <div className="relative" ref={el => dropdownRefs.current.sort = el}>
                <button
                    onClick={() => handleDropdownToggle('sort')}
                    className={`px-4 py-3 border rounded-full bg-white flex justify-between items-center gap-8 hover:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary w-auto transition-all duration-200 ${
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
                            className={`absolute z-50 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden transition-all duration-200 ease-in-out transform origin-top-right min-w-full whitespace-nowrap ${
                                isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
                            }`}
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
        <div className="w-full flex flex-col items-center min-h-screen bg-gray-50">
            <div className="w-full flex flex-col gap-10 lg:gap-20">
                <Banner
                    bannerindex1image={BannerBg}
                    bannerTitleClassName="px-6 sm:px-12 lg:px-0 text-white font-bold text-4xl lg:text-5xl text-center lg:text-left leading-tight"
                    bannerTitle="Explore Academic Majors"
                    bannerSubTitleClassName="text-white font-semibold text-lg text-center lg:text-left"
                    bannerSubTitle="Discover academic programs organized by category and find the perfect major for your future career."
                    buttonNavigation="/explore-majors#explore"
                    buttonClassName="mt-6 px-6 py-2 bg-primary text-black font-bold rounded-full hover:bg-tertiary hover:text-black transition-colors duration-500"
                    buttonName="Explore Major Categories"
                />

                <div id="explore" className="container mx-auto">
                    <div className="px-6 sm:px-12 lg:px-20 3xl:px-0 gap-20 mb-10">
                        <div className="w-full flex flex-col justify-between items-center xl:items-start gap-10">
                            {/* Header Section */}
                            <div className="w-full flex flex-col justify-between items-end gap-8">
                                <div className="xl:w-full flex flex-row justify-between items-end gap-2">
                                    <h3 className="text-2xl sm:text-5xl text-black font-bold">Explore Academic Majors</h3>
                                    <h4 className="text-lg text-black font-normal 2xl:max-w-2xl">
                                        Discover individual majors from universities worldwide. Filter by country, university ranking, tuition fees, and more to find your perfect academic path.
                                    </h4>
                                </div>

                                {/* Search Input */}
                                <div className="w-full relative mt-5">
                                    <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg" />
                                    <input
                                        type="text"
                                        placeholder="Search majors, universities, or countries..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                    />
                                </div>

                                <div className="w-full flex flex-col justify-center items-center gap-4">
                                    {/* Progressive Waterfall Filters */}
                                    <div className="flex flex-wrap justify-center items-center gap-2 w-full">
                                        <DropdownFilter
                                            type="region"
                                            label="Region"
                                            placeholder="Region"
                                            enabled={isFilterEnabled('region')}
                                        />
                                        <DropdownFilter
                                            type="country"
                                            label="Country"
                                            placeholder="Country"
                                            enabled={isFilterEnabled('country')}
                                        />
                                        <DropdownFilter
                                            type="programs"
                                            label="Program Type"
                                            placeholder="Program"
                                            enabled={isFilterEnabled('programs')}
                                        />
                                        <DropdownFilter
                                            type="rankingMajor"
                                            label="Ranking University"
                                            placeholder="Ranking University"
                                            enabled={isFilterEnabled('rankingMajor')}
                                        />
                                        <DropdownFilter
                                            type="universities"
                                            label="University"
                                            placeholder="University"
                                            enabled={isFilterEnabled('universities')}
                                        />
                                        <DropdownFilter
                                            type="faculty"
                                            label="Faculty/Department"
                                            placeholder="Faculty"
                                            enabled={isFilterEnabled('faculty')}
                                        />
                                        <DropdownFilter
                                            type="major"
                                            label="Major"
                                            placeholder="Major"
                                            enabled={isFilterEnabled('major')}
                                        />
                                        <DropdownFilter
                                            type="tuitionFee"
                                            label="Tuition Fee"
                                            placeholder="Tuition Fee"
                                            enabled={isFilterEnabled('tuitionFee')}
                                        />
                                        <DropdownFilter
                                            type="scholarships"
                                            label="Scholarships"
                                            placeholder="Scholarship"
                                            enabled={isFilterEnabled('scholarships')}
                                        />
                                        
                                        {/* Clear Filter Button - Only show when filters are active */}
                                        {(searchTerm.trim() || 
                                            (filters.region && filters.region.length > 0) ||
                                            (filters.country && filters.country.length > 0) ||
                                            (filters.programs && filters.programs.length > 0) ||
                                            (filters.rankingMajor && filters.rankingMajor.length > 0) ||
                                            (filters.universities && filters.universities.length > 0) ||
                                            (filters.faculty && filters.faculty.length > 0) ||
                                            (filters.major && filters.major.length > 0) ||
                                            (filters.tuitionFee && filters.tuitionFee.length > 0) ||
                                            (filters.scholarships && filters.scholarships.length > 0)) && (
                                            <button
                                                onClick={() => {
                                                    // Clear all filters
                                                    setFilters({
                                                        region: [],
                                                        country: [],
                                                        programs: [],
                                                        rankingMajor: [],
                                                        universities: [],
                                                        faculty: [],
                                                        major: [],
                                                        tuitionFee: [],
                                                        scholarships: []
                                                    });
                                                    setSearchTerm('');
                                                }}
                                                className="cursor-pointer px-4 py-2 border border-red-500 text-red-600 rounded-full hover:bg-red-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 hover:text-white transition-colors duration-200 flex items-center gap-2"
                                            >
                                                <FiFilter className="w-4 h-4" />
                                                Clear Filters
                                            </button>
                                        )}
                                    </div>

                                    <p className='font-normal text-black text-sm'>*Use filters sequentially starting from Region. Each selection will adjust the next filter.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="container w-full px-6 sm:px-12 lg:px-20 3xl:px-0">
                <div className="flex flex-col md:flex-row justify-between gap-4 w-full items-start">
                <div className="flex flex-col justify-center items-start gap-1">
                    <h4 className="text-lg text-black font-semibold">Majors</h4>

                    <p className="text-gray-600 text-sm">
                        Showing {startIndex + 1} to {Math.min(endIndex, filteredMajors.length)} of {filteredMajors.length} majors
                    </p>

                    {sortOption !== 'name-asc' && (
                        <p className="text-blue-600 text-xs">
                            Sorted by: {(() => {
                                const currentSort = [
                                    { value: 'name-asc', label: 'Name A-Z' },
                                    { value: 'name-desc', label: 'Name Z-A' },
                                    { value: 'majors-desc', label: 'Best Major Ranking First' },
                                    { value: 'majors-asc', label: 'Worst Major Ranking First' }
                                ].find(option => option.value === sortOption);
                                return currentSort ? currentSort.label : 'Unknown';
                            })()}
                        </p>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 text-gray-600">
                        <FiList className="w-4 h-4" />
                        <span className="text-sm font-medium">Sort by:</span>
                    </div>
                    <SortDropdown />
                </div>
            </div>

            {/* Active Filters Display */}
            {/* {(Object.values(filters).some(filter => filter && (Array.isArray(filter) ? filter.length > 0 : filter.trim())) || searchTerm) && (
                <div className="flex flex-wrap gap-2 w-full">
                    {Object.entries(filters).map(([filterType, filterValue]) => {
                        // Handle both array and string filters
                        const hasValue = Array.isArray(filterValue) ? filterValue.length > 0 : filterValue && filterValue.trim();
                        if (!hasValue) return null;
                        
                        const displayName = filterType === 'categoryMajors' ? 'Category Major' :
                                          filterType === 'country' ? 'Country' :
                                          filterType === 'university' ? 'University' :
                                          filterType === 'universityRanking' ? 'University Ranking' :
                                          filterType === 'tuitionFee' ? 'Tuition Fee' :
                                          filterType === 'programs' ? 'Programs' :
                                          filterType === 'rankingMajors' ? 'Ranking Majors' :
                                          filterType === 'requirements' ? 'Requirements' : filterType;
                        
                        const displayValue = Array.isArray(filterValue) ? `${filterValue.length} selected` : filterValue;
                        
                        return (
                            <div key={filterType} className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                                <span>{displayName}: {displayValue}</span>
                                <button 
                                    onClick={() => handleFilterChange(filterType, Array.isArray(filterValue) ? [] : '')}
                                    className="hover:bg-green-200 rounded-full p-1"
                                >
                                    <FaTimes className="text-xs" />
                                </button>
                            </div>
                        );
                    })}
                    {searchTerm && (
                        <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                            <span>Search: "{searchTerm}"</span>
                            <button 
                                onClick={() => setSearchTerm('')}
                                className="hover:bg-green-200 rounded-full p-1"
                            >
                                <FaTimes className="text-xs" />
                            </button>
                        </div>
                    )}
                </div>
            )} */}
            </div>
            
            <div className="container mt-10 w-full px-6 sm:px-12 lg:px-20 3xl:px-0">

                {/* Majors Grid */}
                {filteredMajors.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 w-full">
                        <FaBookOpen className="text-6xl text-gray-300 mb-4" />
                        <h3 className="text-xl font-semibold text-gray-600 mb-2">
                            {searchTerm ? 'No majors match your search' : 'No majors found'}
                        </h3>
                        <p className="text-gray-500 text-center max-w-md">
                            {searchTerm 
                                ? 'Try adjusting your search terms or browse all majors.'
                                : 'No majors are available at the moment.'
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
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-5 gap-6 w-full">
                        {displayedMajors.map((major, index) => {
                            // Truncate description to 2 lines (approximately 100 characters)
                            const truncatedDescription = major.majorDescription 
                                ? (major.majorDescription.length > 100 
                                    ? major.majorDescription.substring(0, 100) + '...' 
                                    : major.majorDescription)
                                : 'No description available';

                            return (
                                <motion.div
                                    key={major.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="bg-white h-80 flex flex-col justify-between items-center rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 group"
                                >
                                    <div className="flex flex-col justify-between items-center gap-3 w-full h-full p-4">
                                        {/* <div className="size-12 bg-secondary rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                            <FaGraduationCap className="text-white text-xl" />
                                        </div> */}
                                        
                                        <div className="text-center flex-1 flex flex-col justify-between w-full mt-2">
                                            {/* Major Name */}
                                            <h3 className="text-sm xl:text-lg font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors duration-300 leading-tight">
                                                {major.majorName}
                                            </h3>
                                            
                                            <div className="space-y-2 text-xs flex-1 mt-2">
                                                {/* Major Ranking */}
                                                {major.majorRanking && major.majorRanking !== 'N/A' && (
                                                    <div className="flex items-center justify-center gap-1 text-orange-600">
                                                        <FiStar className="text-xs" />
                                                        <span className="font-medium">Ranking: {major.majorRanking}</span>
                                                    </div>
                                                )}

                                                {/* University Name */}
                                                <div className="flex items-center justify-center gap-1 text-blue-600">
                                                    <FaUniversity className="text-xs" />
                                                    <span className="font-medium text-center line-clamp-1">{major.universityName}</span>
                                                </div>

                                                {/* University Ranking */}
                                                <div className="flex items-center justify-center gap-1 text-blue-600">
                                                    <FaUniversity className="text-xs" />
                                                    <span className="font-medium text-center line-clamp-1">{major.universityRanking}</span>
                                                </div>
                                                
                                                {/* Country */}
                                                <div className="flex items-center justify-center gap-1 text-green-600">
                                                    <span className="text-xs">🌍</span>
                                                    <span className="font-medium">{major.country}</span>
                                                </div>
                                                
                                                {/* Major Category */}
                                                <div className="flex items-center justify-center gap-1 text-purple-600">
                                                    <FaList className="text-xs" />
                                                    <span className="font-medium">{major.majorCategory}</span>
                                                </div>
                                                
                                                {/* Description */}
                                                {/* <div className="text-gray-600 text-xs leading-relaxed px-2">
                                                    <p className="line-clamp-1">{truncatedDescription}</p>
                                                </div> */}
                                            </div>
                                            
                                            {/* Match Criteria Section */}
                                            {(() => {
                                                const matches = getMatchCriteria(major);
                                                return matches.length > 0 && (
                                                    <div className="w-full">
                                                        <p className="text-xs font-semibold text-green-600 mb-2">✓ Matches your filters:</p>
                                                        <div className="flex flex-wrap gap-1">
                                                            {matches.slice(0, 2).map((match, matchIndex) => (
                                                                <span 
                                                                    key={matchIndex}
                                                                    className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium"
                                                                >
                                                                    {match}
                                                                </span>
                                                            ))}
                                                            {matches.length > 2 && (
                                                                <span className="text-xs text-green-600 font-medium">
                                                                    +{matches.length - 2} more
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                    
                                    <button
                                        onClick={() => handleMajorInfoClick(major)}
                                        className="w-full bg-secondary hover:bg-blue-600 text-white text-center py-3 transition-all duration-300"
                                    >
                                        <span className="text-sm cursor-pointer font-medium flex items-center justify-center gap-2">
                                            See Major Info <FaChevronRight className="text-xs" />
                                        </span>
                                    </button>
                                </motion.div>
                            );
                        })}
                    </div>
                )}

                {/* Pagination */}
                <div className="flex flex-col items-center gap-4 w-full">
                    {/* Pagination Info */}
                    <div className="text-sm text-gray-500">
                        Showing {startIndex + 1} to {Math.min(endIndex, filteredMajors.length)} of {filteredMajors.length} majors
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
                                className={`px-4 py-2 cursor-pointer rounded-lg font-medium transition-colors ${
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
                            className="p-2 cursor-pointer rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <FiChevronRight />
                        </button>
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