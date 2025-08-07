
import { useState, useEffect } from 'react';
import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    getDoc
} from 'firebase/firestore';
import { db } from '../firebase/config';
import UniversityModal from './UniversityModal';
import ErrorBoundary from './ErrorBoundary';
import CSVUploader from './CSVUploader';
import {
    FaPlus,
    FaEdit,
    FaTrash,
    FaEye,
    FaSearch,
    FaUniversity,
    FaGlobe,
    FaDollarSign,
    FaTrophy,
    FaGraduationCap,
    FaChevronLeft,
    FaChevronRight,
    FaSort,
    FaSortUp,
    FaSortDown,
    FaUpload
} from 'react-icons/fa';

const ManageUniversities = () => {
    console.log('🚀 ManageUniversities component rendering...');
    const [universities, setUniversities] = useState([]);
    const [filteredUniversities, setFilteredUniversities] = useState([]);
    const [displayedUniversities, setDisplayedUniversities] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedUniversity, setSelectedUniversity] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [countryFilter, setCountryFilter] = useState('');
    const [regionFilter, setRegionFilter] = useState('');
    const [scholarshipFilter, setScholarshipFilter] = useState('');
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [isCSVModalOpen, setIsCSVModalOpen] = useState(false);

    // Sorting states
    const [sortConfig, setSortConfig] = useState({
        key: null,
        direction: 'asc'
    });

    const ITEMS_PER_PAGE = 10;

    useEffect(() => {
        console.log('🚀 Component mounted - calling loadUniversities');
        // Add a small delay to ensure Firebase is fully initialized
        const loadTimer = setTimeout(() => {
            loadUniversities();
        }, 100);
        
        return () => clearTimeout(loadTimer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        console.log('🔄 Filtering triggered - universities:', universities.length, 'search:', searchTerm, 'country:', countryFilter, 'region:', regionFilter, 'scholarship:', scholarshipFilter);
        filterAndSortUniversities();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [universities, searchTerm, countryFilter, regionFilter, scholarshipFilter, sortConfig]);

    useEffect(() => {
        console.log('📄 Updating displayed universities - filtered:', filteredUniversities.length, 'page:', currentPage);
        updateDisplayedUniversities();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filteredUniversities, currentPage]);

    const updateDisplayedUniversities = () => {
        console.log('📄 updateDisplayedUniversities called - filteredUniversities:', filteredUniversities.length, 'currentPage:', currentPage);
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        const displayed = filteredUniversities.slice(startIndex, endIndex);
        console.log('📄 Displaying items', startIndex + 1, 'to', Math.min(endIndex, filteredUniversities.length), 'of', filteredUniversities.length);
        console.log('📄 Displayed universities:', displayed.length);
        setDisplayedUniversities(displayed);
    };

    const loadUniversities = async (retryCount = 0) => {
        console.log('🔄 loadUniversities called, retry count:', retryCount);
        setLoading(true);
        setError('');

        try {
            console.log('📡 Fetching universities from Firestore...');
            const universitiesCollection = collection(db, 'universities');
            const snapshot = await getDocs(universitiesCollection);
            console.log('📦 Snapshot received, docs count:', snapshot.docs.length);

            const universitiesList = snapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    ...data,
                    // Ensure all required fields have default values
                    name: data.name || '',
                    country: data.country || '',
                    region: data.region || '',
                    majors: data.majors || [],
                    programs: data.programs || [],
                    ranking: data.ranking || 0,
                    requirements: data.requirements || '',
                    tuitionFee: data.tuitionFee || 0,
                    scholarships: data.scholarships || [],
                    description: data.description || '',
                    // Handle both old and new image format
                    image: typeof data.image === 'string' ? data.image : (data.image?.url || '')
                };
            });

            console.log('✅ Universities processed:', universitiesList.length);
            console.log('📋 Universities data preview:', universitiesList.slice(0, 2));
            setUniversities(universitiesList);
            setCurrentPage(1); // Reset to first page when data is loaded
            setLoading(false);
            console.log('💾 Universities state updated');
        } catch (err) {
            console.error('❌ Error loading universities:', err);
            
            // Retry logic for network issues
            if (retryCount < 3) {
                console.log('🔄 Retrying in 1 second... Attempt:', retryCount + 1);
                setTimeout(() => {
                    loadUniversities(retryCount + 1);
                }, 1000);
                return;
            }
            
            setLoading(false);
            setError('Failed to load universities. Please try again.');
        }
    };

    const sortData = (data, config) => {
        if (!config.key) return data;

        return [...data].sort((a, b) => {
            let aValue = a[config.key];
            let bValue = b[config.key];

            // Handle special cases for different field types
            switch (config.key) {
                case 'name':
                case 'country':
                case 'region':
                    aValue = (aValue || '').toString().toLowerCase();
                    bValue = (bValue || '').toString().toLowerCase();
                    break;
                case 'ranking':
                case 'tuitionFee':
                    aValue = Number(aValue) || 0;
                    bValue = Number(bValue) || 0;
                    break;
                case 'scholarships':
                    aValue = (aValue && Array.isArray(aValue)) ? aValue.length : 0;
                    bValue = (bValue && Array.isArray(bValue)) ? bValue.length : 0;
                    break;
                case 'programs':
                    aValue = (aValue && Array.isArray(aValue)) ? aValue.length : 0;
                    bValue = (bValue && Array.isArray(bValue)) ? bValue.length : 0;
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
    };

    const filterAndSortUniversities = () => {
        console.log('🔍 Starting filter - input universities:', universities.length);
        let filtered = [...universities];

        // Apply filters first
        // Search by name
        if (searchTerm) {
            filtered = filtered.filter(uni =>
                (uni.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (uni.country || '').toLowerCase().includes(searchTerm.toLowerCase())
            );
            console.log('🔍 After search filter:', filtered.length);
        }

        // Filter by country
        if (countryFilter) {
            filtered = filtered.filter(uni => uni.country === countryFilter);
            console.log('🔍 After country filter:', filtered.length);
        }

        // Filter by region
        if (regionFilter) {
            filtered = filtered.filter(uni => uni.region === regionFilter);
            console.log('🔍 After region filter:', filtered.length);
        }

        // Filter by scholarship count
        if (scholarshipFilter) {
            if (scholarshipFilter === 'has-scholarships') {
                filtered = filtered.filter(uni => uni.scholarships && uni.scholarships.length > 0);
            } else if (scholarshipFilter === 'no-scholarships') {
                filtered = filtered.filter(uni => !uni.scholarships || uni.scholarships.length === 0);
            }
            console.log('🔍 After scholarship filter:', filtered.length);
        }

        // Apply sorting
        const sorted = sortData(filtered, sortConfig);
        console.log('🔍 After sorting:', sorted.length);

        setFilteredUniversities(sorted);
        setCurrentPage(1); // Reset to first page when filters or sorting change
        console.log('✅ Filter complete - setFilteredUniversities called with:', sorted.length, 'items');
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

    const handleSaveUniversity = async (universityData) => {
        console.log('handleSaveUniversity called with:', { universityData });
        console.log('Major requirements data:', universityData.majors);
        
        // DETAILED DEBUG: Check each major and its requirements
        if (universityData.majors && universityData.majors.length > 0) {
            console.log('=== DETAILED MAJOR REQUIREMENTS DEBUG ===');
            universityData.majors.forEach((major, index) => {
                console.log(`Major ${index + 1}:`, {
                    majorName: major.majorName,
                    majorRanking: major.majorRanking,
                    majorRequirements: major.majorRequirements,
                    requirementsCount: major.majorRequirements?.length || 0
                });
                
                if (major.majorRequirements && major.majorRequirements.length > 0) {
                    console.log(`  Requirements for ${major.majorName}:`);
                    major.majorRequirements.forEach((req, reqIndex) => {
                        console.log(`    ${reqIndex + 1}. ${req.type}: ${req.value}${req.subItem ? ` (${req.subItem})` : ''}`);
                    });
                } else {
                    console.log(`  No requirements for ${major.majorName}`);
                }
            });
        }
        
        setError('');

        try {
            const finalData = {
                ...universityData,
                updatedAt: new Date(),
                // Ensure all fields have proper defaults
                scholarships: universityData.scholarships || [],
                majors: universityData.majors || [],
                programs: universityData.programs || [],
                requirements: universityData.requirements || '',
                // Image is now just a string URL
                image: universityData.image || ''
            };

            console.log('Final data to save:', finalData);
            console.log('Majors in final data:', finalData.majors);
            
            // ADDITIONAL DEBUG: Verify the structure will be saved correctly
            console.log('=== FIRESTORE SAVE VERIFICATION ===');
            console.log('Will save to collection: universities');
            console.log('Document ID:', selectedUniversity?.id || 'NEW_DOCUMENT');
            console.log('Major requirements structure for Firestore:');
            finalData.majors.forEach((major, index) => {
                console.log(`  majors[${index}].majorRequirements:`, major.majorRequirements);
            });

            if (selectedUniversity) {
                // Update existing university
                console.log('Updating university:', selectedUniversity.id);
                console.log('Update data payload:', JSON.stringify(finalData, null, 2));
                const universityDoc = doc(db, 'universities', selectedUniversity.id);
                await updateDoc(universityDoc, finalData);
                console.log('University updated successfully');
                
                // VERIFICATION: Read back the saved data
                console.log('=== VERIFYING SAVED DATA ===');
                const savedDoc = await getDoc(universityDoc);
                if (savedDoc.exists()) {
                    const savedData = savedDoc.data();
                    console.log('Saved majors:', savedData.majors);
                    if (savedData.majors && savedData.majors.length > 0) {
                        savedData.majors.forEach((major, index) => {
                            console.log(`Saved major ${index + 1}:`, {
                                majorName: major.majorName,
                                majorRanking: major.majorRanking,
                                majorRequirements: major.majorRequirements,
                                requirementsCount: major.majorRequirements?.length || 0
                            });
                        });
                    }
                } else {
                    console.log('Could not retrieve saved document for verification');
                }
            } else {
                // Add new university
                console.log('Adding new university...');
                console.log('New university data payload:', JSON.stringify(finalData, null, 2));
                finalData.createdAt = new Date();
                const docRef = await addDoc(collection(db, 'universities'), finalData);
                console.log('University added successfully with ID:', docRef.id);
                
                // VERIFICATION: Read back the saved data
                console.log('=== VERIFYING SAVED DATA ===');
                const savedDoc = await getDoc(docRef);
                if (savedDoc.exists()) {
                    const savedData = savedDoc.data();
                    console.log('Saved majors:', savedData.majors);
                    if (savedData.majors && savedData.majors.length > 0) {
                        savedData.majors.forEach((major, index) => {
                            console.log(`Saved major ${index + 1}:`, {
                                majorName: major.majorName,
                                majorRanking: major.majorRanking,
                                majorRequirements: major.majorRequirements,
                                requirementsCount: major.majorRequirements?.length || 0
                            });
                        });
                    }
                } else {
                    console.log('Could not retrieve saved document for verification');
                }
            }

            // Reload universities
            console.log('Reloading universities...');
            await loadUniversities();
            console.log('Universities reloaded');

            setIsModalOpen(false);
            setSelectedUniversity(null);

        } catch (err) {
            console.error('Error saving university:', err);
            console.error('Error details:', {
                code: err.code,
                message: err.message,
                stack: err.stack
            });

            setError(`Failed to save university: ${err.message || 'Unknown error'}`);
            throw err;
        }
    };

    const handleEditUniversity = (university) => {
        setSelectedUniversity(university);
        setIsModalOpen(true);
    };

    const handleDeleteUniversity = async (universityId) => {
        console.log('Delete clicked for:', universityId);
        console.log('Current deleteConfirm state:', deleteConfirm);

        // Jika belum dikonfirmasi atau ID berbeda, set konfirmasi
        if (!deleteConfirm || deleteConfirm !== universityId) {
            console.log('Setting delete confirmation for:', universityId);
            setDeleteConfirm(universityId);
            // Auto reset konfirmasi setelah 5 detik
            setTimeout(() => {
                console.log('Auto resetting delete confirmation');
                setDeleteConfirm(null);
            }, 5000);
            return;
        }

        // Jika sudah dikonfirmasi, lakukan delete
        console.log('Proceeding with delete for:', universityId);
        setError('');

        try {
            console.log('Deleting university document...');
            await deleteDoc(doc(db, 'universities', universityId));
            console.log('University deleted successfully');

            console.log('Reloading universities...');
            await loadUniversities();
            console.log('Universities reloaded');

            setDeleteConfirm(null);
            console.log('Delete process completed');
        } catch (err) {
            console.error('Error deleting university:', err);
            setError('Failed to delete university. Please try again.');
            setDeleteConfirm(null); // Reset confirmation on error
        }
    };

    const getUniqueCountries = () => {
        const countries = [...new Set(universities.map(uni => uni.country).filter(Boolean))];
        return countries.sort();
    };

    const getUniqueRegions = () => {
        const regions = [...new Set(universities.map(uni => uni.region).filter(Boolean))];
        return regions.sort();
    };

    const formatCurrency = (amount) => {
        if (!amount || isNaN(amount)) return '$0';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    // Pagination functions
    const totalPages = Math.ceil(filteredUniversities.length / ITEMS_PER_PAGE);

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

    console.log('🖥️ ManageUniversities render - loading:', loading, 'universities:', universities.length, 'filtered:', filteredUniversities.length, 'displayed:', displayedUniversities.length);
    
    // Show loading state
    if (loading) {
        return (
            <div className="container mx-auto bg-white rounded-3xl border border-gray-200">
                <div className="p-6 text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading universities...</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <div className="container mx-auto bg-white rounded-3xl border border-gray-200">
                {/* Header */}
                <div className="p-6 border-b border-gray-200">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h2 className="text-xl font-bold text-black flex items-center gap-2">
                                <FaUniversity className="text-black" />
                                Manage Universities
                            </h2>
                            <p className="text-gray mt-1">
                                Add, edit, and manage university information
                                {filteredUniversities.length > 0 && (
                                    <span className="ml-2">({filteredUniversities.length} total universities)</span>
                                )}
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setIsCSVModalOpen(true)}
                                className="cursor-pointer flex items-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors ease duration-500"
                            >
                                <FaUpload />
                                Add with CSV
                            </button>
                            <button
                                onClick={() => {
                                    setSelectedUniversity(null);
                                    setIsModalOpen(true);
                                }}
                                className="cursor-pointer flex items-center gap-2 px-6 py-3 bg-secondary text-white rounded-lg hover:bg-primary transition-colors ease duration-500"
                            >
                                <FaPlus />
                                Add University
                            </button>
                        </div>
                    </div>

                    {/* Filters and Pagination Info */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                        <div className="relative">
                            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search universities..."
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
                            value={regionFilter}
                            onChange={(e) => setRegionFilter(e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">All Regions</option>
                            {getUniqueRegions().map(region => (
                                <option key={region} value={region}>{region}</option>
                            ))}
                        </select>

                        <select
                            value={scholarshipFilter}
                            onChange={(e) => setScholarshipFilter(e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">All Scholarships</option>
                            <option value="has-scholarships">Has Scholarships</option>
                            <option value="no-scholarships">No Scholarships</option>
                        </select>
                    </div>

                    {/* Sorting Info */}
                    {sortConfig.key && (
                        <div className="text-sm text-gray-500 mb-2">
                            Sorted by: <span className="font-medium capitalize">{sortConfig.key}</span>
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
                    {filteredUniversities.length > ITEMS_PER_PAGE && (
                        <div className="text-sm text-gray-500">
                            Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredUniversities.length)} of {filteredUniversities.length} universities
                        </div>
                    )}
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mx-6 mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                        {error}
                    </div>
                )}

                {/* Universities Table */}
                <div className="overflow-x-auto">
                    {filteredUniversities.length === 0 ? (
                        <div className="text-center py-12">
                            <FaUniversity className="text-6xl text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-500 mb-2">
                                {universities.length === 0 ? 'No universities found' : 'No universities match your filters'}
                            </h3>
                            <p className="text-gray-400">
                                {universities.length === 0
                                    ? 'Start by adding your first university'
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
                                        <span>University</span>
                                        {getSortIcon('name')}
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
                                    onClick={() => handleSort('region')}
                                >
                                    <div className="flex items-center justify-between">
                                        <span>Region</span>
                                        {getSortIcon('region')}
                                    </div>
                                </th>
                                <th
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                                    onClick={() => handleSort('ranking')}
                                >
                                    <div className="flex items-center justify-between">
                                        <span>Ranking</span>
                                        {getSortIcon('ranking')}
                                    </div>
                                </th>
                                <th
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                                    onClick={() => handleSort('tuitionFee')}
                                >
                                    <div className="flex items-center justify-between">
                                        <span>Tuition Fee</span>
                                        {getSortIcon('tuitionFee')}
                                    </div>
                                </th>
                                <th
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                                    onClick={() => handleSort('scholarships')}
                                >
                                    <div className="flex items-center justify-between">
                                        <span>Scholarships</span>
                                        {getSortIcon('scholarships')}
                                    </div>
                                </th>
                                <th
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                                    onClick={() => handleSort('programs')}
                                >
                                    <div className="flex items-center justify-between">
                                        <span>Programs</span>
                                        {getSortIcon('programs')}
                                    </div>
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                            {displayedUniversities.map((university) => (
                                <tr key={university.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            {university.image && (
                                                <img
                                                    src={university.image}
                                                    alt={university.name || 'University'}
                                                    className="w-12 h-12 rounded-lg object-cover mr-4"
                                                    onError={(e) => {
                                                        e.target.style.display = 'none';
                                                    }}
                                                />
                                            )}
                                            <div>
                                                <div className="text-sm font-medium text-gray-900">
                                                    {university.name || 'Unnamed University'}
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {university.majors && university.majors.length > 0
                                                        ? (() => {
                                                            // Handle new format: array of {majorName, majorRanking}
                                                            let majorNames = [];
                                                            if (typeof university.majors[0] === 'object' && university.majors[0].majorName) {
                                                                // New format
                                                                majorNames = university.majors.map(major => major.majorName);
                                                            } else {
                                                                // Old format (array of strings)
                                                                majorNames = university.majors;
                                                            }
                                                            return majorNames.slice(0, 2).join(', ') +
                                                                (majorNames.length > 2 ? '...' : '');
                                                        })()
                                                        : 'No majors listed'
                                                    }
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center text-sm text-gray-900">
                                            <FaGlobe className="text-gray-400 mr-2" />
                                            {university.country || 'Unknown'}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center text-sm text-gray-900">
                                            <FaGlobe className="text-blue-400 mr-2" />
                                            {university.region || 'Unknown'}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center text-sm text-gray-900">
                                            <FaTrophy className="text-yellow-500 mr-2" />
                                            #{university.ranking || 'N/A'}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center text-sm text-gray-900">
                                            <FaDollarSign className="text-green-500 mr-1" />
                                            {formatCurrency(university.tuitionFee)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <FaGraduationCap className="text-purple-500 mr-2" />
                                            <span className={`px-2 py-1 text-xs rounded-full ${
                                                university.scholarships && university.scholarships.length > 0
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-gray-100 text-gray-800'
                                            }`}>
                                                {university.scholarships && university.scholarships.length > 0
                                                    ? `${university.scholarships.length} Available`
                                                    : 'None'
                                                }
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">
                                            {university.programs && university.programs.length > 0
                                                ? university.programs.slice(0, 2).join(', ') +
                                                (university.programs.length > 2 ? '...' : '')
                                                : 'No programs'
                                            }
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => handleEditUniversity(university)}
                                                className="text-blue-600 hover:text-blue-900 p-1 rounded"
                                                title="Edit"
                                            >
                                                <FaEdit />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteUniversity(university.id)}
                                                className={`p-2 rounded transition-colors ${
                                                    deleteConfirm === university.id
                                                        ? 'text-white bg-red-600 hover:bg-red-700'
                                                        : 'text-red-600 hover:text-red-900 hover:bg-red-50'
                                                }`}
                                                title={deleteConfirm === university.id ? 'Click again to confirm deletion' : 'Delete university'}
                                            >
                                                <FaTrash />
                                                {deleteConfirm === university.id && (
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
                {filteredUniversities.length > ITEMS_PER_PAGE && (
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

                {/* CSV Upload Modal */}
                <CSVUploader
                    isOpen={isCSVModalOpen}
                    onClose={() => setIsCSVModalOpen(false)}
                    collectionName="universities"
                    title="Upload Universities CSV"
                    expectedFields={['name', 'country']}
                    onUploadComplete={() => {
                        setIsCSVModalOpen(false);
                        loadUniversities(); // Reload the universities list
                    }}
                />
            </div>
            
            {/* University Modal - Outside container for proper fullscreen popup */}
            <ErrorBoundary>
                <UniversityModal
                    isOpen={isModalOpen}
                    onClose={() => {
                        setIsModalOpen(false);
                        setSelectedUniversity(null);
                    }}
                    university={selectedUniversity}
                    onSave={handleSaveUniversity}
                />
            </ErrorBoundary>
        </>
    );
};

export default ManageUniversities;