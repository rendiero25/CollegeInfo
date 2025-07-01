import { useState, useEffect } from 'react';
import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc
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
    FaTag
} from 'react-icons/fa';

const ManageScholarships = () => {
    const [scholarships, setScholarships] = useState([]);
    const [filteredScholarships, setFilteredScholarships] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedScholarship, setSelectedScholarship] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [countryFilter, setCountryFilter] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    useEffect(() => {
        loadScholarships();
    }, []);

    useEffect(() => {
        filterScholarships();
    }, [scholarships, searchTerm, countryFilter, typeFilter]);

    const loadScholarships = async () => {
        setLoading(true);
        setError('');

        try {
            const scholarshipsCollection = collection(db, 'scholarships');
            const snapshot = await getDocs(scholarshipsCollection);

            const scholarshipsList = snapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    ...data,
                    // Ensure all required fields have default values
                    name: data.name || '',
                    country: data.country || '',
                    description: data.description || '',
                    eligibility: data.eligibility || [],
                    link: data.link || '',
                    type: data.type || ''
                };
            });

            setScholarships(scholarshipsList);
        } catch (err) {
            console.error('Error loading scholarships:', err);
            setError('Failed to load scholarships. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const filterScholarships = () => {
        let filtered = [...scholarships];

        // Search by name, country, or description
        if (searchTerm) {
            filtered = filtered.filter(scholarship =>
                (scholarship.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (scholarship.country || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (scholarship.description || '').toLowerCase().includes(searchTerm.toLowerCase())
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

        setFilteredScholarships(filtered);
    };

    const handleSaveScholarship = async (scholarshipData) => {
        console.log('handleSaveScholarship called with:', { scholarshipData });
        setError('');

        try {
            const finalData = {
                ...scholarshipData,
                updatedAt: new Date(),
                // Ensure all fields have proper defaults
                eligibility: scholarshipData.eligibility || []
            };

            console.log('Final data to save:', finalData);

            if (selectedScholarship) {
                // Update existing scholarship
                console.log('Updating scholarship:', selectedScholarship.id);
                const scholarshipDoc = doc(db, 'scholarships', selectedScholarship.id);
                await updateDoc(scholarshipDoc, finalData);
                console.log('Scholarship updated successfully');
            } else {
                // Add new scholarship
                console.log('Adding new scholarship...');
                finalData.createdAt = new Date();
                const docRef = await addDoc(collection(db, 'scholarships'), finalData);
                console.log('Scholarship added successfully with ID:', docRef.id);
            }

            // Reload scholarships
            console.log('Reloading scholarships...');
            await loadScholarships();
            console.log('Scholarships reloaded');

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
        setSelectedScholarship(scholarship);
        setIsModalOpen(true);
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
            console.log('Deleting scholarship document...');
            await deleteDoc(doc(db, 'scholarships', scholarshipId));
            console.log('Scholarship deleted successfully');

            console.log('Reloading scholarships...');
            await loadScholarships();
            console.log('Scholarships reloaded');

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

    const truncateText = (text, maxLength = 100) => {
        if (!text || text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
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
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                </div>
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
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Scholarship Name
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Country
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Type
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Description
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Eligibility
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
                        {filteredScholarships.map((scholarship) => (
                            <tr key={scholarship.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">
                                        {scholarship.name || 'Unnamed Scholarship'}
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
                                    <div className="text-sm text-gray-900 max-w-xs">
                                        {truncateText(scholarship.description)}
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