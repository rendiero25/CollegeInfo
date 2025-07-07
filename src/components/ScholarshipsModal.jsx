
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
        universities: [] // Changed to array of {universityId, universityName, majors: []}
    });

    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);

    // Data from metadata collections
    const [countries, setCountries] = useState([]);
    const [scholarshipTypes, setScholarshipTypes] = useState([]);
    const [universities, setUniversities] = useState([]);
    const [loadingMetadata, setLoadingMetadata] = useState(true);

    // State untuk eligibility yang sedang diinput
    const [newEligibility, setNewEligibility] = useState('');

    // State untuk university dan major selection
    const [currentUniversity, setCurrentUniversity] = useState('');
    const [currentMajor, setCurrentMajor] = useState('');
    const [availableMajorsForCurrent, setAvailableMajorsForCurrent] = useState([]);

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

    // Load majors from selected current university
    useEffect(() => {
        if (currentUniversity) {
            const selectedUniversity = universities.find(uni => uni.id === currentUniversity);
            if (selectedUniversity && selectedUniversity.majors) {
                // Handle both old format (array of strings) and new format (array of objects)
                let majors = [];
                if (selectedUniversity.majors.length > 0) {
                    if (typeof selectedUniversity.majors[0] === 'object' && selectedUniversity.majors[0].majorName) {
                        // New format: array of {majorName, majorRanking}
                        majors = selectedUniversity.majors.map(major => major.majorName);
                    } else {
                        // Old format: array of strings
                        majors = selectedUniversity.majors;
                    }
                }
                setAvailableMajorsForCurrent(majors);
            } else {
                setAvailableMajorsForCurrent([]);
            }
        } else {
            setAvailableMajorsForCurrent([]);
        }
    }, [currentUniversity, universities]);

    useEffect(() => {
        if (scholarship) {
            // Convert old format to new format if needed
            let universities = [];
            if (scholarship.university && scholarship.majors) {
                // Old format: single university with majors array
                const universityData = universities.find(uni => uni.id === scholarship.university);
                universities = [{
                    universityId: scholarship.university,
                    universityName: universityData ? universityData.name : 'Unknown University',
                    majors: scholarship.majors || []
                }];
            } else if (scholarship.universities) {
                // New format: universities array
                universities = scholarship.universities;
            }

            setFormData({
                name: scholarship.name || '',
                country: scholarship.country || '',
                description: scholarship.description || '',
                eligibility: scholarship.eligibility || [],
                link: scholarship.link || '',
                type: scholarship.type || '',
                universities: universities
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
                universities: []
            });
            setNewEligibility('');
        }
        
        // Reset current selection
        setCurrentUniversity('');
        setCurrentMajor('');
        setAvailableMajorsForCurrent([]);
        setErrors({});
    }, [scholarship, isOpen, universities]);

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) newErrors.name = 'Scholarship name is required';
        if (!formData.country.trim()) newErrors.country = 'Country is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';
        if (formData.eligibility.length === 0) newErrors.eligibility = 'At least one eligibility requirement is required';
        if (!formData.type.trim()) newErrors.type = 'Scholarship type is required';
        if (formData.universities.length === 0) newErrors.universities = 'At least one university is required';

        // Validate that each university has at least one major
        for (const uni of formData.universities) {
            if (!uni.majors || uni.majors.length === 0) {
                newErrors.universities = 'Each university must have at least one major selected';
                break;
            }
        }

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

        if (errors[field]) {
            setErrors(prev => ({
                ...prev,
                [field]: undefined
            }));
        }
    };

    // Add university with major
    const addUniversityWithMajor = () => {
        if (currentUniversity && currentMajor) {
            const selectedUniversity = universities.find(uni => uni.id === currentUniversity);
            if (!selectedUniversity) return;

            // Check if university already exists
            const existingUniversityIndex = formData.universities.findIndex(
                uni => uni.universityId === currentUniversity
            );

            if (existingUniversityIndex >= 0) {
                // University exists, add major if not already present
                const existingUniversity = formData.universities[existingUniversityIndex];
                if (!existingUniversity.majors.includes(currentMajor)) {
                    const updatedUniversities = [...formData.universities];
                    updatedUniversities[existingUniversityIndex] = {
                        ...existingUniversity,
                        majors: [...existingUniversity.majors, currentMajor]
                    };
                    
                    setFormData(prev => ({
                        ...prev,
                        universities: updatedUniversities
                    }));

                    // Clear only the major selection, keep university selected for easy multiple major addition
                    setCurrentMajor('');
                    
                    // Show success feedback
                    console.log(`Added ${currentMajor} to ${selectedUniversity.name}`);
                } else {
                    // Major already exists for this university
                    setErrors(prev => ({
                        ...prev,
                        universities: `${currentMajor} is already added to ${selectedUniversity.name}`
                    }));
                    return;
                }
            } else {
                // Add new university with major
                const newUniversity = {
                    universityId: currentUniversity,
                    universityName: selectedUniversity.name,
                    majors: [currentMajor]
                };

                setFormData(prev => ({
                    ...prev,
                    universities: [...prev.universities, newUniversity]
                }));

                // Clear only the major selection, keep university selected for easy multiple major addition
                setCurrentMajor('');
                
                // Show success feedback
                console.log(`Added new university ${selectedUniversity.name} with major ${currentMajor}`);
            }

            // Clear errors
            if (errors.universities) {
                setErrors(prev => ({
                    ...prev,
                    universities: undefined
                }));
            }
        }
    };

    // Add function to clear current university selection (for when user wants to add a different university)
    const clearUniversitySelection = () => {
        setCurrentUniversity('');
        setCurrentMajor('');
        setAvailableMajorsForCurrent([]);
    };

    // Remove major from university
    const removeMajorFromUniversity = (universityIndex, majorIndex) => {
        const updatedUniversities = [...formData.universities];
        updatedUniversities[universityIndex].majors.splice(majorIndex, 1);
        
        // Remove university if no majors left
        if (updatedUniversities[universityIndex].majors.length === 0) {
            updatedUniversities.splice(universityIndex, 1);
        }

        setFormData(prev => ({
            ...prev,
            universities: updatedUniversities
        }));
    };

    // Remove entire university
    const removeUniversity = (universityIndex) => {
        const updatedUniversities = formData.universities.filter((_, index) => index !== universityIndex);
        setFormData(prev => ({
            ...prev,
            universities: updatedUniversities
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
            await onSave(formData);

            // Update universities' scholarships arrays for all selected universities
            for (const university of formData.universities) {
                try {
                    const universityRef = doc(db, 'universities', university.universityId);
                    await updateDoc(universityRef, {
                        scholarships: arrayUnion(formData.name)
                    });
                    console.log(`Updated university ${university.universityName} scholarships array`);
                } catch (error) {
                    console.error(`Error updating university ${university.universityName} scholarships:`, error);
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

                    {/* Universities and Majors Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <FaUniversity className="inline mr-2" />
                            Universities and Majors *
                        </label>

                        {/* Add University and Major Form */}
                        <div className="p-4 border border-gray-200 rounded-lg bg-gray-50 mb-4">
                            <h4 className="text-sm font-medium text-gray-700 mb-3">Add University and Major</h4>
                            
                            <div className="flex flex-row justify-between items-center gap-3">
                                {/* University Selection */}
                                <div className="flex gap-2">
                                    <select
                                        value={currentUniversity}
                                        onChange={(e) => setCurrentUniversity(e.target.value)}
                                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        disabled={isLoading}
                                    >
                                        <option value="">Select University</option>
                                        {universities.map((university) => (
                                            <option key={university.id} value={university.id}>
                                                {university.name} - {university.country}
                                            </option>
                                        ))}
                                    </select>
                                    {currentUniversity && (
                                        <button
                                            type="button"
                                            onClick={clearUniversitySelection}
                                            className="px-2 py-2 text-gray-500 hover:text-gray-700 border border-gray-300 rounded-lg"
                                            title="Clear university selection"
                                        >
                                            <FaTimes className="text-sm" />
                                        </button>
                                    )}
                                </div>

                                {/* Major Selection */}
                                <select
                                    value={currentMajor}
                                    onChange={(e) => setCurrentMajor(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    disabled={isLoading || !currentUniversity}
                                >
                                    <option value="">Select Major</option>
                                    {availableMajorsForCurrent
                                        .filter(major => {
                                            // Filter out majors that are already added to the current university
                                            const existingUniversity = formData.universities.find(
                                                uni => uni.universityId === currentUniversity
                                            );
                                            return !existingUniversity || !existingUniversity.majors.includes(major);
                                        })
                                        .map((major, index) => (
                                            <option key={index} value={major}>
                                                {major}
                                            </option>
                                        ))
                                    }
                                </select>

                                {/* Add Button */}
                                <button
                                    type="button"
                                    onClick={addUniversityWithMajor}
                                    disabled={!currentUniversity || !currentMajor || isLoading}
                                    className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
                                >
                                    <FaPlus className="text-sm" />
                                    Add Major
                                </button>
                            </div>

                            {/* Enhanced Help Text */}
                            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                <p className="text-xs text-blue-700">
                                    <strong>📚 How to add multiple majors per university:</strong>
                                    <br />
                                    1️⃣ Select a university and add your first major
                                    <br />
                                    2️⃣ Keep the same university selected and choose another major
                                    <br />
                                    3️⃣ Click "Add Major" again to add more majors to the same university
                                    <br />
                                    4️⃣ Repeat for as many majors as needed (unlimited majors per university)
                                    <br />
                                    5️⃣ Select a different university to add majors to other universities
                                </p>
                            </div>

                            {/* Current selection indicator */}
                            {currentUniversity && (
                                <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded-lg">
                                    <p className="text-xs text-yellow-800">
                                        <strong>Currently adding majors to:</strong> {universities.find(uni => uni.id === currentUniversity)?.name}
                                        {formData.universities.find(uni => uni.universityId === currentUniversity) && (
                                            <span className="ml-2 bg-yellow-200 px-2 py-1 rounded">
                                                {formData.universities.find(uni => uni.universityId === currentUniversity).majors.length} major(s) added
                                            </span>
                                        )}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Selected Universities and Majors */}
                        {formData.universities.length > 0 && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Selected Universities and Majors:
                                </label>
                                <div className="space-y-3">
                                    {formData.universities.map((university, uniIndex) => (
                                        <div key={uniIndex} className="p-4 bg-green-50 border border-green-200 rounded-lg">
                                            <div className="flex items-start justify-between mb-2">
                                                <h4 className="font-medium text-green-800">
                                                    {university.universityName}
                                                </h4>
                                                <button
                                                    type="button"
                                                    onClick={() => removeUniversity(uniIndex)}
                                                    className="text-green-600 hover:text-green-800"
                                                    title="Remove university"
                                                    disabled={isLoading}
                                                >
                                                    <FaTimes className="text-sm" />
                                                </button>
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {university.majors.map((major, majorIndex) => (
                                                    <span
                                                        key={majorIndex}
                                                        className="inline-flex items-center px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm"
                                                    >
                                                        {major}
                                                        <button
                                                            type="button"
                                                            onClick={() => removeMajorFromUniversity(uniIndex, majorIndex)}
                                                            className="ml-2 text-green-600 hover:text-green-800"
                                                            disabled={isLoading}
                                                        >
                                                            <FaTimes className="text-xs" />
                                                        </button>
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Message when no universities selected */}
                        {formData.universities.length === 0 && (
                            <div className="text-center py-4 text-gray-500 text-sm">
                                No universities added yet. Please add at least one university with its majors.
                            </div>
                        )}

                        {errors.universities && (
                            <p className="text-sm text-red-600 mt-1">{errors.universities}</p>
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