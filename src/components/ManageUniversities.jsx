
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
import UniversityModal from './UniversityModal';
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
    FaGraduationCap
} from 'react-icons/fa';

const ManageUniversities = () => {
    const [universities, setUniversities] = useState([]);
    const [filteredUniversities, setFilteredUniversities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedUniversity, setSelectedUniversity] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [countryFilter, setCountryFilter] = useState('');
    const [scholarshipFilter, setScholarshipFilter] = useState('');
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    useEffect(() => {
        loadUniversities();
    }, []);

    useEffect(() => {
        filterUniversities();
    }, [universities, searchTerm, countryFilter, scholarshipFilter]);

    const loadUniversities = async () => {
        setLoading(true);
        setError('');

        try {
            const universitiesCollection = collection(db, 'universities');
            const snapshot = await getDocs(universitiesCollection);

            const universitiesList = snapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    ...data,
                    // Ensure all required fields have default values
                    name: data.name || '',
                    country: data.country || '',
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

            setUniversities(universitiesList);
        } catch (err) {
            console.error('Error loading universities:', err);
            setError('Failed to load universities. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const filterUniversities = () => {
        let filtered = [...universities];

        // Search by name
        if (searchTerm) {
            filtered = filtered.filter(uni =>
                (uni.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (uni.country || '').toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Filter by country
        if (countryFilter) {
            filtered = filtered.filter(uni => uni.country === countryFilter);
        }

        // Filter by scholarship count
        if (scholarshipFilter) {
            if (scholarshipFilter === 'has-scholarships') {
                filtered = filtered.filter(uni => uni.scholarships && uni.scholarships.length > 0);
            } else if (scholarshipFilter === 'no-scholarships') {
                filtered = filtered.filter(uni => !uni.scholarships || uni.scholarships.length === 0);
            }
        }

        setFilteredUniversities(filtered);
    };

    const handleSaveUniversity = async (universityData) => {
        console.log('handleSaveUniversity called with:', { universityData });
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

            if (selectedUniversity) {
                // Update existing university
                console.log('Updating university:', selectedUniversity.id);
                const universityDoc = doc(db, 'universities', selectedUniversity.id);
                await updateDoc(universityDoc, finalData);
                console.log('University updated successfully');
            } else {
                // Add new university
                console.log('Adding new university...');
                finalData.createdAt = new Date();
                const docRef = await addDoc(collection(db, 'universities'), finalData);
                console.log('University added successfully with ID:', docRef.id);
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

    const formatCurrency = (amount) => {
        if (!amount || isNaN(amount)) return '$0';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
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
                            <FaUniversity className="text-black" />
                            Manage Universities
                        </h2>
                        <p className="text-gray mt-1">
                            Add, edit, and manage university information
                        </p>
                    </div>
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

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                        value={scholarshipFilter}
                        onChange={(e) => setScholarshipFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">All Scholarships</option>
                        <option value="has-scholarships">Has Scholarships</option>
                        <option value="no-scholarships">No Scholarships</option>
                    </select>
                </div>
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
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                University
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Country
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Ranking
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Tuition Fee
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Scholarships
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Programs
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                        {filteredUniversities.map((university) => (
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
                                                    ? university.majors.slice(0, 2).join(', ') +
                                                    (university.majors.length > 2 ? '...' : '')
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

            {/* University Modal */}
            <UniversityModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedUniversity(null);
                }}
                university={selectedUniversity}
                onSave={handleSaveUniversity}
            />
        </div>
    );
};

export default ManageUniversities;