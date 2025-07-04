
import { useState, useEffect } from 'react';
import { FaTimes, FaPlus, FaTrash, FaUniversity, FaGraduationCap } from 'react-icons/fa';
import { doc, getDoc, getDocs, collection, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../firebase/config';

const ScholarshipModal = ({ isOpen, onClose, scholarship, onSave }) => {
    const [formData, setFormData] = useState({
        name: '',
        country: '',
        description: '',
        eligibility: [],
        link: '',
        type: '',
        university: '',
        majors: []
    });

    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);

    // Data from metadata collections
    const [countries, setCountries] = useState([]);
    const [scholarshipTypes, setScholarshipTypes] = useState([]);
    const [universities, setUniversities] = useState([]);
    const [availableMajors, setAvailableMajors] = useState([]);
    const [loadingMetadata, setLoadingMetadata] = useState(true);

    // State untuk eligibility yang sedang diinput
    const [newEligibility, setNewEligibility] = useState('');

    useEffect(() => {
        if (isOpen) {
            loadMetadata();
        }
    }, [isOpen]);

    const loadMetadata = async () => {
        setLoadingMetadata(true);
        try {
            // Load countries from metadata
            try {
                const countriesDoc = await getDoc(doc(db, 'metadata', 'countries'));
                if (countriesDoc.exists()) {
                    const countriesData = countriesDoc.data();
                    setCountries(countriesData.list || []);
                } else {
                    console.log('Countries document not found');
                    setCountries([]);
                }
            } catch (error) {
                console.error('Error loading countries:', error);
                setCountries([]);
            }

            // Load scholarship types from metadata
            try {
                const typesDoc = await getDoc(doc(db, 'metadata', 'scholarshipsType'));
                if (typesDoc.exists()) {
                    const typesData = typesDoc.data();
                    setScholarshipTypes(typesData.list || []);
                    console.log('Scholarship types loaded:', typesData.list);
                } else {
                    console.log('ScholarshipTypes document not found');
                    setScholarshipTypes([]);
                }
            } catch (error) {
                console.error('Error loading scholarship types:', error);
                setScholarshipTypes([]);
            }

            // Load universities from universities collection
            try {
                const universitiesSnapshot = await getDocs(collection(db, 'universities'));
                const universitiesData = universitiesSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setUniversities(universitiesData);
                console.log('Universities loaded:', universitiesData.length);
            } catch (error) {
                console.error('Error loading universities:', error);
                setUniversities([]);
            }

        } catch (error) {
            console.error('Error loading metadata:', error);
        } finally {
            setLoadingMetadata(false);
        }
    };

    // Load majors from selected university
    useEffect(() => {
        if (formData.university) {
            const selectedUniversity = universities.find(uni => uni.id === formData.university);
            if (selectedUniversity && selectedUniversity.majors) {
                setAvailableMajors(selectedUniversity.majors);
            } else {
                setAvailableMajors([]);
            }
        } else {
            setAvailableMajors([]);
        }
    }, [formData.university, universities]);

    useEffect(() => {
        if (scholarship) {
            setFormData({
                name: scholarship.name || '',
                country: scholarship.country || '',
                description: scholarship.description || '',
                eligibility: scholarship.eligibility || [],
                link: scholarship.link || '',
                type: scholarship.type || '',
                university: scholarship.university || '',
                majors: scholarship.majors || []
            });
            setNewEligibility('');
        } else {
            setFormData({
                name: '',
                country: '',
                description: '',
                eligibility: [],
                link: '',
                type: '',
                university: '',
                majors: []
            });
            setNewEligibility('');
        }
        setErrors({});
    }, [scholarship, isOpen]);

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) newErrors.name = 'Scholarship name is required';
        if (!formData.country.trim()) newErrors.country = 'Country is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';
        if (formData.eligibility.length === 0) newErrors.eligibility = 'At least one eligibility requirement is required';
        if (!formData.type.trim()) newErrors.type = 'Scholarship type is required';
        if (!formData.university.trim()) newErrors.university = 'University is required';
        if (formData.majors.length === 0) newErrors.majors = 'At least one major is required';

        if (formData.link && formData.link.trim()) {
            try {
                new URL(formData.link);
            } catch {
                newErrors.link = 'Please enter a valid URL';
            }
        } else {
            newErrors.link = 'Scholarship link is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));

        // Clear majors when university changes
        if (field === 'university') {
            setFormData(prev => ({
                ...prev,
                [field]: value,
                majors: [] // Reset majors when university changes
            }));
        }

        if (errors[field]) {
            setErrors(prev => ({
                ...prev,
                [field]: undefined
            }));
        }
    };

    const handleMajorSelect = (major) => {
        setFormData(prev => ({
            ...prev,
            majors: prev.majors.includes(major)
                ? prev.majors.filter(m => m !== major)
                : [...prev.majors, major]
        }));

        if (errors.majors) {
            setErrors(prev => ({
                ...prev,
                majors: undefined
            }));
        }
    };

    const removeMajor = (index) => {
        setFormData(prev => ({
            ...prev,
            majors: prev.majors.filter((_, i) => i !== index)
        }));
    };

    // Fungsi untuk menambahkan eligibility
    const addEligibility = () => {
        if (newEligibility.trim()) {
            setFormData(prev => ({
                ...prev,
                eligibility: [...prev.eligibility, newEligibility.trim()]
            }));
            setNewEligibility('');

            // Clear eligibility error if exists
            if (errors.eligibility) {
                setErrors(prev => ({
                    ...prev,
                    eligibility: undefined
                }));
            }
        }
    };

    // Fungsi untuk menghapus eligibility
    const removeEligibility = (index) => {
        setFormData(prev => ({
            ...prev,
            eligibility: prev.eligibility.filter((_, i) => i !== index)
        }));
    };

    // Handle Enter key untuk menambah eligibility
    const handleEligibilityKeyPress = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addEligibility();
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);

        const timeoutId = setTimeout(() => {
            setIsLoading(false);
            setErrors({ general: 'Save operation timed out. Please try again.' });
        }, 30000);

        try {
            console.log('Starting to save scholarship...', formData);

            // Save scholarship first
            const scholarshipData = await onSave(formData);

            // Update university's scholarships array
            if (formData.university) {
                try {
                    const universityRef = doc(db, 'universities', formData.university);
                    await updateDoc(universityRef, {
                        scholarships: arrayUnion(formData.name)
                    });
                    console.log('Updated university scholarships array');
                } catch (error) {
                    console.error('Error updating university scholarships:', error);
                    // Don't throw error here as scholarship is already saved
                }
            }

            clearTimeout(timeoutId);
            console.log('Scholarship saved successfully');
            onClose();
        } catch (error) {
            clearTimeout(timeoutId);
            console.error('Error saving scholarship:', error);

            if (error.code === 'permission-denied') {
                setErrors({ general: 'Permission denied: Unable to save scholarship' });
            } else {
                setErrors({ general: error.message || 'Failed to save scholarship. Please try again.' });
            }
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/80 bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white max-w-4xl w-full max-h-[90vh] overflow-y-auto rounded-3xl">
                <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-3xl">
                    <div className="flex justify-between items-center">
                        <h2 className="text-2xl font-bold text-gray-800">
                            {scholarship ? 'Edit Scholarship' : 'Add New Scholarship'}
                        </h2>
                        <button
                            onClick={onClose}
                            className="text-gray-500 hover:text-gray-700 text-2xl"
                            disabled={isLoading}
                        >
                            <FaTimes />
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* General Error Message */}
                    {errors.general && (
                        <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                            {errors.general}
                        </div>
                    )}

                    {/* Loading Metadata */}
                    {loadingMetadata && (
                        <div className="p-4 bg-blue-100 border border-blue-400 text-blue-700 rounded-lg">
                            Loading metadata...
                        </div>
                    )}

                    {/* Debug Info */}
                    {!loadingMetadata && (
                        <div className="p-2 bg-gray-100 text-xs text-gray-600 rounded">
                            Debug: Countries: {countries.length}, Scholarship Types: {scholarshipTypes.length}, Universities: {universities.length}
                        </div>
                    )}

                    {/* Basic Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Scholarship Name *
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => handleInputChange('name', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Enter scholarship name"
                                disabled={isLoading}
                            />
                            {errors.name && (
                                <p className="text-sm text-red-600 mt-1">{errors.name}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Country *
                            </label>
                            <select
                                value={formData.country}
                                onChange={(e) => handleInputChange('country', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                disabled={isLoading}
                            >
                                <option value="">Select Country</option>
                                {countries.map((country, index) => (
                                    <option key={index} value={country}>
                                        {country}
                                    </option>
                                ))}
                            </select>
                            {errors.country && (
                                <p className="text-sm text-red-600 mt-1">{errors.country}</p>
                            )}
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Scholarship Type *
                            </label>
                            <select
                                value={formData.type}
                                onChange={(e) => handleInputChange('type', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                disabled={isLoading}
                            >
                                <option value="">Select Scholarship Type</option>
                                {scholarshipTypes.map((type, index) => (
                                    <option key={index} value={type}>
                                        {type}
                                    </option>
                                ))}
                            </select>
                            {errors.type && (
                                <p className="text-sm text-red-600 mt-1">{errors.type}</p>
                            )}
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Scholarship Link *
                            </label>
                            <input
                                type="url"
                                value={formData.link}
                                onChange={(e) => handleInputChange('link', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="https://example.com/scholarship"
                                disabled={isLoading}
                            />
                            {errors.link && (
                                <p className="text-sm text-red-600 mt-1">{errors.link}</p>
                            )}
                        </div>
                    </div>

                    {/* University Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <FaUniversity className="inline mr-2" />
                            University *
                        </label>
                        <select
                            value={formData.university}
                            onChange={(e) => handleInputChange('university', e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            disabled={isLoading}
                        >
                            <option value="">Select University</option>
                            {universities.map((university) => (
                                <option key={university.id} value={university.id}>
                                    {university.name} - {university.country}
                                </option>
                            ))}
                        </select>
                        {errors.university && (
                            <p className="text-sm text-red-600 mt-1">{errors.university}</p>
                        )}
                    </div>

                    {/* Majors Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <FaGraduationCap className="inline mr-2" />
                            Available Majors *
                        </label>
                        {formData.university ? (
                            <>
                                <select
                                    onChange={(e) => {
                                        if (e.target.value) {
                                            handleMajorSelect(e.target.value);
                                            e.target.value = ''; // Reset dropdown
                                        }
                                    }}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    disabled={isLoading}
                                >
                                    <option value="">Select Majors</option>
                                    {availableMajors
                                        .filter(major => !formData.majors.includes(major))
                                        .map((major, index) => (
                                            <option key={index} value={major}>
                                                {major}
                                            </option>
                                        ))
                                    }
                                </select>

                                {/* Selected Majors */}
                                {formData.majors.length > 0 && (
                                    <div className="mt-3">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Selected Majors:
                                        </label>
                                        <div className="flex flex-wrap gap-2">
                                            {formData.majors.map((major, index) => (
                                                <span
                                                    key={index}
                                                    className="inline-flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                                                >
                                                    {major}
                                                    <button
                                                        type="button"
                                                        onClick={() => removeMajor(index)}
                                                        className="ml-2 text-green-600 hover:text-green-800"
                                                        disabled={isLoading}
                                                    >
                                                        <FaTimes className="text-xs" />
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="p-4 bg-gray-50 rounded-lg text-center text-gray-500">
                                Please select a university first to see available majors
                            </div>
                        )}
                        {errors.majors && (
                            <p className="text-sm text-red-600 mt-1">{errors.majors}</p>
                        )}
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Description *
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => handleInputChange('description', e.target.value)}
                            rows={4}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter scholarship description"
                            disabled={isLoading}
                        />
                        {errors.description && (
                            <p className="text-sm text-red-600 mt-1">{errors.description}</p>
                        )}
                    </div>

                    {/* Eligibility Requirements */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Eligibility Requirements *
                        </label>

                        <div className="space-y-4">
                            {/* Form untuk menambah eligibility baru */}
                            <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                                <h4 className="text-sm font-medium text-gray-700 mb-3">Add New Eligibility Requirement</h4>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={newEligibility}
                                        onChange={(e) => setNewEligibility(e.target.value)}
                                        onKeyPress={handleEligibilityKeyPress}
                                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Enter eligibility requirement"
                                        disabled={isLoading}
                                    />
                                    <button
                                        type="button"
                                        onClick={addEligibility}
                                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
                                        disabled={isLoading || !newEligibility.trim()}
                                    >
                                        <FaPlus className="text-sm" />
                                        Add
                                    </button>
                                </div>
                            </div>

                            {/* List eligibility yang sudah ditambahkan */}
                            {formData.eligibility.length > 0 && (
                                <div className="space-y-2">
                                    <h4 className="text-sm font-medium text-gray-700">Added Requirements:</h4>
                                    {formData.eligibility.map((eligibility, index) => (
                                        <div key={index} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg">
                                            <span className="text-sm text-gray-900">{eligibility}</span>
                                            <button
                                                type="button"
                                                onClick={() => removeEligibility(index)}
                                                className="text-red-500 hover:text-red-700 p-1"
                                                disabled={isLoading}
                                            >
                                                <FaTrash className="text-sm" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {errors.eligibility && (
                                <p className="text-sm text-red-600">{errors.eligibility}</p>
                            )}
                        </div>
                    </div>

                    {/* Submit Buttons */}
                    <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                            disabled={isLoading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            disabled={isLoading}
                        >
                            {isLoading && (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            )}
                            {isLoading ? 'Saving...' : (scholarship ? 'Update Scholarship' : 'Add Scholarship')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ScholarshipModal;