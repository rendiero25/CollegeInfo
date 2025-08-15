import { useState, useEffect, useCallback } from 'react';
import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    getDoc,
    onSnapshot
} from 'firebase/firestore';
import { db } from '../firebase/config';
import ScholarshipModal from './ScholarshipsModal.jsx';
import ErrorBoundary from './ErrorBoundary';
import CSVUploader from './CSVUploader';
import {
    FaPlus,
    FaEdit,
    FaTrash,
    FaSearch,
    FaGraduationCap,
    FaGlobe,
    FaExternalLinkAlt,
    FaListUl,
    FaTag,
    FaUniversity,
    FaChevronLeft,
    FaChevronRight,
    FaSort,
    FaSortUp,
    FaSortDown,
    FaUpload
} from 'react-icons/fa';

const ManageScholarships = () => {
    console.log('🚀 ManageScholarships component rendering...');
    const [scholarships, setScholarships] = useState([]);
    const [filteredScholarships, setFilteredScholarships] = useState([]);
    const [displayedScholarships, setDisplayedScholarships] = useState([]);
    const [universities, setUniversities] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedScholarship, setSelectedScholarship] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [countryFilter, setCountryFilter] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [universityFilter, setUniversityFilter] = useState('');
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [isCSVModalOpen, setIsCSVModalOpen] = useState(false);

    // Sorting states
    const [sortConfig, setSortConfig] = useState({
        key: null,
        direction: 'asc'
    });

    const ITEMS_PER_PAGE = 10;

    // Define callback functions first
    const sortData = useCallback((data, config) => {
        if (!config.key) return data;

        return [...data].sort((a, b) => {
            let aValue = a[config.key];
            let bValue = b[config.key];

            // Handle special cases for different field types
            switch (config.key) {
                case 'name':
                case 'country':
                case 'type':
                case 'universityName':
                    aValue = (aValue || '').toString().toLowerCase();
                    bValue = (bValue || '').toString().toLowerCase();
                    break;
                case 'majors':
                case 'eligibility':
                    aValue = (aValue && Array.isArray(aValue)) ? aValue.length : 0;
                    bValue = (bValue && Array.isArray(bValue)) ? bValue.length : 0;
                    break;
                case 'universityCount':
                    aValue = aValue || 0;
                    bValue = bValue || 0;
                    break;
                default:
                    aValue = aValue || '';
                    bValue = bValue || '';
            }

            if (aValue < bValue) {
                return config.direction === 'asc' ? -1 : 1;
            }
            if (aValue > bValue) {
                return config.direction === 'asc' ? 1 : -1;
            }
            return 0;
        });
    }, []);

    // Define loadData with better dependency management
    const loadData = useCallback(async (retryCount = 0) => {
        console.log('🔄 loadData called, retry count:', retryCount);
        setLoading(true);
        setError('');

        try {
            console.log('📡 Fetching scholarships from Firestore...');
            // Load scholarships
            const scholarshipsCollection = collection(db, 'scholarships');
            const scholarshipsSnapshot = await getDocs(scholarshipsCollection);
            console.log('📦 Scholarships snapshot received, docs count:', scholarshipsSnapshot.docs.length);

            const scholarshipsList = scholarshipsSnapshot.docs.map(doc => {
                const data = doc.data();
                
                console.log(`=== Processing scholarship: ${data.name} ===`);
                console.log('Raw data from Firestore:', JSON.stringify(data, null, 2));
                
                // Handle both old format (single university) and new format (multiple universities)
                let universityName = 'Unknown University';
                let universityCount = 0;
                let displayMajors = [];

                if (data.universities && Array.isArray(data.universities) && data.universities.length > 0) {
                    // New format: multiple universities
                    universityCount = data.universities.length;
                    const firstUniversity = data.universities[0];
                    const universityData = universities.find(uni => uni.id === firstUniversity.universityId);
                    universityName = universityData ? universityData.name : firstUniversity.universityName || 'Unknown University';
                    
                    // Collect all majors from all universities
                    displayMajors = data.universities.flatMap(uni => uni.majors || []);
                    
                    console.log(`✅ NEW FORMAT: ${universityCount} universities detected`);
                    console.log('Universities details:');
                    data.universities.forEach((uni, index) => {
                        console.log(`  ${index + 1}. ID: ${uni.universityId}, Name: ${uni.universityName}, Majors: ${uni.majors?.length || 0}`);
                        console.log(`     Majors list:`, uni.majors);
                    });
                } else if (data.university) {
                    // Old format: single university
                    universityCount = 1;
                    const university = universities.find(uni => uni.id === data.university);
                    universityName = university ? university.name : 'Unknown University';
                    displayMajors = data.majors || [];
                    
                    console.log(`📋 OLD FORMAT: Single university detected`);
                    console.log(`University ID: ${data.university}, Name: ${universityName}`);
                    console.log(`Majors:`, displayMajors);
                }

                const scholarshipProcessed = {
                    id: doc.id,
                    ...data,
                    // Ensure all required fields have default values
                    name: data.name || '',
                    country: data.country || '',
                    description: data.description || '',
                    eligibility: data.eligibility || [],
                    link: data.link || '',
                    type: data.type || '',
                    university: data.university || (data.universities && data.universities.length > 0 ? data.universities[0].universityId : ''),
                    universityName: universityName,
                    universityCount: universityCount,
                    majors: displayMajors,
                    universities: data.universities || [] // Keep new format for editing - THIS IS CRITICAL!
                };
                
                console.log('✅ Final scholarship object universities:', scholarshipProcessed.universities?.length || 0);
                console.log('=== End processing ===\n');
                
                return scholarshipProcessed;
            });

            console.log('✅ Scholarships processed:', scholarshipsList.length);
            setScholarships(scholarshipsList);
            setCurrentPage(1); // Reset to first page when data is loaded
            setLoading(false);
            console.log('💾 Scholarships state updated');
        } catch (err) {
            console.error('❌ Error loading scholarships:', err);
            
            // Retry logic for network issues
            if (retryCount < 3) {
                console.log('🔄 Retrying in 1 second... Attempt:', retryCount + 1);
                setTimeout(() => {
                    loadData(retryCount + 1);
                }, 1000);
                return;
            }
            
            setLoading(false);
            setError('Failed to load data. Please try again.');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Intentionally exclude universities to prevent render loop - names updated separately

    // Separate function to refresh scholarship names when universities change
    const refreshScholarshipUniversityNames = useCallback(() => {
        setScholarships(prevScholarships => 
            prevScholarships.map(scholarship => {
                if (scholarship.universities && Array.isArray(scholarship.universities)) {
                    // Update university names for new format
                    const updatedUniversities = scholarship.universities.map(uni => {
                        const universityData = universities.find(u => u.id === uni.universityId);
                        return {
                            ...uni,
                            universityName: universityData ? universityData.name : uni.universityName || `University (ID: ${uni.universityId})`
                        };
                    });

                    const firstUniversity = updatedUniversities[0];
                    const universityData = universities.find(uni => uni.id === firstUniversity.universityId);
                    const universityName = universityData ? universityData.name : firstUniversity.universityName || 'Unknown University';

                    return {
                        ...scholarship,
                        universityName: universityName,
                        universities: updatedUniversities
                    };
                } else if (scholarship.university) {
                    // Update university name for old format
                    const university = universities.find(uni => uni.id === scholarship.university);
                    return {
                        ...scholarship,
                        universityName: university ? university.name : 'Unknown University'
                    };
                }
                return scholarship;
            })
        );
    }, [universities]);

    // Real-time listener untuk universities collection
    useEffect(() => {
        console.log('🔄 Setting up real-time listener for universities...');
        
        const unsubscribe = onSnapshot(collection(db, 'universities'), (snapshot) => {
            const universitiesData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            console.log('🏛️ Universities updated in ManageScholarships:', universitiesData.length);
            setUniversities(universitiesData);
        }, (error) => {
            console.error('❌ Error listening to universities in ManageScholarships:', error);
        });

        return () => {
            console.log('🔇 Cleaning up universities listener in ManageScholarships');
            unsubscribe();
        };
    }, []);

    // Update scholarship university names when universities change (but don't reload everything)
    useEffect(() => {
        if (universities.length > 0 && scholarships.length > 0) {
            console.log('🔄 Refreshing scholarship university names...');
            refreshScholarshipUniversityNames();
        }
    }, [universities, scholarships.length, refreshScholarshipUniversityNames]); // Include scholarships.length to satisfy linter

    useEffect(() => {
        console.log('🔍 Filtering triggered - scholarships:', scholarships.length, 'search:', searchTerm, 'country:', countryFilter, 'type:', typeFilter, 'university:', universityFilter);
        let filtered = [...scholarships];

        // Apply filters first
        // Search by name, country, description, or university
        if (searchTerm) {
            filtered = filtered.filter(scholarship =>
                (scholarship.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (scholarship.country || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (scholarship.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (scholarship.universityName || '').toLowerCase().includes(searchTerm.toLowerCase())
            );
            console.log('🔍 After search filter:', filtered.length);
        }

        // Filter by country
        if (countryFilter) {
            filtered = filtered.filter(scholarship => scholarship.country === countryFilter);
            console.log('🔍 After country filter:', filtered.length);
        }

        // Filter by type
        if (typeFilter) {
            filtered = filtered.filter(scholarship => scholarship.type === typeFilter);
            console.log('🔍 After type filter:', filtered.length);
        }

        // Filter by university
        if (universityFilter) {
            filtered = filtered.filter(scholarship => scholarship.university === universityFilter);
            console.log('🔍 After university filter:', filtered.length);
        }

        // Apply sorting
        const sorted = sortData(filtered, sortConfig);
        console.log('🔍 After sorting:', sorted.length);

        setFilteredScholarships(sorted);
        setCurrentPage(1); // Reset to first page when filters or sorting change
        console.log('✅ Filter complete - setFilteredScholarships called with:', sorted.length, 'items');
    }, [scholarships, searchTerm, countryFilter, typeFilter, universityFilter, sortConfig, sortData]);

    useEffect(() => {
        console.log('📄 Updating displayed scholarships - filtered:', filteredScholarships.length, 'page:', currentPage);
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        const displayed = filteredScholarships.slice(startIndex, endIndex);
        console.log('📄 Displaying items', startIndex + 1, 'to', Math.min(endIndex, filteredScholarships.length), 'of', filteredScholarships.length);
        console.log('📄 Displayed scholarships:', displayed.length);
        setDisplayedScholarships(displayed);
    }, [filteredScholarships, currentPage]);

    // Load scholarships on component mount only
    useEffect(() => {
        console.log('🚀 Component mounted - calling loadData');
        // Add a small delay to ensure Firebase is fully initialized
        const loadTimer = setTimeout(() => {
            loadData();
        }, 100);
        
        return () => clearTimeout(loadTimer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Only depend on loadData callback

    // Direct Firestore operations untuk update universities collection
    const addScholarshipToUniversityDirect = async (universityId, scholarshipName) => {
        try {
            console.log(`🔄 Adding "${scholarshipName}" to university ${universityId}`);
            const universityRef = doc(db, 'universities', universityId);
            const universitySnap = await getDoc(universityRef);
            
            if (universitySnap.exists()) {
                const currentScholarships = universitySnap.data().scholarships || [];
                
                if (!currentScholarships.includes(scholarshipName)) {
                    currentScholarships.push(scholarshipName);
                    await updateDoc(universityRef, {
                        scholarships: currentScholarships,
                        lastSyncAt: new Date()
                    });
                    console.log(`✅ Added "${scholarshipName}" to university ${universityId}`);
                } else {
                    console.log(`ℹ️ "${scholarshipName}" already exists in university ${universityId}`);
                }
            } else {
                console.error(`❌ University ${universityId} not found`);
            }
        } catch (error) {
            console.error(`❌ Error adding scholarship to university ${universityId}:`, error);
        }
    };

    const removeScholarshipFromUniversityDirect = async (universityId, scholarshipName) => {
        try {
            console.log(`🔄 Removing "${scholarshipName}" from university ${universityId}`);
            const universityRef = doc(db, 'universities', universityId);
            const universitySnap = await getDoc(universityRef);
            
            if (universitySnap.exists()) {
                const currentScholarships = universitySnap.data().scholarships || [];
                const filteredScholarships = currentScholarships.filter(name => name !== scholarshipName);
                
                if (filteredScholarships.length !== currentScholarships.length) {
                    await updateDoc(universityRef, {
                        scholarships: filteredScholarships,
                        lastSyncAt: new Date()
                    });
                    console.log(`✅ Removed "${scholarshipName}" from university ${universityId}`);
                } else {
                    console.log(`ℹ️ "${scholarshipName}" was not found in university ${universityId}`);
                }
            } else {
                console.error(`❌ University ${universityId} not found`);
            }
        } catch (error) {
            console.error(`❌ Error removing scholarship from university ${universityId}:`, error);
        }
    };

    const handleSaveScholarship = async (scholarshipData) => {
        console.log('handleSaveScholarship called with:', { scholarshipData });
        setError('');

        try {
            if (selectedScholarship) {
                // ===== EDIT MODE =====
                console.log('=== EDIT MODE: Updating scholarship ===');
                
                // Remove old scholarship name from previous universities (direct Firestore update)
                if (selectedScholarship.universities && Array.isArray(selectedScholarship.universities)) {
                    // New format: multiple universities
                    for (const oldUni of selectedScholarship.universities) {
                        await removeScholarshipFromUniversityDirect(oldUni.universityId, selectedScholarship.name);
                    }
                } else if (selectedScholarship.university) {
                    // Old format: single university
                    await removeScholarshipFromUniversityDirect(selectedScholarship.university, selectedScholarship.name);
                }
                
                // Update scholarship document
                const finalData = {
                    ...scholarshipData,
                    updatedAt: new Date(),
                    eligibility: scholarshipData.eligibility || []
                };

                console.log('Updating scholarship document...');
                const scholarshipDoc = doc(db, 'scholarships', selectedScholarship.id);
                await updateDoc(scholarshipDoc, finalData);
                console.log('Scholarship updated successfully');
                
            } else {
                // ===== CREATE MODE =====
                console.log('=== CREATE MODE: Adding new scholarship ===');
                
                const finalData = {
                    ...scholarshipData,
                    updatedAt: new Date(),
                    createdAt: new Date(),
                    eligibility: scholarshipData.eligibility || [],
                    universities: scholarshipData.universities || []
                };

                console.log('Adding new scholarship...');
                const docRef = await addDoc(collection(db, 'scholarships'), finalData);
                console.log('Scholarship added successfully with ID:', docRef.id);
            }

            // Add scholarship to new universities (direct Firestore update)
            if (scholarshipData.universities && Array.isArray(scholarshipData.universities)) {
                console.log('Adding scholarship to universities...');
                for (const university of scholarshipData.universities) {
                    await addScholarshipToUniversityDirect(university.universityId, scholarshipData.name);
                }
            }

            // Reload data
            console.log('Reloading data...');
            await loadData();
            console.log('Data reloaded');

            setIsModalOpen(false);
            setSelectedScholarship(null);

        } catch (err) {
            console.error('Error saving scholarship:', err);
            setError(`Failed to save scholarship: ${err.message || 'Unknown error'}`);
            throw err;
        }
    };

    const handleEditScholarship = (scholarship) => {
        console.log('=== EDIT SCHOLARSHIP CLICKED ===');
        console.log('Scholarship data being sent to modal:', JSON.stringify(scholarship, null, 2));
        console.log('Universities in scholarship:', scholarship.universities?.length || 0);
        
        if (scholarship.universities) {
            console.log('Universities details:');
            scholarship.universities.forEach((uni, index) => {
                console.log(`  ${index + 1}. ${uni.universityName} (${uni.majors?.length || 0} majors):`, uni.majors);
            });
        }
        
        setSelectedScholarship(scholarship);
        setIsModalOpen(true);
        console.log('Modal opened with scholarship data');
    };

    const handleDeleteScholarship = async (scholarshipId) => {
        console.log('Delete clicked for:', scholarshipId);
        console.log('Current deleteConfirm state:', deleteConfirm);

        // Jika belum dikonfirmasi atau ID berbeda, set konfirmasi
        if (!deleteConfirm || deleteConfirm !== scholarshipId) {
            console.log('Setting delete confirmation for:', scholarshipId);
            setDeleteConfirm(scholarshipId);
            // Auto reset konfirmasi setelah 5 detik
            setTimeout(() => {
                console.log('Auto resetting delete confirmation');
                setDeleteConfirm(null);
            }, 5000);
            return;
        }

        // Jika sudah dikonfirmasi, lakukan delete
        console.log('Proceeding with delete for:', scholarshipId);
        setError('');

        try {
            const scholarshipToDelete = scholarships.find(s => s.id === scholarshipId);

            if (scholarshipToDelete) {
                // Remove scholarship from all associated universities using direct functions
                if (scholarshipToDelete.universities && Array.isArray(scholarshipToDelete.universities)) {
                    // New format: multiple universities
                    console.log('Removing scholarship from universities...');
                    for (const university of scholarshipToDelete.universities) {
                        await removeScholarshipFromUniversityDirect(university.universityId, scholarshipToDelete.name);
                    }
                } else if (scholarshipToDelete.university) {
                    // Old format: single university
                    console.log('Removing scholarship from university (old format)...');
                    await removeScholarshipFromUniversityDirect(scholarshipToDelete.university, scholarshipToDelete.name);
                }
            }

            // Delete scholarship document
            console.log('Deleting scholarship document...');
            await deleteDoc(doc(db, 'scholarships', scholarshipId));
            console.log('Scholarship deleted successfully');

            console.log('Reloading data...');
            await loadData();
            console.log('Data reloaded');

            setDeleteConfirm(null);
            console.log('Delete process completed');
        } catch (err) {
            console.error('Error deleting scholarship:', err);
            setError('Failed to delete scholarship. Please try again.');
            setDeleteConfirm(null); // Reset confirmation on error
        }
    };

    const handleSort = (key) => {
        let direction = 'asc';

        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }

        setSortConfig({ key, direction });
    };

    const getSortIcon = (columnKey) => {
        if (sortConfig.key !== columnKey) {
            return <FaSort className="text-gray-400" />;
        }

        return sortConfig.direction === 'asc'
            ? <FaSortUp className="text-blue-500" />
            : <FaSortDown className="text-blue-500" />;
    };

    const getUniqueCountries = () => {
        const countries = [...new Set(scholarships.map(scholarship => scholarship.country).filter(Boolean))];
        return countries.sort();
    };

    const getUniqueTypes = () => {
        const types = [...new Set(scholarships.map(scholarship => scholarship.type).filter(Boolean))];
        return types.sort();
    };

    // Pagination functions
    const totalPages = Math.ceil(filteredScholarships.length / ITEMS_PER_PAGE);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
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

    console.log('🖥️ ManageScholarships render - loading:', loading, 'scholarships:', scholarships.length, 'filtered:', filteredScholarships.length, 'displayed:', displayedScholarships.length);
    
    // Show loading state
    if (loading) {
        return (
            <div className="container mx-auto bg-white rounded-3xl border border-gray-200">
                <div className="p-6 text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading scholarships...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto bg-white rounded-3xl border border-gray-200">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
                <div className="flex flex-col xl:flex-row justify-between items-center mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-black flex items-center gap-2">
                            <FaGraduationCap className="text-black" />
                            Manage Scholarships
                        </h2>
                        <p className="text-gray mt-1">
                            Add, edit, and manage scholarship information
                            {filteredScholarships.length > 0 && (
                                <span className="ml-2">({filteredScholarships.length} total scholarships)</span>
                            )}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-4 xl:mt-0">
                        <button
                            onClick={() => setIsCSVModalOpen(true)}
                            className="cursor-pointer flex items-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors ease duration-500"
                        >
                            <FaUpload />
                            Add with CSV
                        </button>
                        <button
                            onClick={() => {
                                setSelectedScholarship(null);
                                setIsModalOpen(true);
                            }}
                            className="cursor-pointer flex items-center gap-2 px-6 py-3 bg-secondary text-white rounded-lg hover:bg-primary transition-colors ease duration-500"
                        >
                            <FaPlus />
                            Add Scholarship
                        </button>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-800">{error}</p>
                    </div>
                )}

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <div className="relative">
                        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search scholarships..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <select
                        value={countryFilter}
                        onChange={(e) => setCountryFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">All Countries</option>
                        {getUniqueCountries().map(country => (
                            <option key={country} value={country}>{country}</option>
                        ))}
                    </select>

                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">All Types</option>
                        {getUniqueTypes().map(type => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>

                    <select
                        value={universityFilter}
                        onChange={(e) => setUniversityFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">All Universities</option>
                        {universities.map(university => (
                            <option key={university.id} value={university.id}>{university.name}</option>
                        ))}
                    </select>
                </div>

                {/* Sorting Info */}
                {sortConfig.key && (
                    <div className="text-sm text-gray-500 mb-2">
                        Sorted by: <span className="font-medium capitalize">{sortConfig.key === 'universityCount' ? 'Universities' : sortConfig.key === 'universityName' ? 'University' : sortConfig.key}</span>
                        <span className="ml-1">({sortConfig.direction === 'asc' ? 'A-Z / Low-High' : 'Z-A / High-Low'})</span>
                        <button
                            onClick={() => setSortConfig({ key: null, direction: 'asc' })}
                            className="ml-2 text-blue-500 hover:text-blue-700 underline"
                        >
                            Clear sorting
                        </button>
                    </div>
                )}

                {/* Pagination Info */}
                {filteredScholarships.length > ITEMS_PER_PAGE && (
                    <div className="text-sm text-gray-500">
                        Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredScholarships.length)} of {filteredScholarships.length} scholarships
                    </div>
                )}
            </div>

            {/* Scholarships Table */}
            <div className="overflow-x-auto">
                {filteredScholarships.length === 0 ? (
                    <div className="text-center py-12">
                        <FaGraduationCap className="text-6xl text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-500 mb-2">
                            {scholarships.length === 0 ? 'No scholarships found' : 'No scholarships match your filters'}
                        </h3>
                        <p className="text-gray-400">
                            {scholarships.length === 0
                                ? 'Start by adding your first scholarship'
                                : 'Try adjusting your search or filter criteria'
                            }
                        </p>
                    </div>
                ) : (
                    <table className="w-full">
                        <thead className="bg-gray-50">
                        <tr>
                            <th
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                                onClick={() => handleSort('name')}
                            >
                                <div className="flex items-center justify-between">
                                    <span>Scholarship Name</span>
                                    {getSortIcon('name')}
                                </div>
                            </th>
                            <th
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                                onClick={() => handleSort('universityCount')}
                            >
                                <div className="flex items-center justify-between">
                                    <span>Universities</span>
                                    {getSortIcon('universityCount')}
                                </div>
                            </th>
                            <th
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                                onClick={() => handleSort('country')}
                            >
                                <div className="flex items-center justify-between">
                                    <span>Country</span>
                                    {getSortIcon('country')}
                                </div>
                            </th>
                            <th
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                                onClick={() => handleSort('type')}
                            >
                                <div className="flex items-center justify-between">
                                    <span>Type</span>
                                    {getSortIcon('type')}
                                </div>
                            </th>
                            <th
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                                onClick={() => handleSort('majors')}
                            >
                                <div className="flex items-center justify-between">
                                    <span>Majors</span>
                                    {getSortIcon('majors')}
                                </div>
                            </th>
                            <th
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                                onClick={() => handleSort('eligibility')}
                            >
                                <div className="flex items-center justify-between">
                                    <span>Eligibility</span>
                                    {getSortIcon('eligibility')}
                                </div>
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Link
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                        {displayedScholarships.map((scholarship) => (
                            <tr key={scholarship.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">
                                        {scholarship.name || 'Unnamed Scholarship'}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center text-sm text-gray-900">
                                        <FaUniversity className="text-purple-500 mr-2" />
                                        <span className={`px-2 py-1 text-xs rounded-full ${
                                            scholarship.universityCount > 0
                                                ? 'bg-purple-100 text-purple-800'
                                                : 'bg-gray-100 text-gray-800'
                                        }`}>
                                            {scholarship.universityCount > 0
                                                ? `${scholarship.universityCount} Universit${scholarship.universityCount > 1 ? 'ies' : 'y'}`
                                                : 'No Universities'
                                            }
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center text-sm text-gray-900">
                                        <FaGlobe className="text-gray-400 mr-2" />
                                        {scholarship.country || 'Unknown'}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center text-sm text-gray-900">
                                        <FaTag className="text-blue-500 mr-2" />
                                        {scholarship.type || 'N/A'}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center">
                                        <FaGraduationCap className="text-green-500 mr-2" />
                                        <span className={`px-2 py-1 text-xs rounded-full ${
                                            scholarship.majors && scholarship.majors.length > 0
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-gray-100 text-gray-800'
                                        }`}>
                                            {scholarship.majors && scholarship.majors.length > 0
                                                ? `${scholarship.majors.length} Major${scholarship.majors.length > 1 ? 's' : ''}`
                                                : 'None'
                                            }
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center">
                                        <FaListUl className="text-purple-500 mr-2" />
                                        <span className={`px-2 py-1 text-xs rounded-full ${
                                            scholarship.eligibility && scholarship.eligibility.length > 0
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-gray-100 text-gray-800'
                                        }`}>
                                            {scholarship.eligibility && scholarship.eligibility.length > 0
                                                ? `${scholarship.eligibility.length} Requirements`
                                                : 'None'
                                            }
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    {scholarship.link ? (
                                        <a
                                            href={scholarship.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center text-blue-600 hover:text-blue-900"
                                        >
                                            <FaExternalLinkAlt className="mr-1" />
                                            <span className="text-sm">Visit</span>
                                        </a>
                                    ) : (
                                        <span className="text-gray-400 text-sm">No link</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleEditScholarship(scholarship)}
                                            className="text-blue-600 hover:text-blue-900 p-1 rounded"
                                            title="Edit"
                                        >
                                            <FaEdit />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteScholarship(scholarship.id)}
                                            className={`p-2 rounded transition-colors ${
                                                deleteConfirm === scholarship.id
                                                    ? 'text-white bg-red-600 hover:bg-red-700'
                                                    : 'text-red-600 hover:text-red-900 hover:bg-red-50'
                                            }`}
                                            title={deleteConfirm === scholarship.id ? 'Click again to confirm deletion' : 'Delete scholarship'}
                                        >
                                            <FaTrash />
                                            {deleteConfirm === scholarship.id && (
                                                <span className="ml-1 text-xs">Confirm?</span>
                                            )}
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Pagination */}
            {filteredScholarships.length > ITEMS_PER_PAGE && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                    <div className="flex items-center text-sm text-gray-500">
                        Page {currentPage} of {totalPages}
                    </div>
                    <div className="flex items-center space-x-2">
                        {/* Previous Button */}
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className={`px-3 py-2 rounded-lg border ${
                                currentPage === 1
                                    ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            <FaChevronLeft className="text-sm" />
                        </button>

                        {/* Page Numbers */}
                        {getPageNumbers().map((pageNum) => (
                            <button
                                key={pageNum}
                                onClick={() => handlePageChange(pageNum)}
                                className={`px-3 py-2 rounded-lg border text-sm ${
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
                            className={`px-3 py-2 rounded-lg border ${
                                currentPage === totalPages
                                    ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            <FaChevronRight className="text-sm" />
                        </button>
                    </div>
                </div>
            )}

            {/* Scholarship Modal */}
            <ErrorBoundary>
                <ScholarshipModal
                    isOpen={isModalOpen}
                    onClose={() => {
                        setIsModalOpen(false);
                        setSelectedScholarship(null);
                    }}
                    scholarship={selectedScholarship}
                    onSave={handleSaveScholarship}
                    universities={universities}
                />
            </ErrorBoundary>

            {/* CSV Upload Modal */}
            <CSVUploader
                isOpen={isCSVModalOpen}
                onClose={() => setIsCSVModalOpen(false)}
                collectionName="scholarships"
                title="Upload Scholarships CSV"
                expectedFields={['name', 'country']}
                onUploadComplete={() => {
                    setIsCSVModalOpen(false);
                    loadData(); // Reload the scholarships list
                }}
            />
        </div>
    );
};

export default ManageScholarships;