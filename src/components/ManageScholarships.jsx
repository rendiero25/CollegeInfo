
import { useState, useEffect, useCallback } from 'react';
import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    arrayRemove,
    arrayUnion
} from 'firebase/firestore';
import { db } from '../firebase/config';
import ScholarshipModal from './ScholarshipsModal.jsx';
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
    FaSortDown
} from 'react-icons/fa';

const ManageScholarships = () => {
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

    // Sorting states
    const [sortConfig, setSortConfig] = useState({
        key: null,
        direction: 'asc'
    });

    const ITEMS_PER_PAGE = 10;

    // Define callback functions first
    const updateDisplayedScholarships = useCallback(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        setDisplayedScholarships(filteredScholarships.slice(startIndex, endIndex));
    }, [filteredScholarships, currentPage]);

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

    const filterAndSortScholarships = useCallback(() => {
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
        }

        // Filter by country
        if (countryFilter) {
            filtered = filtered.filter(scholarship => scholarship.country === countryFilter);
        }

        // Filter by type
        if (typeFilter) {
            filtered = filtered.filter(scholarship => scholarship.type === typeFilter);
        }

        // Filter by university
        if (universityFilter) {
            filtered = filtered.filter(scholarship => scholarship.university === universityFilter);
        }

        // Apply sorting
        const sorted = sortData(filtered, sortConfig);

        setFilteredScholarships(sorted);
        setCurrentPage(1); // Reset to first page when filters or sorting change
    }, [scholarships, searchTerm, countryFilter, typeFilter, universityFilter, sortConfig, sortData]);

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        filterAndSortScholarships();
    }, [scholarships, searchTerm, countryFilter, typeFilter, universityFilter, sortConfig, filterAndSortScholarships]);

    useEffect(() => {
        updateDisplayedScholarships();
    }, [filteredScholarships, currentPage, updateDisplayedScholarships]);

    const loadData = async () => {
        setLoading(true);
        setError('');

        try {
            // Load scholarships
            const scholarshipsCollection = collection(db, 'scholarships');
            const scholarshipsSnapshot = await getDocs(scholarshipsCollection);

            // Load universities
            const universitiesCollection = collection(db, 'universities');
            const universitiesSnapshot = await getDocs(universitiesCollection);

            const universitiesData = universitiesSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setUniversities(universitiesData);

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
                    const universityData = universitiesData.find(uni => uni.id === firstUniversity.universityId);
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
                    const university = universitiesData.find(uni => uni.id === data.university);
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

            setScholarships(scholarshipsList);
            setCurrentPage(1); // Reset to first page when data is loaded
        } catch (err) {
            console.error('Error loading data:', err);
            setError('Failed to load data. Please try again.');
        } finally {
            setLoading(false);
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

    const handleSaveScholarship = async (scholarshipData) => {
        console.log('handleSaveScholarship called with:', { scholarshipData });
        setError('');

        try {
            if (selectedScholarship) {
                // ===== EDIT MODE: MERGE UNIVERSITIES INSTEAD OF OVERWRITE =====
                console.log('=== EDIT MODE: MERGING UNIVERSITIES ===');
                console.log('Original scholarship universities:', selectedScholarship.universities?.length || 0);
                console.log('New universities to add:', scholarshipData.universities?.length || 0);
                
                // Get existing universities from database
                const existingUniversities = selectedScholarship.universities || [];
                const newUniversities = scholarshipData.universities || [];
                
                // Merge universities - append new ones to existing ones
                const mergedUniversities = [...existingUniversities];
                
                // Add new universities (avoid duplicates by checking universityId)
                for (const newUni of newUniversities) {
                    const existingIndex = mergedUniversities.findIndex(
                        existing => existing.universityId === newUni.universityId
                    );
                    
                    if (existingIndex >= 0) {
                        // University exists, merge majors
                        const existingMajors = mergedUniversities[existingIndex].majors || [];
                        const newMajors = newUni.majors || [];
                        const allMajors = [...existingMajors];
                        
                        // Add new majors (avoid duplicates)
                        for (const major of newMajors) {
                            if (!allMajors.includes(major)) {
                                allMajors.push(major);
                            }
                        }
                        
                        mergedUniversities[existingIndex] = {
                            ...mergedUniversities[existingIndex],
                            majors: allMajors
                        };
                        
                        console.log(`Merged majors for university ${newUni.universityName}: ${allMajors.length} total majors`);
                    } else {
                        // New university, add it
                        mergedUniversities.push(newUni);
                        console.log(`Added new university: ${newUni.universityName} with ${newUni.majors?.length || 0} majors`);
                    }
                }
                
                console.log('Final merged universities count:', mergedUniversities.length);
                console.log('Merged universities:', mergedUniversities.map(u => `${u.universityName} (${u.majors?.length || 0} majors)`));
                
                const finalData = {
                    ...scholarshipData,
                    universities: mergedUniversities, // Use merged universities
                    updatedAt: new Date(),
                    eligibility: scholarshipData.eligibility || []
                };

                console.log('Final data to save (edit mode):', finalData);
                console.log('Universities being saved:', finalData.universities.length);

                // Update existing scholarship with merged data
                console.log('Updating scholarship:', selectedScholarship.id);
                const scholarshipDoc = doc(db, 'scholarships', selectedScholarship.id);
                await updateDoc(scholarshipDoc, finalData);

                // Remove old scholarship name from previous universities if changed
                if (selectedScholarship.universities && Array.isArray(selectedScholarship.universities)) {
                    // Remove from all old universities
                    for (const oldUni of selectedScholarship.universities) {
                        try {
                            const oldUniversityRef = doc(db, 'universities', oldUni.universityId);
                            await updateDoc(oldUniversityRef, {
                                scholarships: arrayRemove(selectedScholarship.name)
                            });
                        } catch (error) {
                            console.error(`Error removing scholarship from old university ${oldUni.universityName}:`, error);
                        }
                    }
                } else if (selectedScholarship.university) {
                    // Handle old format
                    try {
                        const oldUniversityRef = doc(db, 'universities', selectedScholarship.university);
                        await updateDoc(oldUniversityRef, {
                            scholarships: arrayRemove(selectedScholarship.name)
                        });
                    } catch (error) {
                        console.error('Error removing scholarship from old university:', error);
                    }
                }

                console.log('Scholarship updated successfully with merged universities');
            } else {
                // ===== CREATE MODE: NORMAL FLOW =====
                const finalData = {
                    ...scholarshipData,
                    updatedAt: new Date(),
                    createdAt: new Date(),
                    // Ensure all fields have proper defaults
                    eligibility: scholarshipData.eligibility || [],
                    universities: scholarshipData.universities || [] // New format
                };

                console.log('Adding new scholarship...');
                console.log('Final data to save (create mode):', finalData);
                const docRef = await addDoc(collection(db, 'scholarships'), finalData);
                console.log('Scholarship added successfully with ID:', docRef.id);
            }

            // Add scholarship to new universities
            if (scholarshipData.universities && Array.isArray(scholarshipData.universities)) {
                for (const university of scholarshipData.universities) {
                    try {
                        const universityRef = doc(db, 'universities', university.universityId);
                        await updateDoc(universityRef, {
                            scholarships: arrayUnion(scholarshipData.name)
                        });
                        console.log(`Added scholarship to university ${university.universityName}`);
                    } catch (error) {
                        console.error(`Error adding scholarship to university ${university.universityName}:`, error);
                    }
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
            console.error('Error details:', {
                code: err.code,
                message: err.message,
                stack: err.stack
            });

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

            console.log('Deleting scholarship document...');
            await deleteDoc(doc(db, 'scholarships', scholarshipId));
            console.log('Scholarship deleted successfully');

            // Remove scholarship from all associated universities
            if (scholarshipToDelete) {
                if (scholarshipToDelete.universities && Array.isArray(scholarshipToDelete.universities)) {
                    // New format: multiple universities
                    for (const university of scholarshipToDelete.universities) {
                        try {
                            const universityRef = doc(db, 'universities', university.universityId);
                            await updateDoc(universityRef, {
                                scholarships: arrayRemove(scholarshipToDelete.name)
                            });
                            console.log(`Removed scholarship from university ${university.universityName}`);
                        } catch (error) {
                            console.error(`Error removing scholarship from university ${university.universityName}:`, error);
                        }
                    }
                } else if (scholarshipToDelete.university) {
                    // Old format: single university
                    try {
                        const universityRef = doc(db, 'universities', scholarshipToDelete.university);
                        await updateDoc(universityRef, {
                            scholarships: arrayRemove(scholarshipToDelete.name)
                        });
                        console.log('Removed scholarship from university');
                    } catch (error) {
                        console.error('Error removing scholarship from university:', error);
                    }
                }
            }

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

    if (loading) {
        return (
            <div className="bg-white p-6 rounded-3xl border border-gray-200">
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto bg-white rounded-3xl border border-gray-200">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center mb-6">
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

            {/* Error Message */}
            {error && (
                <div className="mx-6 mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                    {error}
                </div>
            )}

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
            <ScholarshipModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedScholarship(null);
                }}
                scholarship={selectedScholarship}
                onSave={handleSaveScholarship}
            />
        </div>
    );
};

export default ManageScholarships;