import { useState, useEffect } from 'react';
import { FaTimes, FaImage, FaEdit, FaCheck } from 'react-icons/fa';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

const UniversityModal = ({ isOpen, onClose, university, onSave }) => {
    const [formData, setFormData] = useState({
        name: '',
        country: '',
        majors: [],
        programs: [],
        ranking: '',
        requirements: [], // Ubah dari string menjadi array
        tuitionFee: '',
        description: '',
        image: '',
        webAddress: ''
    });

    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);

    // Data from metadata collections
    const [countries, setCountries] = useState([]);
    const [availableMajors, setAvailableMajors] = useState([]);
    const [availablePrograms, setAvailablePrograms] = useState([]);
    const [availableRequirements, setAvailableRequirements] = useState([]);
    const [loadingMetadata, setLoadingMetadata] = useState(true);

    // State untuk requirement yang sedang dipilih
    const [currentRequirement, setCurrentRequirement] = useState('');
    const [requirementValue, setRequirementValue] = useState('');

    // State untuk major yang sedang dipilih
    const [currentMajor, setCurrentMajor] = useState('');
    const [majorRanking, setMajorRanking] = useState('');
    
    // State untuk edit major
    const [editingMajorIndex, setEditingMajorIndex] = useState(-1);
    const [editMajorRanking, setEditMajorRanking] = useState('');

    useEffect(() => {
        if (isOpen) {
            loadMetadata();
        }
    }, [isOpen]);

    const loadMetadata = async () => {
        setLoadingMetadata(true);
        try {
            // Load countries from metadata - mengakses field list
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

            // Load majors from metadata - mengakses field list
            try {
                const majorsDoc = await getDoc(doc(db, 'metadata', 'majors'));
                if (majorsDoc.exists()) {
                    const majorsData = majorsDoc.data();
                    setAvailableMajors(majorsData.list || []);
                    console.log('Majors loaded:', majorsData.list);
                } else {
                    console.log('Majors document not found');
                    setAvailableMajors([]);
                }
            } catch (error) {
                console.error('Error loading majors:', error);
                setAvailableMajors([]);
            }

            // Load programs from metadata - mengakses field list
            try {
                const programsDoc = await getDoc(doc(db, 'metadata', 'programs'));
                if (programsDoc.exists()) {
                    const programsData = programsDoc.data();
                    setAvailablePrograms(programsData.list || []);
                } else {
                    console.log('Programs document not found');
                    setAvailablePrograms([]);
                }
            } catch (error) {
                console.error('Error loading programs:', error);
                setAvailablePrograms([]);
            }

            // Load requirements from metadata - mengakses field list
            try {
                const requirementsDoc = await getDoc(doc(db, 'metadata', 'requirements'));
                if (requirementsDoc.exists()) {
                    const requirementsData = requirementsDoc.data();
                    setAvailableRequirements(requirementsData.list || []);
                } else {
                    console.log('Requirements document not found');
                    setAvailableRequirements([]);
                }
            } catch (error) {
                console.error('Error loading requirements:', error);
                setAvailableRequirements([]);
            }

        } catch (error) {
            console.error('Error loading metadata:', error);
        } finally {
            setLoadingMetadata(false);
        }
    };

    useEffect(() => {
        if (university) {
            // Handle majors - convert from old format to new format if needed
            let majorsData = [];
            if (university.majors) {
                if (Array.isArray(university.majors)) {
                    // Check if it's new format (array of objects) or old format (array of strings)
                    if (university.majors.length > 0 && typeof university.majors[0] === 'object') {
                        // New format: array of {majorName, majorRanking}
                        majorsData = university.majors;
                    } else {
                        // Old format: array of strings, convert to new format with default ranking
                        majorsData = university.majors.map(major => ({
                            majorName: major,
                            majorRanking: 0 // Default ranking
                        }));
                    }
                }
            }

            setFormData({
                name: university.name || '',
                country: university.country || '',
                majors: majorsData,
                programs: university.programs || [],
                ranking: university.ranking || '',
                requirements: Array.isArray(university.requirements) ? university.requirements :
                    (university.requirements ? [university.requirements] : []), // Handle backward compatibility
                tuitionFee: university.tuitionFee || '',
                description: university.description || '',
                image: typeof university.image === 'string' ? university.image : (university.image?.url || ''),
                webAddress: university.webAddress || ''
            });

            setCurrentRequirement('');
            setRequirementValue('');
            setCurrentMajor('');
            setMajorRanking('');
            setEditingMajorIndex(-1);
            setEditMajorRanking('');
        } else {
            setFormData({
                name: '',
                country: '',
                majors: [],
                programs: [],
                ranking: '',
                requirements: [],
                tuitionFee: '',
                description: '',
                image: '',
                webAddress: ''
            });
            setCurrentRequirement('');
            setRequirementValue('');
            setCurrentMajor('');
            setMajorRanking('');
            setEditingMajorIndex(-1);
            setEditMajorRanking('');
        }
        setErrors({});
    }, [university, isOpen]);

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) newErrors.name = 'University name is required';
        if (!formData.country.trim()) newErrors.country = 'Country is required';
        if (formData.majors.length === 0) newErrors.majors = 'At least one major is required';
        if (formData.programs.length === 0) newErrors.programs = 'At least one program is required';
        if (!formData.ranking || formData.ranking < 1) newErrors.ranking = 'Valid ranking is required';
        if (!formData.tuitionFee || formData.tuitionFee < 0) newErrors.tuitionFee = 'Valid tuition fee is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';
        if (formData.requirements.length === 0) newErrors.requirements = 'At least one admission requirement is required';

        if (formData.image && formData.image.trim()) {
            try {
                new URL(formData.image);
            } catch {
                newErrors.image = 'Please enter a valid image URL';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));

        if (errors[field]) {
            setErrors(prev => ({
                ...prev,
                [field]: undefined
            }));
        }
    };

    const handleDropdownSelect = (field, value) => {
        // For programs field only, store as array
        if (field === 'programs') {
            setFormData(prev => ({
                ...prev,
                [field]: prev[field].includes(value)
                    ? prev[field].filter(item => item !== value)
                    : [...prev[field], value]
            }));
        }
    };

    // Fungsi untuk menambahkan requirement
    const addRequirement = () => {
        if (currentRequirement && requirementValue.trim()) {
            const newRequirement = `${currentRequirement}: ${requirementValue.trim()}`;

            setFormData(prev => ({
                ...prev,
                requirements: [...prev.requirements, newRequirement]
            }));

            // Reset inputs
            setCurrentRequirement('');
            setRequirementValue('');
        }
    };

    // Fungsi untuk menghapus requirement
    const removeRequirement = (index) => {
        setFormData(prev => ({
            ...prev,
            requirements: prev.requirements.filter((_, i) => i !== index)
        }));
    };

    // Fungsi untuk mendapatkan requirement types yang sudah dipilih
    const getUsedRequirementTypes = () => {
        return formData.requirements.map(req => req.split(':')[0].trim());
    };

    // Fungsi untuk menambahkan major dengan ranking
    const addMajor = () => {
        if (currentMajor && majorRanking.trim()) {
            const rankingValue = parseInt(majorRanking);
            
            // Validate ranking
            if (isNaN(rankingValue) || rankingValue < 1) {
                setErrors(prev => ({
                    ...prev,
                    majors: 'Please enter a valid ranking (number greater than 0)'
                }));
                return;
            }

            const newMajor = {
                majorName: currentMajor,
                majorRanking: rankingValue
            };

            // Check if major already exists
            const majorExists = formData.majors.some(major => major.majorName === currentMajor);
            if (!majorExists) {
                setFormData(prev => ({
                    ...prev,
                    majors: [...prev.majors, newMajor]
                }));

                // Clear any previous errors
                if (errors.majors) {
                    setErrors(prev => ({
                        ...prev,
                        majors: undefined
                    }));
                }

                // Reset inputs
                setCurrentMajor('');
                setMajorRanking('');
            } else {
                setErrors(prev => ({
                    ...prev,
                    majors: 'This major has already been added'
                }));
            }
        }
    };

    const removeMajor = (index) => {
        setFormData(prev => ({
            ...prev,
            majors: prev.majors.filter((_, i) => i !== index)
        }));
    };

    // Fungsi untuk memulai edit major
    const startEditMajor = (index) => {
        setEditingMajorIndex(index);
        setEditMajorRanking(formData.majors[index].majorRanking.toString());
    };

    // Fungsi untuk menyimpan edit major
    const saveEditMajor = () => {
        const rankingValue = parseInt(editMajorRanking);
        
        // Validate ranking
        if (isNaN(rankingValue) || rankingValue < 1) {
            setErrors(prev => ({
                ...prev,
                majors: 'Please enter a valid ranking (number greater than 0)'
            }));
            return;
        }

        setFormData(prev => ({
            ...prev,
            majors: prev.majors.map((major, index) => 
                index === editingMajorIndex 
                    ? { ...major, majorRanking: rankingValue }
                    : major
            )
        }));

        // Clear edit state
        setEditingMajorIndex(-1);
        setEditMajorRanking('');
        
        // Clear any previous errors
        if (errors.majors) {
            setErrors(prev => ({
                ...prev,
                majors: undefined
            }));
        }
    };

    // Fungsi untuk membatalkan edit major
    const cancelEditMajor = () => {
        setEditingMajorIndex(-1);
        setEditMajorRanking('');
    };

    const removeProgram = (index) => {
        setFormData(prev => ({
            ...prev,
            programs: prev.programs.filter((_, i) => i !== index)
        }));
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
            console.log('Starting to save university...', formData);

            // Convert requirements array back to string for backward compatibility if needed
            const dataToSave = {
                ...formData,
                // Keep as array for new format, or convert to string if your backend expects string
                requirements: formData.requirements // Keep as array
            };

            await onSave(dataToSave);
            clearTimeout(timeoutId);
            console.log('University saved successfully');
            onClose();
        } catch (error) {
            clearTimeout(timeoutId);
            console.error('Error saving university:', error);

            if (error.code === 'permission-denied') {
                setErrors({ general: 'Permission denied: Unable to save university' });
            } else {
                setErrors({ general: error.message || 'Failed to save university. Please try again.' });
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
                            {university ? 'Edit University' : 'Add New University'}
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
                            Debug: Countries: {countries.length}, Majors: {availableMajors.length}, Programs: {availablePrograms.length}, Requirements: {availableRequirements.length}
                        </div>
                    )}

                    {/* Image URL Section */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            University Image URL
                        </label>
                        <div className="flex items-start gap-4">
                            {formData.image ? (
                                <div className="relative">
                                    <img
                                        src={formData.image}
                                        alt="University Preview"
                                        className="w-32 h-32 object-cover rounded-lg border border-gray-300"
                                        onError={(e) => {
                                            e.target.style.display = 'none';
                                        }}
                                    />
                                </div>
                            ) : (
                                <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                                    <FaImage className="text-gray-400 text-2xl" />
                                </div>
                            )}

                            <div className="flex-1">
                                <input
                                    type="url"
                                    placeholder="https://example.com/image.jpg"
                                    value={formData.image}
                                    onChange={(e) => handleInputChange('image', e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                                {errors.image && (
                                    <p className="text-sm text-red-600 mt-1">{errors.image}</p>
                                )}
                                <p className="text-sm text-gray-500 mt-2">
                                    Enter a direct URL to the university image
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Basic Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                University Name *
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => handleInputChange('name', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Enter university name"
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

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                World Ranking
                            </label>
                            <input
                                type="number"
                                value={formData.ranking}
                                onChange={(e) => handleInputChange('ranking', parseInt(e.target.value) || '')}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Enter world ranking"
                                min="1"
                            />
                            {errors.ranking && (
                                <p className="text-sm text-red-600 mt-1">{errors.ranking}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Tuition Fee (USD)
                            </label>
                            <input
                                type="number"
                                value={formData.tuitionFee}
                                onChange={(e) => handleInputChange('tuitionFee', parseInt(e.target.value) || '')}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Enter tuition fee"
                                min="0"
                            />
                            {errors.tuitionFee && (
                                <p className="text-sm text-red-600 mt-1">{errors.tuitionFee}</p>
                            )}
                        </div>
                    </div>

                    {/* Admission Requirements */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Admission Requirements *
                        </label>

                        <div className="space-y-4">
                            {/* Form untuk menambah requirement baru */}
                            <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                                <h4 className="text-sm font-medium text-gray-700 mb-3">Add New Requirement</h4>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    {/* Dropdown untuk memilih requirement type */}
                                    <select
                                        value={currentRequirement}
                                        onChange={(e) => setCurrentRequirement(e.target.value)}
                                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="">Select Requirement Type</option>
                                        {availableRequirements
                                            .filter(req => !getUsedRequirementTypes().includes(req)) // Filter yang sudah dipilih
                                            .map((requirement, index) => (
                                                <option key={index} value={requirement}>
                                                    {requirement}
                                                </option>
                                            ))
                                        }
                                    </select>

                                    {/* Input untuk nilai requirement */}
                                    <input
                                        type="text"
                                        placeholder="e.g., minimal 6.5, above 80, etc."
                                        value={requirementValue}
                                        onChange={(e) => setRequirementValue(e.target.value)}
                                        disabled={!currentRequirement}
                                        onKeyPress={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                addRequirement();
                                            }
                                        }}
                                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                                    />

                                    {/* Tombol Add */}
                                    <button
                                        type="button"
                                        onClick={addRequirement}
                                        disabled={!currentRequirement || !requirementValue.trim()}
                                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                                    >
                                        Add Requirement
                                    </button>
                                </div>

                                <p className="text-xs text-gray-500 mt-2">
                                    Select a requirement type and enter its value, then click "Add Requirement"
                                </p>
                            </div>

                            {/* List requirements yang sudah ditambahkan */}
                            {formData.requirements.length > 0 && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Added Requirements:
                                    </label>
                                    <div className="space-y-2">
                                        {formData.requirements.map((requirement, index) => (
                                            <div
                                                key={index}
                                                className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg"
                                            >
                                                <span className="text-sm font-medium text-green-800">
                                                    {requirement}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => removeRequirement(index)}
                                                    className="text-green-600 hover:text-green-800 ml-2"
                                                    title="Remove requirement"
                                                >
                                                    <FaTimes className="text-sm" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Summary display */}
                                    <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                        <div className="text-sm font-medium text-blue-700 mb-1">
                                            Requirements Summary:
                                        </div>
                                        <div className="text-sm text-blue-600">
                                            {formData.requirements.join(', ')}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Pesan jika belum ada requirements */}
                            {formData.requirements.length === 0 && (
                                <div className="text-center py-4 text-gray-500 text-sm">
                                    No admission requirements added yet. Please add at least one requirement.
                                </div>
                            )}
                        </div>

                        {errors.requirements && (
                            <p className="text-sm text-red-600 mt-1">{errors.requirements}</p>
                        )}
                    </div>

                    {/* Majors */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Available Majors *
                        </label>

                        <div className="space-y-4">
                            {/* Form untuk menambah major baru */}
                            <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                                <h4 className="text-sm font-medium text-gray-700 mb-3">Add New Major</h4>

                                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                                    {/* Dropdown untuk memilih major */}
                                    <select
                                        value={currentMajor}
                                        onChange={(e) => setCurrentMajor(e.target.value)}
                                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="">Select Major</option>
                                        {availableMajors
                                            .filter(major => !formData.majors.some(m => m.majorName === major))
                                            .map((major, index) => (
                                                <option key={index} value={major}>
                                                    {major}
                                                </option>
                                            ))
                                        }
                                    </select>

                                    {/* Input untuk ranking major */}
                                    <input
                                        type="number"
                                        placeholder="Major ranking"
                                        value={majorRanking}
                                        onChange={(e) => setMajorRanking(e.target.value)}
                                        disabled={!currentMajor}
                                        min="1"
                                        onKeyPress={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                addMajor();
                                            }
                                        }}
                                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                                    />

                                    {/* Tombol Add */}
                                    <button
                                        type="button"
                                        onClick={addMajor}
                                        disabled={!currentMajor || !majorRanking.trim()}
                                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                                    >
                                        Add Major
                                    </button>

                                    <div className="text-xs text-gray-500">
                                        Select a major and enter its ranking
                                    </div>
                                </div>
                            </div>

                            {/* List majors yang sudah ditambahkan */}
                            {formData.majors.length > 0 && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Added Majors:
                                    </label>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {formData.majors.map((major, index) => (
                                            <div
                                                key={index}
                                                className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg"
                                            >
                                                <div className="flex-1">
                                                    <div className="text-sm font-medium text-green-800">
                                                        {major.majorName}
                                                    </div>
                                                    {editingMajorIndex === index ? (
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <input
                                                                type="number"
                                                                value={editMajorRanking}
                                                                onChange={(e) => setEditMajorRanking(e.target.value)}
                                                                className="w-20 px-2 py-1 text-xs border border-green-300 rounded focus:ring-1 focus:ring-green-500 focus:border-green-500"
                                                                placeholder="Rank"
                                                                min="1"
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={saveEditMajor}
                                                                className="text-green-600 hover:text-green-800"
                                                                title="Save ranking"
                                                            >
                                                                <FaCheck className="text-xs" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={cancelEditMajor}
                                                                className="text-red-600 hover:text-red-800"
                                                                title="Cancel edit"
                                                            >
                                                                <FaTimes className="text-xs" />
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div className="text-xs text-green-600">
                                                            Ranking: #{major.majorRanking}
                                                        </div>
                                                    )}
                                                </div>
                                                {editingMajorIndex !== index && (
                                                    <div className="flex items-center gap-1 ml-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => startEditMajor(index)}
                                                            className="text-blue-600 hover:text-blue-800"
                                                            title="Edit ranking"
                                                        >
                                                            <FaEdit className="text-sm" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeMajor(index)}
                                                            className="text-green-600 hover:text-green-800"
                                                            title="Remove major"
                                                        >
                                                            <FaTimes className="text-sm" />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Pesan jika belum ada majors */}
                            {formData.majors.length === 0 && (
                                <div className="text-center py-4 text-gray-500 text-sm">
                                    No majors added yet. Please add at least one major.
                                </div>
                            )}
                        </div>

                        {errors.majors && (
                            <p className="text-sm text-red-600 mt-1">{errors.majors}</p>
                        )}
                    </div>

                    {/* Programs */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Available Programs *
                        </label>
                        <select
                            onChange={(e) => {
                                if (e.target.value) {
                                    handleDropdownSelect('programs', e.target.value);
                                    e.target.value = ''; // Reset dropdown
                                }
                            }}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">Select Programs</option>
                            {availablePrograms
                                .filter(program => !formData.programs.includes(program))
                                .map((program, index) => (
                                    <option key={index} value={program}>
                                        {program}
                                    </option>
                                ))
                            }
                        </select>

                        {/* Selected Programs */}
                        {formData.programs.length > 0 && (
                            <div className="mt-3">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Selected Programs:
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {formData.programs.map((program, index) => (
                                        <span
                                            key={index}
                                            className="inline-flex items-center px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm"
                                        >
                                            {program}
                                            <button
                                                type="button"
                                                onClick={() => removeProgram(index)}
                                                className="ml-2 text-purple-600 hover:text-purple-800"
                                            >
                                                <FaTimes className="text-xs" />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                        {errors.programs && (
                            <p className="text-sm text-red-600 mt-1">{errors.programs}</p>
                        )}
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            University Description *
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => handleInputChange('description', e.target.value)}
                            rows="4"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter university description"
                        />
                        {errors.description && (
                            <p className="text-sm text-red-600 mt-1">{errors.description}</p>
                        )}
                    </div>

                    {/* Web Address */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            University Web Address
                        </label>
                        <input
                            type="url"
                            value={formData.webAddress}
                            onChange={(e) => handleInputChange('webAddress', e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="https://www.university.edu"
                        />
                        {errors.webAddress && (
                            <p className="text-sm text-red-600 mt-1">{errors.webAddress}</p>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-4 pt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-gray-500"
                            disabled={isLoading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Saving...' : (university ? 'Update University' : 'Add University')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UniversityModal;