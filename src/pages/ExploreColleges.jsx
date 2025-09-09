import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { collection, getDocs, query, orderBy, limit, where, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config'; // Sesuaikan dengan path firebase config Anda
import { FiSearch, FiChevronDown, FiStar, FiChevronLeft, FiChevronRight, FiFilter } from 'react-icons/fi';
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from 'motion/react';
import BannerBg from "../assets/images/contents/bannerexplorecolleges.png";
import Banner from "../components/Banner.jsx";
import { useActivityLogger } from '../hooks/useActivityLogger';

const ExploreColleges = () => {
    const { logSearch, logFilter, logPageView } = useActivityLogger();
    const [displayedUniversities, setDisplayedUniversities] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        country: [],
        region: [], // New filter
        university: [], // New filter
        programs: [],
        ranking: [], // Changed to array for multiple selection
        majors: [],
        categoryMajors: [],
        tuitionFee: [], // Changed to array for multiple selection
        rankingMajors: [],
        requirements: [],
        scholarships: [] // New filter
    });
    const [sortOption, setSortOption] = useState('name-asc'); // New sorting state
    const [loading, setLoading] = useState(true);
    const [filterOptions, setFilterOptions] = useState({
        countries: [],
        regions: [], // New filter options
        universities: [], // New filter options
        programs: [],
        rankings: [],
        majors: [],
        categoryMajors: [],
        tuitionFees: [],
        rankingMajors: [],
        requirements: [],
        scholarships: [] // New filter options
    });
    const [dropdownOpen, setDropdownOpen] = useState({
        country: false,
        region: false, // New dropdown
        university: false, // New dropdown
        programs: false,
        ranking: false,
        majors: false,
        categoryMajors: false,
        tuitionFee: false,
        rankingMajors: false,
        requirements: false,
        scholarships: false, // New dropdown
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
    // Store all universities data for cascade filtering
    const [allUniversities, setAllUniversities] = useState([]);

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

    // Filter handler dengan sistem waterfall cascade dan multiple selection
    const handleFilterChange = useCallback((filterType, value, isMultiple = true) => {
        try {
            console.log("🔧 handleFilterChange called:", { filterType, value, isMultiple });
            console.log("🔍 Current filters before change:", filters);
            console.log("🔍 Filter type array check:", Array.isArray(filters[filterType]));
            
            const filterOrder = getFilterOrder();
            const currentIndex = filterOrder.indexOf(filterType);
            
            setFilters(prev => {
                console.log("🔍 Previous filters:", prev);
                const newFilters = { ...prev };
                
                if (isMultiple && Array.isArray(newFilters[filterType])) {
                    // Handle multiple selection
                    if (value === '') {
                        // Clear all selections
                        newFilters[filterType] = [];
                        console.log(`🧹 Cleared all ${filterType} selections`);
                    } else {
                        // Toggle selection
                        const currentArray = newFilters[filterType];
                        if (currentArray.includes(value)) {
                            // Remove if already selected
                            newFilters[filterType] = currentArray.filter(item => item !== value);
                            console.log(`➖ Removed ${value} from ${filterType}`);
                        } else {
                            // Add if not selected
                            newFilters[filterType] = [...currentArray, value];
                            console.log(`➕ Added ${value} to ${filterType}`);
                        }
                    }
                } else {
                    // Handle single selection (for ranking, tuitionFee)
                    newFilters[filterType] = value;
                    console.log(`🎯 Set ${filterType} to ${value}`);
                }
                
                // Reset subsequent filters if current filter changed significantly
                if ((Array.isArray(newFilters[filterType]) && newFilters[filterType].length === 0) || 
                    (!Array.isArray(newFilters[filterType]) && !newFilters[filterType])) {
                    console.log(`🔄 Resetting subsequent filters after ${filterType}`);
                    for (let i = currentIndex + 1; i < filterOrder.length; i++) {
                        const nextFilterType = filterOrder[i];
                        if (Array.isArray(newFilters[nextFilterType])) {
                            newFilters[nextFilterType] = [];
                        } else {
                            newFilters[nextFilterType] = '';
                        }
                        console.log(`🧹 Reset ${nextFilterType}`);
                    }
                }
                
                console.log("✅ New filters:", newFilters);
                return newFilters;
            });

            // Log filter activity
            if (value) {
                logFilter(filterType, value, 'university');
            }

            // DROPDOWN FIX 1: Keep dropdown open for multiple selections to allow multiple picks
            // Only close dropdown for single selections OR special cases
            const shouldCloseDropdown = () => {
                console.log("🔍 Checking shouldCloseDropdown:", { value, isMultiple, filterType });
                
                // Always close for clearing operations
                if (value === '' || value === 'select-all') {
                    console.log("🔽 Should close: clearing operation");
                    return true;
                }
                
                // Close for "All [Label]" selections to trigger cascade
                if (value.startsWith('All ')) {
                    console.log("🔽 Should close: All selection");
                    return true;
                }
                
                // For single-selection filters (ranking, tuitionFee), close after selection
                if (!isMultiple) {
                    console.log("🔽 Should close: single selection filter");
                    return true;
                }
                
                // For multiple-selection filters, keep open to allow more selections
                console.log("🔼 Should stay open: multiple selection filter");
                return false;
            };

            if (shouldCloseDropdown()) {
                const newDropdownOpen = {
                    ...dropdownOpenRef.current,
                    [filterType]: false
                };
                dropdownOpenRef.current = newDropdownOpen;
                setDropdownOpen(newDropdownOpen);
                console.log(`🔽 Closed dropdown for ${filterType} (reason: ${value === '' ? 'clear' : value.startsWith('All ') ? 'all selection' : 'single selection'})`);
            } else {
                // Keep dropdown open for multiple selections
                console.log(`🔼 Keeping dropdown open for ${filterType} (multiple selection: ${value})`);
            }
        } catch (error) {
            console.error('❌ Error in handleFilterChange:', error);
        }
    }, [logFilter, filters]);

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

    // Sequential cascade filter system - enabled in order
    const getFilterOrder = () => {
        // Return filter order for sequential cascade system:
        // Region → Country → Programs → Ranking → University → Faculty → Majors → Tuition Fee → Scholarships
        return ['region', 'country', 'programs', 'ranking', 'university', 'categoryMajors', 'majors', 'tuitionFee', 'scholarships', 'requirements'];
    };

    const isFilterEnabled = useCallback((filterType) => {
        // Helper function to check if a filter has meaningful selection (including "All")
        const hasSelection = (filterType) => {
            const filterValue = filters[filterType];
            if (Array.isArray(filterValue)) {
                return filterValue.length > 0;
            } else {
                return Boolean(filterValue && filterValue !== '' && filterValue !== 'All Tuition Fee');
            }
        };

        // Helper function to check if "All" is selected for a filter
        const hasAllSelected = (filterType) => {
            const filterValue = filters[filterType];
            if (Array.isArray(filterValue)) {
                return filterValue.some(val => val.startsWith('All ') || val === 'All');
            } else {
                return filterValue && (filterValue.startsWith('All ') || filterValue === 'All');
            }
        };

        // SEQUENTIAL CASCADE SYSTEM: 
        // Region → Country → Programs → Ranking → University → Faculty → Majors → Tuition Fee → Scholarships
        switch (filterType) {
            case 'region':
                // Region always enabled
                return true;
                
            case 'country':
                // Country enabled when Region is selected
                return hasSelection('region') || hasAllSelected('region');
                
            case 'programs':
                // Programs enabled when Country is selected
                return hasSelection('country') || hasAllSelected('country');
                
            case 'ranking':
                // Ranking enabled when Programs is selected
                return hasSelection('programs') || hasAllSelected('programs');
                
            case 'university':
                // University enabled when Ranking is selected
                return hasSelection('ranking') || hasAllSelected('ranking');
                
            case 'categoryMajors':
                // Faculty (Category Majors) enabled when University is selected
                return hasSelection('university') || hasAllSelected('university');
                
            case 'majors':
                // Majors enabled when Faculty (Category Majors) is selected
                return hasSelection('categoryMajors') || hasAllSelected('categoryMajors');
                
            case 'tuitionFee':
                // Tuition Fee enabled when Majors is selected
                return hasSelection('majors') || hasAllSelected('majors');
                
            case 'scholarships':
                // Scholarships enabled when Tuition Fee is selected
                return hasSelection('tuitionFee') || hasAllSelected('tuitionFee');
                
            case 'requirements':
                // Requirements can be enabled along with advanced filters (progressive)
                return hasSelection('categoryMajors') || hasAllSelected('categoryMajors') ||
                       hasSelection('majors') || hasAllSelected('majors');
                
            default:
                return true;
        }
    }, [filters]);

    // PROGRESSIVE FIX 2: Get available options with immediate progressive filtering
    const getAvailableOptions = useMemo(() => {
        // Helper function to progressively filter universities WITHOUT current filter applied
        const getProgressivelyFilteredUniversitiesForOptions = (excludeFilter = null) => {
            if (!allUniversities || allUniversities.length === 0) {
                return [];
            }
            
            return allUniversities.filter(university => {
                // PROGRESSIVE FIX 3: Better data normalization
                const normalizeString = (str) => {
                    return str && typeof str === 'string' ? str.trim() : '';
                };
                
                // Region filter (progressive - if selected, apply immediately)
                if (excludeFilter !== 'region' && filters.region.length > 0) {
                    const universityRegion = normalizeString(university.region);
                    if (!universityRegion || !filters.region.includes(universityRegion)) {
                        return false;
                    }
                }
                
                // Country filter (progressive - only if region allows it)
                if (excludeFilter !== 'country' && filters.country.length > 0) {
                    const universityCountry = normalizeString(university.country);
                    if (!universityCountry || !filters.country.includes(universityCountry)) {
                        return false;
                    }
                }
                
                // Programs filter (progressive - only if previous filters allow it)
                if (excludeFilter !== 'programs' && filters.programs.length > 0) {
                    const universityPrograms = university.programs || [];
                    const hasMatchingProgram = filters.programs.some(program => 
                        universityPrograms.some(uProgram => 
                            normalizeString(uProgram) === normalizeString(program)
                        )
                    );
                    if (!hasMatchingProgram) {
                        return false;
                    }
                }
                
                // Ranking filter (progressive - multiple selection)
                if (excludeFilter !== 'ranking' && filters.ranking && filters.ranking.length > 0) {
                    const ranking = university.ranking;
                    if (!ranking) return false;
                    
                    // Check if university ranking matches any selected ranking ranges
                    const passesRanking = filters.ranking.some(selectedRanking => {
                        switch (selectedRanking) {
                            case '< 10':
                                return ranking < 10;
                            case '11 - 50':
                                return ranking >= 11 && ranking <= 50;
                            case '51 - 100':
                                return ranking >= 51 && ranking <= 100;
                            case '101 - 200':
                                return ranking >= 101 && ranking <= 200;
                            case '201 - 300':
                                return ranking >= 201 && ranking <= 300;
                            case '> 300':
                                return ranking > 300;
                            default:
                                return false;
                        }
                    });
                    
                    if (!passesRanking) return false;
                }
                
                // University filter (progressive)
                if (excludeFilter !== 'university' && filters.university.length > 0) {
                    const universityName = normalizeString(university.name);
                    if (!universityName || !filters.university.some(name => 
                        normalizeString(name) === universityName)) {
                        return false;
                    }
                }
                
                // Category Majors filter (advanced progressive)
                if (excludeFilter !== 'categoryMajors' && filters.categoryMajors.length > 0) {
                    const universityMajors = university.majors || [];
                    const hasMatchingCategoryMajor = filters.categoryMajors.some(categoryMajor => 
                        universityMajors.some(uMajor => {
                            if (typeof uMajor === 'object' && uMajor.majorCategory) {
                                return normalizeString(uMajor.majorCategory) === normalizeString(categoryMajor);
                            }
                            return false;
                        })
                    );
                    if (!hasMatchingCategoryMajor) {
                        return false;
                    }
                }
                
                // Majors filter (advanced progressive)
                if (excludeFilter !== 'majors' && filters.majors.length > 0) {
                    const universityMajors = university.majors || [];
                    const hasMatchingMajor = filters.majors.some(major => 
                        universityMajors.some(uMajor => {
                            let majorName = null;
                            if (typeof uMajor === 'object' && uMajor.majorName) {
                                majorName = uMajor.majorName;
                            } else if (typeof uMajor === 'string') {
                                majorName = uMajor;
                            }
                            return majorName && normalizeString(majorName) === normalizeString(major);
                        })
                    );
                    if (!hasMatchingMajor) {
                        return false;
                    }
                }
                
                // Scholarships filter (advanced progressive)
                // Data from scholarships/scholarshipsid/type structure
                if (excludeFilter !== 'scholarships' && filters.scholarships.length > 0) {
                    const universityScholarships = university.scholarships || [];
                    const hasMatchingScholarship = filters.scholarships.some(scholarship => 
                        universityScholarships.some(uScholarship => {
                            let scholarshipType = null;
                            // Extract scholarship type from scholarships/scholarshipsid/type structure
                            if (typeof uScholarship === 'object') {
                                if (uScholarship.scholarshipsid && uScholarship.scholarshipsid.type) {
                                    scholarshipType = uScholarship.scholarshipsid.type;
                                } else if (uScholarship.type) {
                                    scholarshipType = uScholarship.type;
                                } else if (uScholarship.scholarshipName) {
                                    scholarshipType = uScholarship.scholarshipName;
                                }
                            } else if (typeof uScholarship === 'string') {
                                scholarshipType = uScholarship;
                            }
                            return scholarshipType && normalizeString(scholarshipType) === normalizeString(scholarship);
                        })
                    );
                    if (!hasMatchingScholarship) {
                        return false;
                    }
                }
                
                // Tuition Fee filter (advanced progressive - multiple selection)
                if (excludeFilter !== 'tuitionFee' && filters.tuitionFee && filters.tuitionFee.length > 0) {
                    const tuitionFee = university.tuitionFee;
                    if (!tuitionFee) return false;
                    
                    // Convert tuitionFee to number for range comparison
                    const tuitionFeeNum = parseFloat(tuitionFee.toString().replace(/[^0-9.]/g, ''));
                    if (isNaN(tuitionFeeNum)) return false;
                    
                    // Check if university tuition fee matches any selected ranges
                    const passesTuitionFee = filters.tuitionFee.some(selectedRange => {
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
                                // If not recognized range, fall back to exact match
                                return normalizeString(tuitionFee) === normalizeString(selectedRange);
                        }
                    });
                    
                    if (!passesTuitionFee) return false;
                }
                
                // Requirements filter (advanced progressive)
                if (excludeFilter !== 'requirements' && filters.requirements.length > 0) {
                    const universityRequirements = university.requirements || [];
                    const hasMatchingRequirement = filters.requirements.some(requirement => 
                        universityRequirements.some(uRequirement => 
                            normalizeString(uRequirement) === normalizeString(requirement)
                        )
                    );
                    if (!hasMatchingRequirement) {
                        return false;
                    }
                }
                
                return true;
            });
        };

        const options = {
            // Region options (always show all available regions)
            region: (filterOptions.regions || []).sort((a, b) => String(a).localeCompare(String(b))),
            
            // Country options (show based on selected regions, but EXCLUDE current country filter)
            country: filters.region.length > 0 
                ? [...new Set(getProgressivelyFilteredUniversitiesForOptions('country').map(u => u.country).filter(Boolean))].sort((a, b) => 
                    String(a).localeCompare(String(b)))
                : (filterOptions.countries || []).sort((a, b) => String(a).localeCompare(String(b))),
            
            // Programs options (show based on region+country, but EXCLUDE current programs filter)
            programs: (filters.region.length > 0 || filters.country.length > 0)
                ? [...new Set(getProgressivelyFilteredUniversitiesForOptions('programs').flatMap(u => u.programs || []).filter(Boolean))].sort((a, b) => 
                    String(a).localeCompare(String(b)))
                : (filterOptions.programs || []),
            
            // Ranking remains static (always available)
            ranking: [
                '< 10',
                '11 - 50', 
                '51 - 100',
                '101 - 200',
                '201 - 300',
                '> 300'
            ],
            
            // University options (show based on currently filtered universities, but EXCLUDE current university filter)
            university: getProgressivelyFilteredUniversitiesForOptions('university').map(u => u.name).filter(Boolean).sort((a, b) => 
                String(a).localeCompare(String(b))),
            
            // Advanced filters - only show options from currently filtered universities (EXCLUDE respective current filters)
            // Category Majors options (based on progressively filtered universities, EXCLUDE current categoryMajors filter)
            categoryMajors: (filters.region.length > 0 || filters.country.length > 0 || filters.programs.length > 0 || filters.university.length > 0)
                ? [...new Set(getProgressivelyFilteredUniversitiesForOptions('categoryMajors').flatMap(u => {
                    if (u.majors && Array.isArray(u.majors)) {
                        return u.majors.map(major => {
                            if (typeof major === 'object' && major.majorCategory) {
                                return major.majorCategory;
                            }
                            return null;
                        }).filter(Boolean);
                    }
                    return [];
                }))].sort((a, b) => String(a).localeCompare(String(b)))
                : (filterOptions.categoryMajors || []).sort((a, b) => String(a).localeCompare(String(b))),
            
            // Majors options (based on progressively filtered universities, EXCLUDE current majors filter, INCLUDE categoryMajors filter)
            majors: (filters.region.length > 0 || filters.country.length > 0 || filters.programs.length > 0 || filters.university.length > 0 || filters.categoryMajors.length > 0)
                ? [...new Set(getProgressivelyFilteredUniversitiesForOptions('majors').flatMap(u => {
                    if (u.majors && Array.isArray(u.majors)) {
                        return u.majors.map(major => {
                            // Extract major info
                            let majorName = null;
                            let majorCategory = null;
                            
                            if (typeof major === 'object') {
                                majorName = major.majorName;
                                majorCategory = major.majorCategory;
                            } else if (typeof major === 'string') {
                                majorName = major;
                            }
                            
                            // If categoryMajors filter is active, only include majors from selected categories
                            if (filters.categoryMajors.length > 0) {
                                if (majorCategory && filters.categoryMajors.includes(majorCategory)) {
                                    return majorName;
                                }
                                // If no majorCategory but we have categoryMajors filter, exclude this major
                                return null;
                            }
                            
                            // If no categoryMajors filter, include all majors
                            return majorName;
                        }).filter(Boolean);
                    }
                    return [];
                }))].sort((a, b) => String(a).localeCompare(String(b)))
                : (filterOptions.majors || []).sort((a, b) => String(a).localeCompare(String(b))),
            
            // Tuition Fee remains static (always available) - updated ranges
            tuitionFee: [
                'All Tuition Fee',
                '< 5000',
                '5001 - 10000',
                '10001 - 25000', 
                '25001 - 50000',
                '> 50000'
            ],
            
            // Requirements remain static (always available)
            requirements: filterOptions.requirements || [],
            
            // Scholarships options (based on progressively filtered universities, EXCLUDE current scholarships filter)
            // Data from scholarships collection when no progressive filters, or from university data when progressive filters applied
            scholarships: (() => {
                const hasProgressiveFilters = filters.region.length > 0 || filters.country.length > 0 || filters.programs.length > 0 || filters.university.length > 0;
                console.log('🎓 Scholarships - hasProgressiveFilters:', hasProgressiveFilters);
                console.log('🎓 Scholarships - filterOptions.scholarships:', filterOptions.scholarships);
                
                if (hasProgressiveFilters) {
                    const progressiveScholarships = [...new Set(getProgressivelyFilteredUniversitiesForOptions('scholarships').flatMap(u => {
                        if (u.scholarships && Array.isArray(u.scholarships)) {
                            return u.scholarships.map(scholarship => {
                                // Extract scholarship type from scholarships/scholarshipsid/type structure
                                if (typeof scholarship === 'object') {
                                    if (scholarship.scholarshipsid && scholarship.scholarshipsid.type) {
                                        return scholarship.scholarshipsid.type;
                                    } else if (scholarship.type) {
                                        return scholarship.type;
                                    } else if (scholarship.scholarshipName) {
                                        return scholarship.scholarshipName;
                                    }
                                } else if (typeof scholarship === 'string') {
                                    return scholarship;
                                }
                                return null;
                            }).filter(Boolean);
                        }
                        return [];
                    }))].sort((a, b) => String(a).localeCompare(String(b)));
                    console.log('🎓 Scholarships - progressive options:', progressiveScholarships);
                    return progressiveScholarships;
                } else {
                    const staticScholarships = (filterOptions.scholarships || []).sort((a, b) => String(a).localeCompare(String(b)));
                    console.log('🎓 Scholarships - static options:', staticScholarships);
                    return staticScholarships;
                }
            })()
        };
        
        return options;
    }, [filterOptions, filters, allUniversities]);

    // Dropdown toggle handler
    const handleDropdownToggle = useCallback((type) => {
        try {
            console.log("🔽 handleDropdownToggle called:", type);
            console.log("🔍 Current dropdown state:", dropdownOpenRef.current);
            
            const newDropdownOpen = {
                ...dropdownOpenRef.current,
                [type]: !dropdownOpenRef.current[type]
            };
            
            console.log("🔄 New dropdown state:", newDropdownOpen);
            
            dropdownOpenRef.current = newDropdownOpen;
            setDropdownOpen(newDropdownOpen);
            
            console.log(`✅ Dropdown ${type} ${newDropdownOpen[type] ? 'opened' : 'closed'}`);
        } catch (error) {
            console.error('❌ Error in handleDropdownToggle:', error);
        }
    }, []);

    // Log page view when component mounts
    useEffect(() => {
        logPageView('explore-colleges', 'university');
    }, [logPageView]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            console.log("🖱️ Click detected, target:", event.target);
            const currentDropdownOpen = dropdownOpenRef.current;
            const openDropdowns = Object.keys(currentDropdownOpen).filter(key => currentDropdownOpen[key]);
            console.log("🔍 Open dropdowns:", openDropdowns);

            if (openDropdowns.length > 0) {
                const isOutside = openDropdowns.every(type => {
                    const ref = dropdownRefs.current[type];
                    const isInside = ref && ref.contains(event.target);
                    console.log(`🔍 Dropdown ${type}: ref exists=${!!ref}, contains target=${isInside}`);
                    return !isInside;
                });

                console.log("🔍 Click is outside all dropdowns:", isOutside);

                if (isOutside) {
                    console.log("🔽 Closing all dropdowns due to outside click");
                    const newDropdownOpen = {
                        country: false,
                        programs: false,
                        ranking: false,
                        majors: false,
                        categoryMajors: false,
                        tuitionFee: false,
                        rankingMajors: false,
                        requirements: false,
                        region: false,
                        university: false,
                        scholarships: false
                    };

                    dropdownOpenRef.current = newDropdownOpen;
                    setDropdownOpen(newDropdownOpen);
                } else {
                    console.log("🔼 Click is inside dropdown, keeping open");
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

                    // Fetch scholarships from scholarships collection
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
                        console.log('🎓 Loaded scholarships from collection:', scholarshipsFromCollection); // Debug log
                        console.log('🎓 Scholarships collection size:', scholarshipsSnapshot.size); // Debug log
                    } catch (error) {
                        console.error('Error loading scholarships from collection:', error);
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

                    // Always extract majors, rankings, tuition fees, ranking majors, category majors, requirements, regions, universities, and scholarships from university data
                    const majorsSet = new Set();
                    const rankingsSet = new Set();
                    const tuitionFeesSet = new Set();
                    const rankingMajorsSet = new Set();
                    const categoryMajorsSet = new Set();
                    const requirementsSet = new Set();
                    const regionsSet = new Set();
                    const universitiesSet = new Set();
                    // scholarshipsSet tidak diperlukan lagi karena diambil dari collection terpisah
                    
                    querySnapshot.docs.forEach(doc => {
                        const data = doc.data();
                        
                        // Extract region data
                        if (data.region && typeof data.region === 'string' && data.region.trim()) {
                            regionsSet.add(data.region.trim());
                        }
                        
                        // Extract university name (menggunakan field 'name', bukan 'universityName')
                        if (data.name && typeof data.name === 'string' && data.name.trim()) {
                            universitiesSet.add(data.name.trim());
                        }
                        
                        // Scholarships sekarang diambil dari collection terpisah, tidak dari data universitas
                        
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
                    const regions = Array.from(regionsSet).sort();
                    const universities = Array.from(universitiesSet).sort();
                    // scholarships diambil dari scholarshipsFromCollection, bukan dari scholarshipsSet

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
                        requirements: finalRequirements,
                        regions: regions,
                        universities: universities,
                        scholarships: scholarshipsFromCollection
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
                    const allUniversitiesData = querySnapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data(),
                        _doc: doc
                    }));
                    
                    setAllFilteredData(allUniversitiesData);
                    setAllUniversities(allUniversitiesData);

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
                        requirements: [],
                        regions: [],
                        universities: [],
                        scholarships: []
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
        console.log("📅 useEffect triggered. Filters:", filters, "SearchTerm:", searchTerm);
        let isActive = true;
        
        const applyFilters = async () => {
            console.log("⚡ applyFilters called. Loading:", loading, "isLoadingRef:", isLoadingRef.current);
            
            // FIX 1: Add data readiness check
            if (!allUniversities || allUniversities.length === 0) {
                console.log("🚫 Skipping filter - allUniversities not ready:", allUniversities?.length || 0);
                return;
            }
            
            // Prevent multiple simultaneous calls
            if (loading || isLoadingRef.current) {
                console.log("🚫 Skipping filter application - already loading");
                return;
            }
            
            try {
                isLoadingRef.current = true;
                console.log("🔄 Starting filter application...");
                
                // Reset pagination
                setCurrentPage(1);
                
                // FIX 4: Use existing allUniversities data instead of reloading from Firestore
                let universitiesData = [...allUniversities];
                
                console.log("📊 Using cached universities data:", universitiesData.length);
                console.log("Sample regions:", universitiesData.slice(0, 3).map(u => ({name: u.name, region: u.region})));
                
                // Apply client-side filtering
                const hasActiveFilters = searchTerm.trim() || 
                    (filters.region && filters.region.length > 0) ||
                    (filters.country && filters.country.length > 0) ||
                    (filters.programs && filters.programs.length > 0) ||
                    (filters.ranking && filters.ranking.length > 0) ||
                    (filters.university && filters.university.length > 0) ||
                    (filters.categoryMajors && filters.categoryMajors.length > 0) ||
                    (filters.majors && filters.majors.length > 0) ||
                    (filters.tuitionFee && filters.tuitionFee.length > 0) ||
                    (filters.rankingMajors && filters.rankingMajors.length > 0) ||
                    (filters.requirements && filters.requirements.length > 0) ||
                    (filters.scholarships && filters.scholarships.length > 0);
                
                console.log("🔍 hasActiveFilters:", hasActiveFilters);
                
                // PROGRESSIVE FIX 4: Apply progressive filtering with improved debugging
                universitiesData = universitiesData.filter(university => {
                    // PROGRESSIVE FIX 5: Better data normalization helper
                    const normalizeString = (str) => {
                        return str && typeof str === 'string' ? str.trim() : '';
                    };
                    
                    // Search filter (always first if present)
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
                        if (!matchesSearch) {
                            console.log(`❌ ${university.name} filtered out (search: '${search}')`);
                            return false;
                        }
                    }
                    
                    // PROGRESSIVE Region filter - IMMEDIATELY applied if selected
                    if (filters.region && filters.region.length > 0) {
                        const universityRegion = normalizeString(university.region);
                        if (!universityRegion) {
                            console.log(`❌ ${university.name} filtered out (no region data)`);
                            return false;
                        }
                        if (!filters.region.includes(universityRegion)) {
                            console.log(`❌ ${university.name} filtered out (region: '${universityRegion}' not in [${filters.region.join(', ')}])`);
                            return false;
                        }
                        console.log(`✅ ${university.name} passed region filter (${universityRegion})`);
                    }
                    
                    // PROGRESSIVE Country filter - IMMEDIATELY applied if selected
                    if (filters.country && filters.country.length > 0) {
                        const universityCountry = normalizeString(university.country);
                        if (!universityCountry) {
                            console.log(`❌ ${university.name} filtered out (no country data)`);
                            return false;
                        }
                        if (!filters.country.includes(universityCountry)) {
                            console.log(`❌ ${university.name} filtered out (country: '${universityCountry}' not in [${filters.country.join(', ')}])`);
                            return false;
                        }
                        console.log(`✅ ${university.name} passed country filter (${universityCountry})`);
                    }
                    
                    // PROGRESSIVE Programs filter - IMMEDIATELY applied if selected
                    if (filters.programs && filters.programs.length > 0) {
                        const universityPrograms = university.programs || [];
                        const hasMatchingProgram = filters.programs.some(program => 
                            universityPrograms.some(uProgram => 
                                normalizeString(uProgram) === normalizeString(program)
                            )
                        );
                        if (!hasMatchingProgram) {
                            console.log(`❌ ${university.name} filtered out (no matching programs)`);
                            return false;
                        }
                        console.log(`✅ ${university.name} passed programs filter`);
                    }
                    
                    // PROGRESSIVE Ranking filter - IMMEDIATELY applied if selected (multiple selection)
                    if (filters.ranking && filters.ranking.length > 0) {
                        const ranking = university.ranking;
                        if (!ranking) {
                            console.log(`❌ ${university.name} filtered out (no ranking data)`);
                            return false;
                        }
                        
                        // Check if university ranking matches any selected ranking ranges
                        const passesRanking = filters.ranking.some(selectedRanking => {
                            switch (selectedRanking) {
                                case '< 10':
                                    return ranking < 10;
                                case '11 - 50':
                                    return ranking >= 11 && ranking <= 50;
                                case '51 - 100':
                                    return ranking >= 51 && ranking <= 100;
                                case '101 - 200':
                                    return ranking >= 101 && ranking <= 200;
                                case '201 - 300':
                                    return ranking >= 201 && ranking <= 300;
                                case '> 300':
                                    return ranking > 300;
                                default:
                                    return false;
                            }
                        });
                        
                        if (!passesRanking) {
                            console.log(`❌ ${university.name} filtered out (ranking: ${ranking} not in ranges ${filters.ranking.join(', ')})`);
                            return false;
                        }
                        console.log(`✅ ${university.name} passed ranking filter (${ranking})`);
                    }
                    
                    // PROGRESSIVE University filter - IMMEDIATELY applied if selected
                    if (filters.university && filters.university.length > 0) {
                        const universityName = normalizeString(university.name);
                        if (!universityName || !filters.university.some(name => 
                            normalizeString(name) === universityName)) {
                            console.log(`❌ ${university.name} filtered out (university name not selected)`);
                            return false;
                        }
                        console.log(`✅ ${university.name} passed university filter`);
                    }
                    
                    // PROGRESSIVE Advanced filters - applied if selected
                    
                    // Majors filter - IMMEDIATELY applied if selected (multiple selection)
                    if (filters.majors && filters.majors.length > 0) {
                        let hasMajor = false;
                        if (university.majors) {
                            if (university.majors.length > 0 && typeof university.majors[0] === 'object' && university.majors[0].majorName) {
                                hasMajor = university.majors.some(major => filters.majors.includes(major.majorName));
                            } else {
                                hasMajor = university.majors.some(major => filters.majors.includes(major));
                            }
                        }
                        if (!hasMajor) {
                            console.log(`❌ ${university.name} filtered out (no matching majors)`);
                            return false;
                        }
                        console.log(`✅ ${university.name} passed majors filter`);
                    }
                    
                    // Category majors filter - IMMEDIATELY applied if selected (multiple selection)
                    if (filters.categoryMajors && filters.categoryMajors.length > 0) {
                        let hasCategoryMajor = false;
                        if (university.majors && Array.isArray(university.majors)) {
                            // Progressive: if majors also selected, check intersection
                            if (filters.majors && filters.majors.length > 0) {
                                hasCategoryMajor = university.majors.some(major => {
                                    if (typeof major === 'object' && major.majorName && major.majorCategory) {
                                        return filters.majors.includes(major.majorName) && 
                                               filters.categoryMajors.includes(major.majorCategory);
                                    }
                                    return false;
                                });
                            } else {
                                // Check any major with the category
                                hasCategoryMajor = university.majors.some(major => {
                                    if (typeof major === 'object' && major.majorCategory) {
                                        return filters.categoryMajors.includes(major.majorCategory);
                                    }
                                    return false;
                                });
                            }
                        }
                        if (!hasCategoryMajor) {
                            console.log(`❌ ${university.name} filtered out (no matching category majors)`);
                            return false;
                        }
                        console.log(`✅ ${university.name} passed category majors filter`);
                    }
                    
                    // Tuition fee filter - IMMEDIATELY applied if selected (multiple selection)
                    if (filters.tuitionFee && filters.tuitionFee.length > 0) {
                        const tuitionFee = university.tuitionFee;
                        if (!tuitionFee) {
                            console.log(`❌ ${university.name} filtered out (no tuition fee data)`);
                            return false;
                        }
                        
                        // Convert tuitionFee to number for range comparison
                        const tuitionFeeNum = parseFloat(tuitionFee.toString().replace(/[^0-9.]/g, ''));
                        if (isNaN(tuitionFeeNum)) {
                            console.log(`❌ ${university.name} filtered out (invalid tuition fee: ${tuitionFee})`);
                            return false;
                        }
                        
                        // Check if university tuition fee matches any selected ranges
                        const passesFilter = filters.tuitionFee.some(selectedRange => {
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
                                    // If not recognized range, fall back to exact match
                                    return Number(university.tuitionFee) === Number(selectedRange);
                            }
                        });
                        
                        if (!passesFilter) {
                            console.log(`❌ ${university.name} filtered out (tuition fee: ${tuitionFee} not in ranges ${filters.tuitionFee.join(', ')})`);
                            return false;
                        }
                    }
                    
                    // Requirements filter - IMMEDIATELY applied if selected
                    if (filters.requirements && filters.requirements.length > 0) {
                        let hasRequirement = false;
                        if (university.majors && Array.isArray(university.majors)) {
                            // Progressive: if majors also selected, check intersection
                            if (filters.majors && filters.majors.length > 0) {
                                hasRequirement = university.majors.some(major => {
                                    if (typeof major === 'object' && major.majorName && major.majorRequirements &&
                                        filters.majors.includes(major.majorName) && Array.isArray(major.majorRequirements)) {
                                        return major.majorRequirements.some(req => {
                                            // Handle new format: {type, subItem, value}
                                            if (typeof req === 'object' && req.type && req.value) {
                                                let requirementText = req.type;
                                                if (req.subItem) requirementText += ` ${req.subItem}`;
                                                requirementText += ` ${req.value}`;
                                                return filters.requirements.includes(requirementText);
                                            }
                                            // Handle old format: string
                                            return filters.requirements.includes(req);
                                        });
                                    }
                                    return false;
                                });
                            } else {
                                // Check any major with the requirement
                                hasRequirement = university.majors.some(major => {
                                    if (typeof major === 'object' && major.majorRequirements && Array.isArray(major.majorRequirements)) {
                                        return major.majorRequirements.some(req => {
                                            // Handle new format: {type, subItem, value}
                                            if (typeof req === 'object' && req.type && req.value) {
                                                let requirementText = req.type;
                                                if (req.subItem) requirementText += ` ${req.subItem}`;
                                                requirementText += ` ${req.value}`;
                                                return filters.requirements.includes(requirementText);
                                            }
                                            // Handle old format: string
                                            return filters.requirements.includes(req);
                                        });
                                    }
                                    return false;
                                });
                            }
                        }
                        if (!hasRequirement) {
                            console.log(`❌ ${university.name} filtered out (no matching requirements)`);
                            return false;
                        }
                        console.log(`✅ ${university.name} passed requirements filter`);
                    }
                    
                    // Scholarships filter - IMMEDIATELY applied if selected (multiple selection)
                    // Data from scholarships/scholarshipsid/type structure
                    if (filters.scholarships && filters.scholarships.length > 0) {
                        let hasScholarship = false;
                        if (university.scholarships && Array.isArray(university.scholarships)) {
                            hasScholarship = university.scholarships.some(scholarship => {
                                // Extract scholarship type from scholarships/scholarshipsid/type structure
                                if (typeof scholarship === 'object') {
                                    if (scholarship.scholarshipsid && scholarship.scholarshipsid.type) {
                                        return filters.scholarships.includes(scholarship.scholarshipsid.type);
                                    } else if (scholarship.type) {
                                        return filters.scholarships.includes(scholarship.type);
                                    } else if (scholarship.scholarshipName) {
                                        return filters.scholarships.includes(scholarship.scholarshipName);
                                    }
                                }
                                // If scholarship is string directly (ID or name)
                                return filters.scholarships.includes(scholarship);
                            });
                        }
                        if (!hasScholarship) {
                            console.log(`❌ ${university.name} filtered out (no matching scholarships)`);
                            return false;
                        }
                        console.log(`✅ ${university.name} passed scholarships filter`);
                    }
                    
                    console.log(`🎉 ${university.name} PASSED ALL FILTERS!`);
                    return true;
                });
                
                console.log("🎯 Filtering completed. Filtered universities:", universitiesData.length);
                console.log("Filtered university names:", universitiesData.map(u => u.name).slice(0, 5));
                
                // Apply sorting
                universitiesData = applySorting(universitiesData, sortOption);
                
                // Store all filtered data for pagination
                setAllFilteredData(universitiesData);
                
                // Update totals
                setTotalUniversities(universitiesData.length);
                setTotalPages(Math.ceil(universitiesData.length / universitiesPerPage));
                
                // Get first page
                const firstPageData = universitiesData.slice(0, universitiesPerPage);
                console.log("📄 First page data for display:", firstPageData.length);
                console.log("📋 Universities to display:", firstPageData.map(u => u.name));
                
                if (isActive) {
                    console.log("✅ isActive = true, setting displayed universities");
                    setDisplayedUniversities(firstPageData);
                    setCurrentPage(1);
                    console.log("✨ setDisplayedUniversities called with", firstPageData.length, "universities");
                } else {
                    console.log("❌ isActive = false, NOT setting displayed universities");
                }
                
            } catch (error) {
                console.error('Error applying filters:', error);
            } finally {
                isLoadingRef.current = false;
            }
        };
        
        // FIX 4: Add timeout to prevent race conditions between state updates
        const timeoutId = setTimeout(() => {
            if (isActive) {
                applyFilters();
            }
        }, 100); // Small delay to ensure state updates are complete
        
        return () => {
            isActive = false;
            clearTimeout(timeoutId);
            console.log("🧹 useEffect cleanup");
        };
    }, [searchTerm, filters, loading, universitiesPerPage, sortOption, allUniversities]); // FIX 3: Include allUniversities in dependencies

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
        if (filters.region && filters.region.length > 0 && filters.region.includes(university.region)) {
            matches.push(`Region: ${university.region}`);
        }
        
        if (filters.country && filters.country.length > 0 && filters.country.includes(university.country)) {
            matches.push(`Country: ${university.country}`);
        }
        
        if (filters.university && filters.university.length > 0 && filters.university.includes(university.name)) {
            matches.push(`University: ${university.name}`);
        }
        
        if (filters.programs && filters.programs.length > 0 && university.majors && Array.isArray(university.majors)) {
            const matchingPrograms = [];
            university.majors.forEach(major => {
                if (typeof major === 'object' && major.majorPrograms && Array.isArray(major.majorPrograms)) {
                    major.majorPrograms.forEach(program => {
                        if (filters.programs.includes(program) && !matchingPrograms.includes(program)) {
                            matchingPrograms.push(program);
                        }
                    });
                }
            });
            if (matchingPrograms.length > 0) {
                matches.push(`Programs: ${matchingPrograms.join(', ')}`);
            }
        }
        
        if (filters.majors && filters.majors.length > 0 && university.majors) {
            const matchingMajors = [];
            if (university.majors.length > 0 && typeof university.majors[0] === 'object' && university.majors[0].majorName) {
                university.majors.forEach(major => {
                    if (filters.majors.includes(major.majorName) && !matchingMajors.includes(major.majorName)) {
                        matchingMajors.push(major.majorName);
                    }
                });
            } else {
                university.majors.forEach(major => {
                    if (filters.majors.includes(major) && !matchingMajors.includes(major)) {
                        matchingMajors.push(major);
                    }
                });
            }
            if (matchingMajors.length > 0) {
                matches.push(`Majors: ${matchingMajors.join(', ')}`);
            }
        }
        
        if (filters.categoryMajors && filters.categoryMajors.length > 0 && university.majors && Array.isArray(university.majors)) {
            const matchingCategories = [];
            university.majors.forEach(major => {
                if (typeof major === 'object' && major.majorCategory) {
                    const shouldCheck = filters.majors && filters.majors.length > 0 
                        ? filters.majors.includes(major.majorName)
                        : true;
                    
                    if (shouldCheck && filters.categoryMajors.includes(major.majorCategory) && !matchingCategories.includes(major.majorCategory)) {
                        matchingCategories.push(major.majorCategory);
                    }
                }
            });
            if (matchingCategories.length > 0) {
                matches.push(`Categories: ${matchingCategories.join(', ')}`);
            }
        }
        
        if (filters.scholarships && filters.scholarships.length > 0 && university.scholarships && Array.isArray(university.scholarships)) {
            const matchingScholarships = [];
            university.scholarships.forEach(scholarship => {
                const scholarshipName = typeof scholarship === 'object' && scholarship.scholarshipName 
                    ? scholarship.scholarshipName 
                    : scholarship;
                    
                if (filters.scholarships.includes(scholarshipName) && !matchingScholarships.includes(scholarshipName)) {
                    matchingScholarships.push(scholarshipName);
                }
            });
            if (matchingScholarships.length > 0) {
                matches.push(`Scholarships: ${matchingScholarships.join(', ')}`);
            }
        }
        
        if (filters.ranking && filters.ranking.length > 0) {
            const universityRanking = Number(university.ranking);
            
            // Check if university ranking matches any selected ranking ranges
            const matchingRanges = filters.ranking.filter(selectedRanking => {                
                switch (selectedRanking) {
                    case '< 10':
                        return universityRanking > 0 && universityRanking < 10;
                    case '11 - 50':
                        return universityRanking >= 11 && universityRanking <= 50;
                    case '51 - 100':
                        return universityRanking >= 51 && universityRanking <= 100;
                    case '101 - 200':
                        return universityRanking >= 101 && universityRanking <= 200;
                    case '201 - 300':
                        return universityRanking >= 201 && universityRanking <= 300;
                    case '> 300':
                        return universityRanking > 300;
                    default:
                        return false;
                }
            });
            
            if (matchingRanges.length > 0) {
                matches.push(`University Ranking: ${matchingRanges.join(', ')}`);
            }
        }
        
        if (filters.tuitionFee && filters.tuitionFee.length > 0) {
            const universityTuitionFee = university.tuitionFee;
            if (universityTuitionFee) {
                const tuitionFeeNum = parseFloat(universityTuitionFee.toString().replace(/[^0-9.]/g, ''));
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
                        matches.push(`Tuition Fee: ${matchingRanges.join(', ')}`);
                    }
                }
            }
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
        const currentFilter = filters[type] || (Array.isArray(filters[type]) ? [] : '');
        const enabled = isFilterEnabled(type);
        
        // Check if this filter supports multiple selection
        const isMultipleSelect = Array.isArray(currentFilter);
        
        // Display text for multiple selection
        const getDisplayText = () => {
            if (!isMultipleSelect) {
                // Single selection display
                if (!currentFilter) {
                    return placeholder;
                } else if (currentFilter.startsWith('All ')) {
                    return `⭐ ${currentFilter}`;
                } else {
                    return currentFilter;
                }
            }
            
            // Multiple selection display
            if (currentFilter.length === 0) {
                return placeholder;
            } else if (currentFilter.length === 1) {
                const singleValue = currentFilter[0];
                if (singleValue.startsWith('All ')) {
                    return `⭐ ${singleValue}`;
                } else {
                    return singleValue;
                }
            } else if (currentFilter.some(val => val.startsWith('All '))) {
                const allSelection = currentFilter.find(val => val.startsWith('All '));
                return `⭐ ${allSelection} + ${currentFilter.length - 1} more`;
            } else if (currentFilter.length === availableOptions.length) {
                return `All ${label} Selected`;
            } else {
                return `${currentFilter.length} ${label} selected`;
            }
        };
        
        // Handle Select All functionality
        const handleSelectAll = () => {
            if (currentFilter.length === availableOptions.length) {
                // Deselect all
                handleFilterChange(type, '', isMultipleSelect);
            } else {
                // Select all - set all values at once
                const allValues = availableOptions.map(option => {
                    if (typeof option === 'string' || typeof option === 'number') {
                        return option.toString();
                    } else if (typeof option === 'object' && option !== null) {
                        return option?.name || option?.value || 'Unknown';
                    } else {
                        return 'Unknown';
                    }
                });
                
                // Set all values at once using setFilters directly
                setFilters(prev => ({
                    ...prev,
                    [type]: allValues
                }));
                
                console.log(`✅ Selected all ${type} options:`, allValues);
            }
        };
        
        return (
            <div className="inline-block" ref={el => dropdownRefs.current[type] = el}>
                <div className="relative">
                    <button
                        onClick={() => enabled && handleDropdownToggle(type)}
                        disabled={!enabled}
                        className={`px-4 py-3 border border-gray2nd rounded-full flex justify-between items-center gap-2 focus:outline-none focus:ring-2 focus:ring-secondary whitespace-nowrap min-w-fit transition-all duration-200 ${
                            enabled 
                                ? 'bg-white hover:border-secondary cursor-pointer' 
                                : 'bg-gray-100 border-gray-300 cursor-not-allowed opacity-60'
                        }`}
                    >
                        <span className={`${
                            enabled 
                                ? (currentFilter && (isMultipleSelect ? currentFilter.length > 0 : currentFilter) ? 'text-gray-900' : 'text-gray-500')
                                : 'text-gray-400'
                        }`}>
                            {getDisplayText()}
                        </span>
                        <FiChevronDown className={`transform transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                        } ${enabled ? 'text-gray-500' : 'text-gray-400'}`} />
                    </button>

                    <AnimatePresence>
                        {isOpen && enabled && (
                            <motion.div
                                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                transition={{ duration: 0.15, ease: "easeOut" }}
                                className="absolute z-50 mt-2 bg-white border border-gray-300 rounded-lg shadow-xl max-h-60 overflow-hidden min-w-full w-max"
                                onClick={(e) => {
                                    console.log('🔲 Filter dropdown container clicked for', type);
                                    e.stopPropagation();
                                }}
                            >
                                <div className="max-h-60 overflow-y-auto">
                                    {/* Multiple selection info header */}
                                    {isMultipleSelect && (
                                        <div className="px-4 py-2 bg-gray-50 border-b border-gray-200 text-xs text-gray-600">
                                            📌 Multiple selection - Choose multiple {label.toLowerCase()}
                                        </div>
                                    )}
                                    
                                    {/* Clear All / Select All for multiple selection */}
                                    {isMultipleSelect && (
                                        <>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleFilterChange(type, '', isMultipleSelect);
                                                }}
                                                className="block w-full px-4 py-2 text-left hover:bg-gray-100 text-sm transition-colors duration-150 whitespace-nowrap border-b border-gray-200"
                                            >
                                                ✕ Clear All
                                            </button>
                                            {/* <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleFilterChange(type, `All ${label}`, isMultipleSelect);
                                                }}
                                                className="block w-full px-4 py-2 text-left hover:bg-blue-100 text-sm transition-colors duration-150 whitespace-nowrap border-b border-gray-200 font-medium text-blue-700"
                                            >
                                                ⭐ All {label} (Enable Next Filter)
                                            </button> */}
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleSelectAll();
                                                }}
                                                className="block w-full px-4 py-2 text-left hover:bg-gray-100 text-sm transition-colors duration-150 whitespace-nowrap border-b border-gray-200 font-medium"
                                            >
                                                {(currentFilter.length > 0 && currentFilter.length === availableOptions.length) ? '☑ Deselect All' : '☐ Select All'}
                                            </button>
                                        </>
                                    )}
                                    
                                    {/* Single selection clear option */}
                                    {!isMultipleSelect && (
                                        <>
                                            <button
                                                onClick={() => handleFilterChange(type, '', isMultipleSelect)}
                                                className="block w-full px-4 py-2 text-left hover:bg-gray-100 text-sm transition-colors duration-150 whitespace-nowrap border-b border-gray-200"
                                            >
                                                ✕ Clear Selection
                                            </button>
                                            {/* <button
                                                onClick={() => handleFilterChange(type, `All ${label}`, isMultipleSelect)}
                                                className="block w-full px-4 py-2 text-left hover:bg-blue-100 text-sm transition-colors duration-150 whitespace-nowrap border-b border-gray-200 font-medium text-blue-700"
                                            >
                                                ⭐ All {label} (Enable Next Filter)
                                            </button> */}
                                        </>
                                    )}
                                    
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
                                            
                                            const isSelected = isMultipleSelect 
                                                ? currentFilter.includes(optionValue)
                                                : currentFilter === optionValue;
                                            
                                            return (
                                                <button
                                                    key={`${type}-${index}-${optionValue}`}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        console.log(`🖱️ Option clicked: ${optionValue}, isMultiple: ${isMultipleSelect}`);
                                                        handleFilterChange(type, optionValue, isMultipleSelect);
                                                    }}
                                                    className={`w-full px-4 py-2 text-left hover:bg-gray-100 text-sm transition-colors duration-150 whitespace-nowrap flex items-center gap-2 ${
                                                        isSelected ? 'bg-blue-50 text-blue-700' : ''
                                                    }`}
                                                >
                                                    {isMultipleSelect && (
                                                        <span className="text-blue-600">
                                                            {isSelected ? '☑' : '☐'}
                                                        </span>
                                                    )}
                                                    <span>{optionDisplay}</span>
                                                </button>
                                            );
                                        })
                                    ) : (
                                        <div className="px-4 py-2 text-sm text-gray-500 italic whitespace-nowrap">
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
                            onClick={(e) => {
                                console.log('🔲 Sort dropdown container clicked');
                                e.stopPropagation();
                            }}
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
                onClick={() => window.open(`/university/${university.id}`, '_blank')}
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
                console.log("🚫 No universities condition triggered:");
                console.log("- displayedUniversities.length:", displayedUniversities.length);
                console.log("- totalUniversities:", totalUniversities);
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

            console.log("🎯 Rendering universities. displayedUniversities:", displayedUniversities.length, "totalUniversities:", totalUniversities);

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
                                        <div className="w-full flex flex-col justify-between items-end gap-8">
                                            <div className="xl:w-full flex flex-row justify-between items-end gap-2">
                                                <h3 className="text-2xl sm:text-5xl text-black font-bold">Explore the Best Universities</h3>

                                                <h4 className="text-lg text-black font-normal 2xl:max-w-2xl">
                                                    Find your dream university from thousands of the best and most prestigious
                                                    institutions across the globe, tailored to your goals and interests.
                                                </h4>
                                            </div>

                                            {/* Search Bar */}
                                            <div className="w-full relative">
                                                <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-black w-5 h-5" />
                                                <input
                                                    type="text"
                                                    placeholder="Search for universities, countries, or study programs..."
                                                    value={searchTerm}
                                                    onChange={handleSearchChange}
                                                    className="w-full pl-12 pr-4 py-2 border border-gray-300 rounded-full text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                                />
                                            </div>

                                            <div className="w-full flex flex-col justify-center items-center gap-4">
                                                {/* Filters */}
                                                <div className="flex flex-wrap justify-center items-center gap-2 w-full">
                                                    <DropdownFilter
                                                        type="region"
                                                        label="Region"
                                                        placeholder="Region"
                                                    />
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
                                                        type="ranking"
                                                        label="Ranking University"
                                                        placeholder="Ranking University"
                                                    />
                                                    <DropdownFilter
                                                        type="university"
                                                        label="University"
                                                        placeholder="University"
                                                    />
                                                    <DropdownFilter
                                                        type="categoryMajors"
                                                        label="Faculty"
                                                        placeholder="Faculty"
                                                    />
                                                    <DropdownFilter
                                                        type="majors"
                                                        label="Jurusan"
                                                        placeholder="Majors"
                                                    />
                                                    <DropdownFilter
                                                        type="tuitionFee"
                                                        label="Tuition Fee"
                                                        placeholder="Tuition Fee"
                                                    />
                                                    <DropdownFilter
                                                        type="scholarships"
                                                        label="Scholarships"
                                                        placeholder="Scholarships"
                                                    />
                                                    
                                                    {/* Clear Filter Button - Only show when filters are active */}
                                                    {(searchTerm.trim() || 
                                                        (filters.region && filters.region.length > 0) ||
                                                        (filters.country && filters.country.length > 0) ||
                                                        (filters.programs && filters.programs.length > 0) ||
                                                        (filters.ranking && filters.ranking.length > 0) ||
                                                        (filters.university && filters.university.length > 0) ||
                                                        (filters.categoryMajors && filters.categoryMajors.length > 0) ||
                                                        (filters.majors && filters.majors.length > 0) ||
                                                        (filters.tuitionFee && filters.tuitionFee.length > 0) ||
                                                        (filters.rankingMajors && filters.rankingMajors.length > 0) ||
                                                        (filters.requirements && filters.requirements.length > 0) ||
                                                        (filters.scholarships && filters.scholarships.length > 0)) && (
                                                        <button
                                                            onClick={() => {
                                                                // Clear all filters
                                                                setFilters({
                                                                    country: [],
                                                                    region: [],
                                                                    university: [],
                                                                    programs: [],
                                                                    ranking: [],
                                                                    categoryMajors: [],
                                                                    majors: [],
                                                                    tuitionFee: [],
                                                                    rankingMajors: [],
                                                                    requirements: [],
                                                                    scholarships: []
                                                                });
                                                                // Clear search term
                                                                setSearchTerm('');
                                                                // Reset page to 1
                                                                setCurrentPage(1);
                                                                // Log filter clear action
                                                                logFilter('clear_all_filters', 'all');
                                                            }}
                                                            className="cursor-pointer px-4 py-2 text-red-500 text-sm font-medium rounded-full hover:bg-red-500 hover:text-white transition-colors duration-200 flex items-center gap-2 border border-red-500 hover:border-red-600 whitespace-nowrap"
                                                        >
                                                            <FiFilter className="w-4 h-4" />
                                                            Clear Filter
                                                        </button>
                                                    )}
                                                    {/* <DropdownFilter
                                                        type="rankingMajors"
                                                        label="Ranking Majors"
                                                        placeholder="Ranking Majors"
                                                    /> */}
                                                    {/* <DropdownFilter
                                                        type="requirements"
                                                        label="Requirements"
                                                        placeholder="Requirements"
                                                    /> */}
                                                </div>

                                                <p className='font-normal text-black text-sm'>*Use filters sequentially starting from Region. Each selection will adjust the next filter.</p>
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