import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FaTimes, FaImage, FaEdit, FaCheck, FaUpload } from 'react-icons/fa';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import CSVUploader from './CSVUploader';

const UniversityModal = ({ isOpen, onClose, university, onSave }) => {
    const [formData, setFormData] = useState({
        name: '',
        country: '',
        region: '',
        majors: [],
        programs: [],
        ranking: '',
        tuitionFee: '',
        description: '',
        image: '',
        webAddress: ''
    });

    const [errors, setErrors] = useState({});
    const [_isLoading, _setIsLoading] = useState(false);
    const [isCSVModalOpen, setIsCSVModalOpen] = useState(false);
    
    // CSV data state
    const [csvUploadedData, setCsvUploadedData] = useState(null);
    const [csvUploadResults, setCsvUploadResults] = useState(null);
    const [showCSVPreview, setShowCSVPreview] = useState(false);

    // Data from metadata collections
    const [countries, setCountries] = useState([]);
    const [availableMajors, setAvailableMajors] = useState([]);
    const [availablePrograms, setAvailablePrograms] = useState([]);
    const [availableRequirements, setAvailableRequirements] = useState([]);
    const [availableMajorCategories, setAvailableMajorCategories] = useState([]);
    const [_loadingMetadata, setLoadingMetadata] = useState(true);

    // State untuk requirement yang sedang dipilih
    const [currentRequirement, setCurrentRequirement] = useState('');
    const [requirementValue, setRequirementValue] = useState('');
    const [currentRequirementSubItem, setCurrentRequirementSubItem] = useState('');

    // State untuk major yang sedang dipilih
    const [currentMajor, setCurrentMajor] = useState('');
    const [majorRanking, setMajorRanking] = useState('');
    const [majorRequirements, setMajorRequirements] = useState([]);
    const [majorPrograms, setMajorPrograms] = useState([]);
    const [majorUrl, setMajorUrl] = useState('');
    const [majorCategory, setMajorCategory] = useState('');
    const [majorDescription, setMajorDescription] = useState('');
    const [majorTuitionFee, setMajorTuitionFee] = useState('');
    
    // State untuk edit major
    const [editingMajorIndex, setEditingMajorIndex] = useState(-1);
    const [editMajorRanking, setEditMajorRanking] = useState('');
    const [editMajorRequirements, setEditMajorRequirements] = useState([]);
    const [editMajorPrograms, setEditMajorPrograms] = useState([]);
    const [editMajorUrl, setEditMajorUrl] = useState('');
    const [editMajorCategory, setEditMajorCategory] = useState('');
    const [editMajorDescription, setEditMajorDescription] = useState('');
    const [editMajorTuitionFee, setEditMajorTuitionFee] = useState('');

    useEffect(() => {
        if (isOpen) {
            loadMetadata();
        } else {
            // Reset CSV preview when modal closes
            setCsvUploadedData(null);
            setCsvUploadResults(null);
            setShowCSVPreview(false);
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

            // Load requirements from metadata - mengakses field list dengan subItems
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

            // Load major categories from metadata - mengakses field list
            try {
                const majorCategoriesDoc = await getDoc(doc(db, 'metadata', 'major-categories'));
                if (majorCategoriesDoc.exists()) {
                    const majorCategoriesData = majorCategoriesDoc.data();
                    setAvailableMajorCategories(majorCategoriesData.list || []);
                    console.log('Major categories loaded:', majorCategoriesData.list);
                } else {
                    console.log('Major categories document not found');
                    setAvailableMajorCategories([]);
                }
            } catch (error) {
                console.error('Error loading major categories:', error);
                setAvailableMajorCategories([]);
            }

        } catch (error) {
            console.error('Error loading metadata:', error);
        } finally {
            setLoadingMetadata(false);
        }
    };

    useEffect(() => {
        if (university) {
            console.log('=== LOADING UNIVERSITY DATA FOR EDIT ===');
            console.log('Raw university data:', university);
            console.log('University majors:', university.majors);
            
            // Handle majors - convert from old format to new format if needed
            let majorsData = [];
            if (university.majors) {
                if (Array.isArray(university.majors)) {
                    console.log('Processing majors array of length:', university.majors.length);
                    console.log('First major type:', typeof university.majors[0]);
                    console.log('First major data:', university.majors[0]);
                    
                    // Check if it's new format (array of objects) or old format (array of strings)
                    if (university.majors.length > 0 && typeof university.majors[0] === 'object') {
                        console.log('Using NEW format (array of objects)');
                        // New format: array of {majorName, majorRanking, majorRequirements}
                        majorsData = university.majors.map((major, majorIndex) => {
                            console.log(`Processing major ${majorIndex + 1}: ${major.majorName}`);
                            console.log(`  Original majorRequirements:`, major.majorRequirements);
                            console.log(`  majorRequirements type:`, typeof major.majorRequirements);
                            console.log(`  majorRequirements isArray:`, Array.isArray(major.majorRequirements));
                            console.log(`  majorRequirements length:`, major.majorRequirements?.length);
                            
                            const processedRequirements = major.majorRequirements ? major.majorRequirements.map((req, reqIndex) => {
                                console.log(`    Processing requirement ${reqIndex + 1}:`, req);
                                // Convert string requirements to object format if needed
                                if (typeof req === 'string') {
                                    const parts = req.split(':');
                                    const processedReq = {
                                        type: parts[0].trim(),
                                        value: parts[1] ? parts[1].trim() : '',
                                        subItem: null
                                    };
                                    console.log(`    Converted string requirement to object:`, processedReq);
                                    return processedReq;
                                }
                                console.log(`    Using existing object requirement:`, req);
                                return req;
                            }) : [];
                            
                            console.log(`  Final processed requirements for ${major.majorName}:`, processedRequirements);
                            console.log(`  Final processed requirements count:`, processedRequirements.length);
                            
                            return {
                                majorName: major.majorName,
                                majorRanking: major.majorRanking,
                                majorRequirements: processedRequirements,
                                majorPrograms: major.majorPrograms || [],
                                majorUrl: major.majorUrl || '',
                                majorCategory: major.majorCategory || '',
                                majorDescription: major.majorDescription || '',
                                majorTuitionFee: major.majorTuitionFee || ''
                            };
                        });
                    } else {
                        console.log('Using OLD format (array of strings)');
                        // Old format: array of strings, convert to new format with default ranking
                        majorsData = university.majors.map(major => ({
                            majorName: major,
                            majorRanking: 0, // Default ranking
                            majorRequirements: [],
                            majorPrograms: [],
                            majorUrl: '',
                            majorCategory: '',
                            majorDescription: '',
                            majorTuitionFee: ''
                        }));
                    }
                }
            }
            
            console.log('Processed majors data:', majorsData);
            majorsData.forEach((major, index) => {
                console.log(`Major ${index + 1}: ${major.majorName}`);
                console.log(`  Ranking: ${major.majorRanking}`);
                console.log(`  Requirements:`, major.majorRequirements);
            });

            const newFormData = {
                name: university.name || '',
                country: university.country || '',
                region: university.region || '',
                majors: majorsData,
                programs: university.programs || [],
                ranking: university.ranking || '',
                tuitionFee: university.tuitionFee || '',
                description: university.description || '',
                image: typeof university.image === 'string' ? university.image : (university.image?.url || ''),
                webAddress: university.webAddress || ''
            };
            
            console.log('Setting formData:', newFormData);
            console.log('FormData majors:', newFormData.majors);
            
            setFormData(newFormData);

            setCurrentRequirement('');
            setRequirementValue('');
            setCurrentRequirementSubItem('');
            setCurrentMajor('');
            setMajorRanking('');
            setMajorRequirements([]);
            setMajorPrograms([]);
            setMajorUrl('');
            setMajorCategory('');
            setMajorDescription('');
            setMajorTuitionFee('');
            setEditingMajorIndex(-1);
            setEditMajorRanking('');
            setEditMajorRequirements([]);
            setEditMajorPrograms([]);
            setEditMajorUrl('');
            setEditMajorCategory('');
            setEditMajorDescription('');
            setEditMajorTuitionFee('');
        } else {
            setFormData({
                name: '',
                country: '',
                region: '',
                majors: [],
                programs: [],
                ranking: '',
                tuitionFee: '',
                description: '',
                image: '',
                webAddress: ''
            });
            setCurrentRequirement('');
            setRequirementValue('');
            setCurrentRequirementSubItem('');
            setCurrentMajor('');
            setMajorRanking('');
            setMajorRequirements([]);
            setMajorPrograms([]);
            setMajorUrl('');
            setMajorCategory('');
            setMajorDescription('');
            setMajorTuitionFee('');
            setEditingMajorIndex(-1);
            setEditMajorRanking('');
            setEditMajorRequirements([]);
            setEditMajorPrograms([]);
            setEditMajorUrl('');
            setEditMajorCategory('');
            setEditMajorDescription('');
            setEditMajorTuitionFee('');
        }
        setErrors({});
    }, [university, isOpen]);

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) newErrors.name = 'University name is required';
        if (!formData.country.trim()) newErrors.country = 'Country is required';
        if (!formData.region.trim()) newErrors.region = 'Region is required';
        if (formData.majors.length === 0) newErrors.majors = 'At least one major is required';
        if (!formData.ranking || formData.ranking < 1) newErrors.ranking = 'Valid ranking is required';
        if (!formData.tuitionFee || formData.tuitionFee < 0) newErrors.tuitionFee = 'Valid tuition fee is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';

        console.log('=== VALIDATION CHECK ===');
        console.log('Form data:', formData);
        console.log('Validation errors:', newErrors);
        console.log('Is valid:', Object.keys(newErrors).length === 0);

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleDropdownSelect = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    // Fungsi untuk menambahkan requirement ke major saat ini
    const addRequirementToMajor = () => {
        if (currentRequirement && requirementValue.trim()) {
            let requirementText = currentRequirement;
            
            // Jika ada sub-item yang dipilih, tambahkan ke requirement text
            if (currentRequirementSubItem) {
                requirementText = `${currentRequirement} (${currentRequirementSubItem})`;
            }
            
            // Create requirement object instead of string
            const newRequirement = {
                type: requirementText,
                value: requirementValue.trim(),
                subItem: currentRequirementSubItem || null
            };
            
            setMajorRequirements(prev => [...prev, newRequirement]);
            setCurrentRequirement('');
            setCurrentRequirementSubItem('');
            setRequirementValue('');
        }
    };

    // Fungsi untuk menghapus requirement dari major saat ini
    const removeRequirementFromMajor = (index) => {
        setMajorRequirements(prev => prev.filter((_, i) => i !== index));
    };

    // Fungsi untuk mendapatkan requirement types yang sudah dipilih untuk major saat ini
    const getUsedRequirementTypesForMajor = () => {
        return majorRequirements.map(req => {
            if (typeof req === 'string') {
                return req.split(':')[0].trim();
            }
            return req.type;
        });
    };

    // Fungsi untuk menambahkan program ke major saat ini
    const addProgramToMajor = (programName) => {
        if (programName && !majorPrograms.includes(programName)) {
            setMajorPrograms(prev => [...prev, programName]);
        }
    };

    // Fungsi untuk menghapus program dari major saat ini
    const removeProgramFromMajor = (programName) => {
        setMajorPrograms(prev => prev.filter(p => p !== programName));
    };

    // Fungsi untuk menambahkan major dengan ranking dan requirements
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
                majorRanking: rankingValue,
                majorRequirements: [...majorRequirements],
                majorPrograms: [...majorPrograms],
                majorUrl: majorUrl.trim() || '',
                majorCategory: majorCategory || '',
                majorDescription: majorDescription.trim() || '',
                majorTuitionFee: majorTuitionFee.trim() || ''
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
                setMajorRequirements([]);
                setMajorPrograms([]);
                setMajorUrl('');
                setMajorCategory('');
                setMajorDescription('');
                setMajorTuitionFee('');
            } else {
                setErrors(prev => ({
                    ...prev,
                    majors: 'This major has already been added'
                }));
            }
        }
    };

    // Fungsi untuk menambahkan semua major yang tersedia sekaligus
    const handleAddAllMajors = () => {
        const availableUnaddedMajors = availableMajors.filter(major => {
            const majorName = typeof major === 'string' ? major : (major?.name || 'Unknown Major');
            return !formData.majors.some(m => m.majorName === majorName);
        });

        if (availableUnaddedMajors.length === 0) {
            return;
        }

        // Add all majors with default ranking and empty requirements
        const newMajors = availableUnaddedMajors.map(major => {
            const majorName = typeof major === 'string' ? major : (major?.name || 'Unknown Major');
            return {
                majorName: majorName,
                majorRanking: 1, // Default ranking
                majorRequirements: [],
                majorPrograms: [],
                majorUrl: '',
                majorCategory: '',
                majorDescription: '',
                majorTuitionFee: ''
            };
        });

        setFormData(prev => ({
            ...prev,
            majors: [...prev.majors, ...newMajors]
        }));

        // Clear any previous errors
        if (errors.majors) {
            setErrors(prev => ({
                ...prev,
                majors: undefined
            }));
        }

        // Reset current major selection
        setCurrentMajor('');
        setMajorRanking('');
        setMajorRequirements([]);
        setMajorUrl('');
        setMajorCategory('');
        setMajorDescription('');
        setMajorTuitionFee('');
    };

    const removeMajor = (index) => {
        setFormData(prev => ({
            ...prev,
            majors: prev.majors.filter((_, i) => i !== index)
        }));
    };

    // Fungsi untuk memulai edit major
    const startEditMajor = (index) => {
        console.log('=== STARTING EDIT MAJOR ===');
        console.log('Index:', index);
        console.log('Major to edit:', formData.majors[index]);
        console.log('Major requirements:', formData.majors[index].majorRequirements);
        console.log('Major requirements length:', formData.majors[index].majorRequirements?.length || 0);
        
        // Verify each requirement
        if (formData.majors[index].majorRequirements && formData.majors[index].majorRequirements.length > 0) {
            formData.majors[index].majorRequirements.forEach((req, reqIndex) => {
                console.log(`  Requirement ${reqIndex + 1}:`, req);
            });
        } else {
            console.log('  No requirements found for this major');
        }
        
        setEditingMajorIndex(index);
        setEditMajorRanking(formData.majors[index].majorRanking.toString());
        setEditMajorUrl(formData.majors[index].majorUrl || '');
        setEditMajorCategory(formData.majors[index].majorCategory || '');
        setEditMajorDescription(formData.majors[index].majorDescription || '');
        setEditMajorTuitionFee(formData.majors[index].majorTuitionFee || '');
        
        const requirementsToEdit = formData.majors[index].majorRequirements || [];
        console.log('Setting editMajorRequirements to:', requirementsToEdit);
        setEditMajorRequirements(requirementsToEdit);
        
        const programsToEdit = formData.majors[index].majorPrograms || [];
        console.log('Setting editMajorPrograms to:', programsToEdit);
        setEditMajorPrograms(programsToEdit);
        
        // Verify the state was set correctly
        setTimeout(() => {
            console.log('After state update - editMajorRequirements should be:', requirementsToEdit);
        }, 100);
    };

    // Fungsi untuk menambahkan requirement ke major yang sedang di-edit
    const addRequirementToEditMajor = () => {
        if (currentRequirement && requirementValue.trim()) {
            let requirementText = currentRequirement;
            
            // Jika ada sub-item yang dipilih, tambahkan ke requirement text
            if (currentRequirementSubItem) {
                requirementText = `${currentRequirement} (${currentRequirementSubItem})`;
            }
            
            // Create requirement object instead of string
            const newRequirement = {
                type: requirementText,
                value: requirementValue.trim(),
                subItem: currentRequirementSubItem || null
            };
            
            console.log('=== ADDING REQUIREMENT TO EDIT MAJOR ===');
            console.log('Current requirement:', currentRequirement);
            console.log('Requirement value:', requirementValue);
            console.log('Sub-item:', currentRequirementSubItem);
            console.log('New requirement object:', newRequirement);
            console.log('Current editMajorRequirements before adding:', editMajorRequirements);
            console.log('Editing major index:', editingMajorIndex);
            
            setEditMajorRequirements(prev => {
                const updated = [...prev, newRequirement];
                console.log('Updated editMajorRequirements:', updated);
                console.log('Updated editMajorRequirements length:', updated.length);
                console.log('First requirement in updated array:', updated[0]);
                return updated;
            });
            
            setCurrentRequirement('');
            setCurrentRequirementSubItem('');
            setRequirementValue('');
        } else {
            console.log('=== FAILED TO ADD REQUIREMENT ===');
            console.log('Current requirement:', currentRequirement);
            console.log('Requirement value:', requirementValue);
            console.log('Value trimmed:', requirementValue.trim());
            console.log('Both conditions met:', currentRequirement && requirementValue.trim());
        }
    };

    // Fungsi untuk menghapus requirement dari major yang sedang di-edit
    const removeRequirementFromEditMajor = (index) => {
        setEditMajorRequirements(prev => prev.filter((_, i) => i !== index));
    };

    // Fungsi untuk mendapatkan requirement types yang sudah dipilih untuk major yang sedang di-edit
    const getUsedRequirementTypesForEdit = () => {
        return editMajorRequirements.map(req => {
            if (typeof req === 'string') {
                return req.split(':')[0].trim();
            }
            return req.type;
        });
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

        console.log('=== SAVING EDIT MAJOR ===');
        console.log('Editing major index:', editingMajorIndex);
        console.log('New ranking value:', rankingValue);
        console.log('Current editMajorRequirements:', editMajorRequirements);
        console.log('Current editMajorRequirements length:', editMajorRequirements.length);
        console.log('Current formData.majors before update:', formData.majors);
        
        // Verify each requirement in editMajorRequirements
        editMajorRequirements.forEach((req, index) => {
            console.log(`Requirement ${index + 1}:`, {
                type: req.type,
                value: req.value,
                subItem: req.subItem,
                isValid: req.type && req.value,
                fullObject: req
            });
        });

        // CRITICAL FIX: Ensure we have the latest requirements
        // Use functional update to get the most current state
        setFormData(prev => {
            console.log('=== UPDATING FORMDATA MAJORS ===');
            console.log('Previous formData.majors:', prev.majors);
            console.log('editingMajorIndex:', editingMajorIndex);
            console.log('editMajorRequirements at save time:', editMajorRequirements);
            
            const updatedMajors = prev.majors.map((major, index) => {
                if (index === editingMajorIndex) {
                    const updatedMajor = { 
                        ...major, 
                        majorRanking: rankingValue, 
                        majorRequirements: [...editMajorRequirements], // Use current state
                        majorPrograms: [...editMajorPrograms], // Use current state
                        majorUrl: editMajorUrl.trim() || '',
                        majorCategory: editMajorCategory || '',
                        majorDescription: editMajorDescription.trim() || '',
                        majorTuitionFee: editMajorTuitionFee.trim() || ''
                    };
                    console.log('Updated major:', updatedMajor);
                    console.log('Updated major requirements:', updatedMajor.majorRequirements);
                    console.log('Updated major requirements length:', updatedMajor.majorRequirements.length);
                    
                    // Additional validation
                    if (updatedMajor.majorRequirements.length === 0) {
                        console.warn('WARNING: majorRequirements is empty after update!');
                        console.warn('editMajorRequirements was:', editMajorRequirements);
                    }
                    
                    return updatedMajor;
                } else {
                    return major;
                }
            });
            
            console.log('Updated majors array:', updatedMajors);
            console.log('Major at edited index:', updatedMajors[editingMajorIndex]);
            console.log('Requirements in major at edited index:', updatedMajors[editingMajorIndex]?.majorRequirements);
            
            const newFormData = {
                ...prev,
                majors: updatedMajors
            };
            
            console.log('New formData will be:', newFormData);
            console.log('New formData majors:', newFormData.majors);
            
            return newFormData;
        });

        // VERIFICATION: Check if the update was successful
        setTimeout(() => {
            console.log('=== POST-UPDATE VERIFICATION ===');
            console.log('FormData after state update:', formData);
            console.log('Major at index', editingMajorIndex, ':', formData.majors[editingMajorIndex]);
            console.log('Requirements in updated major:', formData.majors[editingMajorIndex]?.majorRequirements);
        }, 100);

        // Clear edit state AFTER formData update
        setTimeout(() => {
            console.log('=== CLEARING EDIT STATE ===');
            setEditingMajorIndex(-1);
            setEditMajorRanking('');
            setEditMajorRequirements([]);
            setEditMajorUrl('');
            setEditMajorCategory('');
            setEditMajorDescription('');
            setEditMajorTuitionFee('');
            console.log('Edit state cleared');
        }, 100); // Small delay to ensure state update completes
        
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
        setEditMajorRequirements([]);
        setEditMajorPrograms([]);
        setEditMajorUrl('');
        setEditMajorCategory('');
        setEditMajorDescription('');
        setEditMajorTuitionFee('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        console.log('=== HANDLE SUBMIT STARTED ===');
        console.log('Form data before validation:', formData);

        if (!validateForm()) {
            console.log('=== VALIDATION FAILED ===');
            console.log('Validation errors:', errors);
            return;
        }
        
        console.log('=== VALIDATION PASSED ===');

        // Remove loading states for smoother experience

        const timeoutId = setTimeout(() => {
            // Remove loading states for smoother experience
            setErrors({ general: 'Save operation timed out. Please try again.' });
        }, 30000);

        try {
            console.log('=== SUBMITTING UNIVERSITY DATA ===');
            
            // CRITICAL FIX: Prepare final form data with any unsaved major edits
            let finalFormData = { ...formData };
            
            if (editingMajorIndex !== -1) {
                console.log('=== AUTO-SAVING EDIT MAJOR BEFORE SUBMIT ===');
                console.log('Editing major index:', editingMajorIndex);
                console.log('Edit major requirements to save:', editMajorRequirements);
                console.log('Edit major requirements length:', editMajorRequirements.length);
                
                // Save the currently editing major to final form data
                const rankingValue = parseInt(editMajorRanking);
                if (!isNaN(rankingValue) && rankingValue >= 1) {
                    finalFormData = {
                        ...finalFormData,
                        majors: finalFormData.majors.map((major, index) => {
                            if (index === editingMajorIndex) {
                                const updatedMajor = { 
                                    ...major, 
                                    majorRanking: rankingValue, 
                                    majorRequirements: [...editMajorRequirements], // Save current edit requirements
                                    majorPrograms: [...editMajorPrograms], // Save current edit programs
                                    majorUrl: editMajorUrl.trim() || '',
                                    majorCategory: editMajorCategory || '',
                                    majorDescription: editMajorDescription.trim() || '',
                                    majorTuitionFee: editMajorTuitionFee.trim() || ''
                                };
                                console.log('Auto-saved major:', updatedMajor);
                                console.log('Auto-saved major requirements:', updatedMajor.majorRequirements);
                                console.log('Auto-saved major requirements length:', updatedMajor.majorRequirements.length);
                                console.log('Auto-saved major programs:', updatedMajor.majorPrograms);
                                console.log('Auto-saved major programs length:', updatedMajor.majorPrograms.length);
                                console.log('Auto-saved majorUrl:', updatedMajor.majorUrl);
                                console.log('Auto-saved majorCategory:', updatedMajor.majorCategory);
                                console.log('Auto-saved majorDescription:', updatedMajor.majorDescription);
                                console.log('Auto-saved majorTuitionFee:', updatedMajor.majorTuitionFee);
                                return updatedMajor;
                            }
                            return major;
                        })
                    };
                    
                    // Also update the formData state to keep UI in sync
                    setFormData(finalFormData);
                    
                    // Clear edit state
                    setEditingMajorIndex(-1);
                    setEditMajorRanking('');
                    setEditMajorRequirements([]);
                    setEditMajorUrl('');
                    setEditMajorCategory('');
                    setEditMajorDescription('');
                    setEditMajorTuitionFee('');
                }
            }
            
            console.log('Final form data to save:', finalFormData);
            console.log('Major requirements details:', finalFormData.majors.map(major => ({
                majorName: major.majorName,
                majorRanking: major.majorRanking,
                majorRequirements: major.majorRequirements,
                requirementsCount: major.majorRequirements?.length || 0,
                majorPrograms: major.majorPrograms,
                programsCount: major.majorPrograms?.length || 0
            })));
            
            // Deep verification of requirements and programs structure
            console.log('=== DETAILED REQUIREMENTS & PROGRAMS VERIFICATION ===');
            finalFormData.majors.forEach((major, majorIndex) => {
                console.log(`Major ${majorIndex + 1}: ${major.majorName}`);
                console.log(`  Ranking: ${major.majorRanking}`);
                console.log(`  Requirements count: ${major.majorRequirements?.length || 0}`);
                console.log(`  Programs count: ${major.majorPrograms?.length || 0}`);
                
                if (major.majorRequirements && major.majorRequirements.length > 0) {
                    major.majorRequirements.forEach((req, reqIndex) => {
                        console.log(`  Requirement ${reqIndex + 1}:`, {
                            type: req.type,
                            value: req.value,
                            subItem: req.subItem,
                            fullObject: req
                        });
                    });
                } else {
                    console.log(`  No requirements found for ${major.majorName}`);
                }
                
                if (major.majorPrograms && major.majorPrograms.length > 0) {
                    major.majorPrograms.forEach((program, progIndex) => {
                        console.log(`  Program ${progIndex + 1}: ${program}`);
                    });
                } else {
                    console.log(`  No programs found for ${major.majorName}`);
                }
            });
            
            console.log('=== DETAILED MAJOR REQUIREMENTS & PROGRAMS CHECK ===');
            formData.majors.forEach((major, index) => {
                console.log(`Major ${index + 1}: ${major.majorName}`);
                console.log(`  Ranking: ${major.majorRanking}`);
                console.log(`  Requirements count: ${major.majorRequirements?.length || 0}`);
                console.log(`  Programs count: ${major.majorPrograms?.length || 0}`);
                if (major.majorRequirements && major.majorRequirements.length > 0) {
                    major.majorRequirements.forEach((req, reqIndex) => {
                        console.log(`    Requirement ${reqIndex + 1}:`, req);
                    });
                }
                if (major.majorPrograms && major.majorPrograms.length > 0) {
                    major.majorPrograms.forEach((program, progIndex) => {
                        console.log(`    Program ${progIndex + 1}: ${program}`);
                    });
                }
            });
            
            console.log('=== FINAL DATA BEFORE SAVE ===');
            console.log('Complete finalFormData:', JSON.stringify(finalFormData, null, 2));
            console.log('Specifically, finalFormData.majors:', JSON.stringify(finalFormData.majors, null, 2));
            
            await onSave(finalFormData);
            console.log('University saved successfully');
            clearTimeout(timeoutId);
            onClose();
        } catch (error) {
            console.error('Error saving university:', error);
            clearTimeout(timeoutId);
            if (error.code === 'permission-denied') {
                setErrors({ general: 'Permission denied: Unable to save university' });
            } else {
                setErrors({ general: error.message || 'Failed to save university. Please try again.' });
            }
        } finally {
            // Remove loading states for smoother experience
        }
    };

    // Callback function for CSV upload completion
    const handleCSVUploadComplete = (csvData, uploadResults) => {
        setIsCSVModalOpen(false);
        
        // Store the CSV data for preview
        if (csvData && csvData.length > 0) {
            setCsvUploadedData(csvData);
            setCsvUploadResults(uploadResults);
            setShowCSVPreview(true);
            console.log('CSV upload completed. Data received:', csvData);
            
            // If we're in update mode for a specific university, we can optionally 
            // pre-populate form fields with the CSV data
            if (university?.id && csvData.length === 1) {
                const uploadedUniversityData = csvData[0];
                
                // Update form data with non-empty CSV values
                const updatedFormData = { ...formData };
                Object.keys(uploadedUniversityData).forEach(key => {
                    const value = uploadedUniversityData[key];
                    if (value && value !== '' && key in updatedFormData) {
                        if (key === 'majors' && typeof value === 'string') {
                            try {
                                updatedFormData[key] = JSON.parse(value);
                            } catch (error) {
                                console.warn('Could not parse majors JSON:', value, error);
                            }
                        } else if (key === 'programs' && typeof value === 'string') {
                            updatedFormData[key] = value.split(',').map(p => p.trim());
                        } else {
                            updatedFormData[key] = value;
                        }
                    }
                });
                
                setFormData(updatedFormData);
            }
        }
        
        // Optionally reload the university data after CSV update
        if (university?.id) {
            console.log('CSV upload completed for university:', university.id);
        }
    };

    if (!isOpen) return null;

    // Use createPortal to render modal outside of any container constraints
    return createPortal(
        <div className="fixed inset-0 bg-black/80 bg-opacity-80 flex items-center justify-center p-4 z-[9999]">
            <div className={`flex gap-6 items-start justify-center ${isCSVModalOpen ? 'max-w-[90vw]' : 'max-w-3xl'} w-full`}>
                {/* University Modal */}
                <div className={`bg-white rounded-2xl ${isCSVModalOpen ? 'w-[45vw]' : 'w-full'} max-h-[95vh] overflow-hidden shadow-2xl transform transition-all duration-300 scale-100`}>
                {/* Header dengan background putih */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-2xl font-bold text-white">
                            {university ? 'Edit University' : 'Add New University'}
                        </h2>
                        <button
                            onClick={onClose}
                            className="text-white hover:text-gray-200 transition-colors p-2 hover:bg-white hover:bg-opacity-20 rounded-full"
                        >
                            <FaTimes className="text-xl" />
                        </button>
                    </div>
                </div>

                {/* Content area yang scrollable */}
                <div className="overflow-y-auto max-h-[calc(95vh-5rem)]">
                    <div className="p-8">
                        <form onSubmit={handleSubmit} className="space-y-6">
                    {/* General Error Message */}
                    {errors.general && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                            {errors.general}
                        </div>
                    )}

                    {/* CSV Upload Section - Only show in Edit mode */}
                    {university && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-medium text-blue-900 mb-1">
                                        Edit University with CSV File
                                    </h3>
                                    <p className="text-sm text-blue-700">
                                        Upload a CSV file to quickly edit multiple university records at once
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsCSVModalOpen(true)}
                                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                                    title="Upload CSV File"
                                >
                                    <FaUpload className="w-4 h-4" />
                                    Upload CSV File
                                </button>
                            </div>
                        </div>
                    )}

                    {/* CSV Data Preview Section - Only show in Edit mode */}
                    {university && showCSVPreview && csvUploadedData && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="text-lg font-medium text-green-900 mb-1">
                                        CSV Data Uploaded Successfully
                                    </h3>
                                    <p className="text-sm text-green-700">
                                        {csvUploadedData.length} record(s) processed. Review the data below before updating the university.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowCSVPreview(false)}
                                    className="text-green-600 hover:text-green-800 px-3 py-1 text-sm font-medium"
                                >
                                    Hide Preview
                                </button>
                            </div>
                            
                            {/* Upload Results Summary */}
                            {csvUploadResults && (
                                <div className="mb-4 grid grid-cols-3 gap-4 text-center">
                                    <div className="p-3 bg-white rounded border">
                                        <div className="text-lg font-bold text-green-600">{csvUploadResults.total}</div>
                                        <div className="text-xs text-gray-600">Total Records</div>
                                    </div>
                                    <div className="p-3 bg-white rounded border">
                                        <div className="text-lg font-bold text-green-600">{csvUploadResults.success}</div>
                                        <div className="text-xs text-gray-600">Successful</div>
                                    </div>
                                    <div className="p-3 bg-white rounded border">
                                        <div className="text-lg font-bold text-red-600">{csvUploadResults.failure}</div>
                                        <div className="text-xs text-gray-600">Failed</div>
                                    </div>
                                </div>
                            )}
                            
                            {/* CSV Data Table */}
                            <div className="max-h-60 overflow-y-auto border border-green-200 rounded">
                                <table className="min-w-full divide-y divide-green-200">
                                    <thead className="bg-green-100">
                                        <tr>
                                            {csvUploadedData.length > 0 && Object.keys(csvUploadedData[0]).map((header) => (
                                                <th
                                                    key={header}
                                                    className="px-3 py-2 text-left text-xs font-medium text-green-800 uppercase tracking-wider"
                                                >
                                                    {header}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-green-200">
                                        {csvUploadedData.map((row, index) => (
                                            <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-green-50'}>
                                                {Object.values(row).map((value, cellIndex) => (
                                                    <td
                                                        key={cellIndex}
                                                        className="px-3 py-2 text-sm text-gray-900 max-w-xs truncate"
                                                        title={String(value)}
                                                    >
                                                        {value ? String(value) : '-'}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            
                            <div className="mt-4 p-3 bg-green-100 rounded">
                                <p className="text-sm text-green-800">
                                    <strong>Note:</strong> The form fields have been automatically populated with the CSV data. 
                                    You can modify any field before saving the university. Only non-empty CSV fields were applied to avoid overwriting existing data.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* University Name */}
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

                    {/* Country */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Country *
                        </label>
                        <select
                            value={formData.country}
                            onChange={(e) => handleDropdownSelect('country', e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">Select a country</option>
                            {countries.map((country, index) => {
                                // Handle both string and object formats with null safety
                                const countryName = typeof country === 'string' ? country : (country?.name || 'Unknown Country');
                                return (
                                    <option key={index} value={countryName}>
                                        {countryName}
                                    </option>
                                );
                            })}
                        </select>
                        {errors.country && (
                            <p className="text-sm text-red-600 mt-1">{errors.country}</p>
                        )}
                    </div>

                    {/* Region */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Region *
                        </label>
                        <select
                            value={formData.region}
                            onChange={(e) => handleDropdownSelect('region', e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">Select a region</option>
                            <option value="Asia">Asia</option>
                            <option value="Africa">Africa</option>
                            <option value="North America">North America</option>
                            <option value="South America">South America</option>
                            <option value="Europe">Europe</option>
                            <option value="Oceania">Oceania</option>
                        </select>
                        {errors.region && (
                            <p className="text-sm text-red-600 mt-1">{errors.region}</p>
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

                                <div className="space-y-4">
                                    {/* Major selection dan ranking */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {/* Dropdown untuk memilih major */}
                                        <select
                                            value={currentMajor}
                                            onChange={(e) => {
                                                if (e.target.value === 'ADD_ALL') {
                                                    handleAddAllMajors();
                                                } else {
                                                    setCurrentMajor(e.target.value);
                                                }
                                            }}
                                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 md:col-span-2"
                                        >
                                            <option value="">Select Major</option>
                                            {availableMajors.filter(major => {
                                                const majorName = typeof major === 'string' ? major : (major?.name || 'Unknown Major');
                                                return !formData.majors.some(m => m.majorName === majorName);
                                            }).length > 1 && (
                                                <option value="ADD_ALL">Add All Available Majors</option>
                                            )}
                                            {availableMajors
                                                .filter(major => {
                                                    const majorName = typeof major === 'string' ? major : (major?.name || 'Unknown Major');
                                                    return !formData.majors.some(m => m.majorName === majorName);
                                                })
                                                .map((major, index) => {
                                                    const majorName = typeof major === 'string' ? major : (major?.name || 'Unknown Major');
                                                    return (
                                                        <option key={index} value={majorName}>
                                                            {majorName}
                                                        </option>
                                                    );
                                                })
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
                                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                                        />
                                        {/* Input untuk URL major */}
                                        <input
                                            type="url"
                                            placeholder="Major website URL (opsional)"
                                            value={majorUrl}
                                            onChange={(e) => setMajorUrl(e.target.value)}
                                            disabled={!currentMajor}
                                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                                        />
                                        {/* Dropdown untuk category major */}
                                        <select
                                            value={majorCategory}
                                            onChange={(e) => setMajorCategory(e.target.value)}
                                            disabled={!currentMajor}
                                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                                        >
                                            <option value="">Select Major Category</option>
                                            {availableMajorCategories.map((category, index) => {
                                                const categoryName = typeof category === 'string' ? category : (category?.name || 'Unknown Category');
                                                return (
                                                    <option key={index} value={categoryName}>
                                                        {categoryName}
                                                    </option>
                                                );
                                            })}
                                        </select>
                                        {/* Input untuk description major */}
                                        <textarea
                                            placeholder="Major description (optional)"
                                            value={majorDescription}
                                            onChange={(e) => setMajorDescription(e.target.value)}
                                            disabled={!currentMajor}
                                            rows="3"
                                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 resize-vertical"
                                        />
                                        {/* Input untuk tuition fee major */}
                                        <input
                                            type="text"
                                            placeholder="Tuition fee (e.g., $50,000/year, optional)"
                                            value={majorTuitionFee}
                                            onChange={(e) => setMajorTuitionFee(e.target.value)}
                                            disabled={!currentMajor}
                                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                                        />
                                    </div>

                                    {/* Major Requirements Section */}
                                    {currentMajor && (
                                        <div className="border-t pt-4">
                                            <h5 className="text-sm font-medium text-gray-700 mb-3">Major Requirements for {currentMajor}</h5>
                                            
                                            {/* Add requirement to current major */}
                                            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
                                                {/* Dropdown untuk memilih requirement type */}
                                                <select
                                                    value={currentRequirement}
                                                    onChange={(e) => {
                                                        setCurrentRequirement(e.target.value);
                                                        setCurrentRequirementSubItem('');
                                                    }}
                                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                >
                                                    <option value="">Select Requirement Type</option>
                                                    {availableRequirements
                                                        .filter(req => {
                                                            // Handle both string and object format
                                                            if (typeof req === 'string') {
                                                                return !getUsedRequirementTypesForMajor().includes(req);
                                                            } else if (typeof req === 'object' && req.name) {
                                                                return !getUsedRequirementTypesForMajor().includes(req.name);
                                                            }
                                                            return false;
                                                        })
                                                        .map((requirement, index) => {
                                                            const reqName = typeof requirement === 'string' ? requirement : (requirement?.name || 'Unknown Requirement');
                                                            return (
                                                                <option key={index} value={reqName}>
                                                                    {reqName}
                                                                </option>
                                                            );
                                                        })
                                                    }
                                                </select>

                                                {/* Dropdown untuk memilih sub-item jika ada */}
                                                <select
                                                    value={currentRequirementSubItem}
                                                    onChange={(e) => setCurrentRequirementSubItem(e.target.value)}
                                                    disabled={!currentRequirement}
                                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                                                >
                                                    <option value="">Select Sub-Type</option>
                                                    {currentRequirement && (() => {
                                                        const selectedReq = availableRequirements.find(req => {
                                                            const reqName = typeof req === 'string' ? req : req.name;
                                                            return reqName === currentRequirement;
                                                        });
                                                        
                                                        if (selectedReq && typeof selectedReq === 'object' && selectedReq.subItems) {
                                                            return selectedReq.subItems.map((subItem, index) => (
                                                                <option key={index} value={subItem?.name || 'Unknown SubItem'}>
                                                                    {subItem?.name || 'Unknown SubItem'}
                                                                </option>
                                                            ));
                                                        }
                                                        return [];
                                                    })()}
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
                                                            addRequirementToMajor();
                                                        }
                                                    }}
                                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                                                />

                                                {/* Tombol Add Requirement */}
                                                <button
                                                    type="button"
                                                    onClick={addRequirementToMajor}
                                                    disabled={!currentRequirement || !requirementValue.trim()}
                                                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                                                >
                                                    Add Requirement
                                                </button>
                                            </div>

                                            {/* List requirements untuk major saat ini */}
                                            {majorRequirements.length > 0 && (
                                                <div className="mb-3">
                                                    <label className="block text-xs text-gray-600 mb-2">
                                                        Added Requirements:
                                                    </label>
                                                    <div className="space-y-1">
                                                        {majorRequirements.map((requirement, index) => (
                                                            <div
                                                                key={index}
                                                                className="flex items-center justify-between p-2 bg-green-50 border border-green-200 rounded text-sm"
                                                            >
                                                                <span className="text-green-800">
                                                                    {(() => {
                                                                        if (typeof requirement === 'string') {
                                                                            return requirement;
                                                                        } else if (requirement && typeof requirement === 'object' && requirement.type && requirement.value) {
                                                                            return `${requirement.type}: ${requirement.value}${requirement.subItem ? ` (${requirement.subItem})` : ''}`;
                                                                        } else {
                                                                            console.warn('Invalid requirement format:', requirement);
                                                                            return 'Invalid requirement format';
                                                                        }
                                                                    })()}
                                                                </span>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => removeRequirementFromMajor(index)}
                                                                    className="text-green-600 hover:text-green-800"
                                                                    title="Remove requirement"
                                                                >
                                                                    <FaTimes className="text-xs" />
                                                                </button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            <p className="text-xs text-gray-500 mb-3">
                                                Add requirements specific to this major (optional)
                                            </p>
                                        </div>
                                    )}

                                    {/* Major Programs Section */}
                                    {currentMajor && (
                                        <div className="border-t pt-4">
                                            <h5 className="text-sm font-medium text-gray-700 mb-3">Available Programs for {currentMajor}</h5>
                                            
                                            
                                            <div className="space-y-3">
                                                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                                    {availablePrograms
                                                        .filter(program => {
                                                            const programName = typeof program === 'string' ? program : (program?.name || 'Unknown Program');
                                                            return !majorPrograms.includes(programName);
                                                        })
                                                        .map((program, index) => {
                                                            const programName = typeof program === 'string' ? program : (program?.name || 'Unknown Program');
                                                            return (
                                                                <button
                                                                    key={index}
                                                                    type="button"
                                                                    onClick={() => addProgramToMajor(programName)}
                                                                    className="px-3 py-2 text-sm bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                                                                >
                                                                    + {programName}
                                                                </button>
                                                            );
                                                        })
                                                    }
                                                </div>

                                                {/* Selected programs display */}
                                                {majorPrograms.length > 0 && (
                                                    <div>
                                                        <p className="text-xs text-gray-600 mb-2">Selected Programs:</p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {majorPrograms.map((program, index) => (
                                                                <div
                                                                    key={index}
                                                                    className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded text-xs border border-green-200"
                                                                >
                                                                    <span>{program}</span>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => removeProgramFromMajor(program)}
                                                                        className="text-green-600 hover:text-green-800"
                                                                        title="Remove program"
                                                                    >
                                                                        <FaTimes className="text-xs" />
                                                                    </button>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                <p className="text-xs text-gray-500">
                                                    Select programs available for this major (optional)
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Tombol Add Major */}
                                    <div className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            onClick={addMajor}
                                            disabled={!currentMajor || !majorRanking.trim()}
                                            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                                        >
                                            Add Major
                                        </button>

                                        <p className="text-xs text-gray-500">
                                            Select a major, enter its ranking, and optionally add specific requirements
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* List majors yang sudah ditambahkan */}
                            {formData.majors.length > 0 && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Added Majors:
                                    </label>
                                    <div className="space-y-3">
                                        {formData.majors.map((major, index) => (
                                            <div
                                                key={index}
                                                className="p-4 bg-green-50 border border-green-200 rounded-lg"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex-1">
                                                        <div className="text-sm font-medium text-green-800">
                                                            {major.majorName}
                                                        </div>
                                                        {editingMajorIndex === index ? (
                                                            <>
                                                                <div className="flex flex-col md:flex-row gap-2 mt-1">
                                                                    <input
                                                                        type="number"
                                                                        value={editMajorRanking}
                                                                        onChange={(e) => setEditMajorRanking(e.target.value)}
                                                                        className="w-20 px-2 py-1 text-xs border border-green-300 rounded focus:ring-1 focus:ring-green-500 focus:border-green-500"
                                                                        placeholder="Rank"
                                                                        min="1"
                                                                    />
                                                                    <input
                                                                        type="url"
                                                                        value={editMajorUrl}
                                                                        onChange={(e) => setEditMajorUrl(e.target.value)}
                                                                        className="flex-1 px-2 py-1 text-xs border border-green-300 rounded focus:ring-1 focus:ring-green-500 focus:border-green-500"
                                                                        placeholder="Major website URL (opsional)"
                                                                    />
                                                                    <select
                                                                        value={editMajorCategory}
                                                                        onChange={(e) => setEditMajorCategory(e.target.value)}
                                                                        className="flex-1 px-2 py-1 text-xs border border-green-300 rounded focus:ring-1 focus:ring-green-500 focus:border-green-500"
                                                                    >
                                                                        <option value="">Select Category</option>
                                                                        {availableMajorCategories.map((category, index) => {
                                                                            const categoryName = typeof category === 'string' ? category : (category?.name || 'Unknown Category');
                                                                            return (
                                                                                <option key={index} value={categoryName}>
                                                                                    {categoryName}
                                                                                </option>
                                                                            );
                                                                        })}
                                                                    </select>
                                                                </div>
                                                                <div className="flex flex-col gap-2 mt-2">
                                                                    <textarea
                                                                        value={editMajorDescription}
                                                                        onChange={(e) => setEditMajorDescription(e.target.value)}
                                                                        className="px-2 py-1 text-xs border border-green-300 rounded focus:ring-1 focus:ring-green-500 focus:border-green-500 resize-vertical"
                                                                        placeholder="Major description (optional)"
                                                                        rows="2"
                                                                    />
                                                                    <input
                                                                        type="text"
                                                                        value={editMajorTuitionFee}
                                                                        onChange={(e) => setEditMajorTuitionFee(e.target.value)}
                                                                        className="px-2 py-1 text-xs border border-green-300 rounded focus:ring-1 focus:ring-green-500 focus:border-green-500"
                                                                        placeholder="Tuition fee (e.g., $50,000/year, optional)"
                                                                    />
                                                                </div>
                                                                <div className="flex gap-2 mt-2">
                                                                    <button
                                                                        type="button"
                                                                        onClick={saveEditMajor}
                                                                        className="text-green-600 hover:text-green-800"
                                                                        title="Save changes"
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
                                                            </>
                                                        ) : (
                                                            <>
                                                                <div className="text-xs text-green-600">
                                                                    Ranking: #{major.majorRanking}
                                                                </div>
                                                                {major.majorUrl && (
                                                                    <div className="text-xs mt-1">
                                                                        <a href={major.majorUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline break-all">{major.majorUrl}</a>
                                                                    </div>
                                                                )}
                                                                {major.majorCategory && (
                                                                    <div className="text-xs mt-1 text-gray-600">
                                                                        Category: {major.majorCategory}
                                                                    </div>
                                                                )}
                                                                {major.majorDescription && (
                                                                    <div className="text-xs mt-1 text-gray-600">
                                                                        Description: {major.majorDescription}
                                                                    </div>
                                                                )}
                                                                {major.majorTuitionFee && (
                                                                    <div className="text-xs mt-1 text-gray-600">
                                                                        Tuition: {major.majorTuitionFee}
                                                                    </div>
                                                                )}
                                                            </>
                                                        )}
                                                    </div>
                                                    {editingMajorIndex !== index && (
                                                        <div className="flex items-center gap-1 ml-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => startEditMajor(index)}
                                                                className="text-blue-600 hover:text-blue-800"
                                                                title="Edit major"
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
                                                
                                                {/* Major Requirements */}
                                                {major.majorRequirements && major.majorRequirements.length > 0 && (
                                                    <div className="mt-2 pl-4 border-l-2 border-green-300">
                                                        <div className="text-xs font-medium text-green-700 mb-1">
                                                            Major Requirements:
                                                        </div>
                                                        <div className="flex flex-wrap gap-1">
                                                            {major.majorRequirements.map((requirement, reqIndex) => (
                                                                <span
                                                                    key={reqIndex}
                                                                    className="inline-block px-2 py-1 bg-green-100 text-green-800 rounded text-xs"
                                                                >
                                                                    {(() => {
                                                                        if (typeof requirement === 'string') {
                                                                            return requirement;
                                                                        } else if (requirement && typeof requirement === 'object' && requirement.type && requirement.value) {
                                                                            return `${requirement.type}: ${requirement.value}${requirement.subItem ? ` (${requirement.subItem})` : ''}`;
                                                                        } else {
                                                                            console.warn('Invalid requirement format:', requirement);
                                                                            return 'Invalid requirement format';
                                                                        }
                                                                    })()}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                                
                                                {/* Major Programs */}
                                                {major.majorPrograms && major.majorPrograms.length > 0 && (
                                                    <div className="mt-2 pl-4 border-l-2 border-blue-300">
                                                        <div className="text-xs font-medium text-blue-700 mb-1">
                                                            Available Programs:
                                                        </div>
                                                        <div className="flex flex-wrap gap-1">
                                                            {major.majorPrograms.map((program, progIndex) => (
                                                                <span
                                                                    key={progIndex}
                                                                    className="inline-block px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs"
                                                                >
                                                                    {program}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                                
                                                {/* Edit Major Requirements */}
                                                {editingMajorIndex === index && (
                                                    <div className="mt-3 pt-3 border-t border-green-300">
                                                        <h6 className="text-xs font-medium text-green-700 mb-2">
                                                            Edit Major Requirements:
                                                        </h6>
                                                        
                                                        {/* Add requirement to editing major */}
                                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-2">
                                                            <select
                                                                value={currentRequirement}
                                                                onChange={(e) => {
                                                                    setCurrentRequirement(e.target.value);
                                                                    setCurrentRequirementSubItem('');
                                                                }}
                                                                className="px-2 py-1 text-xs border border-green-300 rounded focus:ring-1 focus:ring-green-500 focus:border-green-500"
                                                            >
                                                                <option value="">Select Requirement</option>
                                                                {availableRequirements
                                                                    .filter(req => {
                                                                        const reqName = typeof req === 'string' ? req : (req?.name || 'Unknown Requirement');
                                                                        return !getUsedRequirementTypesForEdit().includes(reqName);
                                                                    })
                                                                    .map((requirement, reqIndex) => {
                                                                        const reqName = typeof requirement === 'string' ? requirement : (requirement?.name || 'Unknown Requirement');
                                                                        return (
                                                                            <option key={reqIndex} value={reqName}>
                                                                                {reqName}
                                                                            </option>
                                                                        );
                                                                    })
                                                                }
                                                            </select>
                                                            
                                                            <select
                                                                value={currentRequirementSubItem}
                                                                onChange={(e) => setCurrentRequirementSubItem(e.target.value)}
                                                                disabled={!currentRequirement}
                                                                className="px-2 py-1 text-xs border border-green-300 rounded focus:ring-1 focus:ring-green-500 focus:border-green-500 disabled:bg-gray-100"
                                                            >
                                                                <option value="">Select Sub-Type</option>
                                                                {currentRequirement && (() => {
                                                                    const selectedReq = availableRequirements.find(req => {
                                                                        const reqName = typeof req === 'string' ? req : req.name;
                                                                        return reqName === currentRequirement;
                                                                    });
                                                                    
                                                                    if (selectedReq && typeof selectedReq === 'object' && selectedReq.subItems) {
                                                                        return selectedReq.subItems.map((subItem, index) => (
                                                                            <option key={index} value={subItem?.name || 'Unknown SubItem'}>
                                                                                {subItem?.name || 'Unknown SubItem'}
                                                                            </option>
                                                                        ));
                                                                    }
                                                                    return [];
                                                                })()}
                                                            </select>
                                                            
                                                            <input
                                                                type="text"
                                                                placeholder="Requirement value"
                                                                value={requirementValue}
                                                                onChange={(e) => setRequirementValue(e.target.value)}
                                                                disabled={!currentRequirement}
                                                                className="px-2 py-1 text-xs border border-green-300 rounded focus:ring-1 focus:ring-green-500 focus:border-green-500 disabled:bg-gray-100"
                                                            />
                                                            
                                                            <button
                                                                type="button"
                                                                onClick={addRequirementToEditMajor}
                                                                disabled={!currentRequirement || !requirementValue.trim()}
                                                                className="px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600 disabled:bg-gray-300"
                                                            >
                                                                Add Req
                                                            </button>
                                                        </div>
                                                        
                                                        {/* List edit major requirements */}
                                                        {editMajorRequirements.length > 0 && (
                                                            <div className="space-y-1">
                                                                {editMajorRequirements.map((requirement, reqIndex) => (
                                                                    <div
                                                                        key={reqIndex}
                                                                        className="flex items-center justify-between p-1 bg-green-100 border border-green-200 rounded text-xs"
                                                                    >
                                                                <span className="text-green-800">
                                                                    {(() => {
                                                                        if (typeof requirement === 'string') {
                                                                            return requirement;
                                                                        } else if (requirement && typeof requirement === 'object' && requirement.type && requirement.value) {
                                                                            return `${requirement.type}: ${requirement.value}${requirement.subItem ? ` (${requirement.subItem})` : ''}`;
                                                                        } else {
                                                                            console.warn('Invalid requirement format:', requirement);
                                                                            return 'Invalid requirement format';
                                                                        }
                                                                    })()}
                                                                </span>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => removeRequirementFromEditMajor(reqIndex)}
                                                                            className="text-green-600 hover:text-green-800"
                                                                            title="Remove requirement"
                                                                        >
                                                                            <FaTimes className="text-xs" />
                                                                        </button>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                {/* Edit Major Programs */}
                                                {editingMajorIndex === index && (
                                                    <div className="mt-3 pt-3 border-t border-blue-300">
                                                        <h6 className="text-xs font-medium text-blue-700 mb-2">
                                                            Edit Major Programs:
                                                        </h6>
                                                    
                                                    {/* Programs selection for editing */}
                                                    <div className="space-y-2">
                                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-1">
                                                            {availablePrograms
                                                                .filter(program => {
                                                                    const programName = typeof program === 'string' ? program : (program?.name || 'Unknown Program');
                                                                    return !editMajorPrograms.includes(programName);
                                                                })
                                                                .map((program, progIndex) => {
                                                                    const programName = typeof program === 'string' ? program : (program?.name || 'Unknown Program');
                                                                    return (
                                                                        <button
                                                                            key={progIndex}
                                                                            type="button"
                                                                            onClick={() => setEditMajorPrograms(prev => [...prev, programName])}
                                                                            className="px-2 py-1 text-xs bg-blue-50 text-blue-700 border border-blue-200 rounded hover:bg-blue-100 transition-colors"
                                                                        >
                                                                            + {programName}
                                                                        </button>
                                                                    );
                                                                })
                                                            }
                                                        </div>

                                                        {/* List edit major programs */}
                                                        {editMajorPrograms.length > 0 && (
                                                            <div>
                                                                <p className="text-xs text-blue-600 mb-1">Selected Programs:</p>
                                                                <div className="flex flex-wrap gap-1">
                                                                    {editMajorPrograms.map((program, progIndex) => (
                                                                        <div
                                                                            key={progIndex}
                                                                            className="flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs border border-blue-200"
                                                                        >
                                                                            <span>{program}</span>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => setEditMajorPrograms(prev => prev.filter((_, i) => i !== progIndex))}
                                                                                className="text-blue-600 hover:text-blue-800"
                                                                                title="Remove program"
                                                                            >
                                                                                <FaTimes className="text-xs" />
                                                                            </button>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}

                                                        <p className="text-xs text-gray-500">
                                                            Select programs available for this major (optional)
                                                        </p>
                                                    </div>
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

                    {/* Ranking */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            University Ranking *
                        </label>
                        <input
                            type="number"
                            value={formData.ranking}
                            onChange={(e) => handleInputChange('ranking', e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter university ranking"
                            min="1"
                        />
                        {errors.ranking && (
                            <p className="text-sm text-red-600 mt-1">{errors.ranking}</p>
                        )}
                    </div>

                    {/* Tuition Fee */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Tuition Fee (USD) *
                        </label>
                        <input
                            type="number"
                            value={formData.tuitionFee}
                            onChange={(e) => handleInputChange('tuitionFee', e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter tuition fee in USD"
                            min="0"
                        />
                        {errors.tuitionFee && (
                            <p className="text-sm text-red-600 mt-1">{errors.tuitionFee}</p>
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
                            placeholder="Enter university description"
                        />
                        {errors.description && (
                            <p className="text-sm text-red-600 mt-1">{errors.description}</p>
                        )}
                    </div>

                    {/* University Image */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            University Image
                        </label>
                        <div className="space-y-3">
                            <input
                                type="text"
                                value={formData.image}
                                onChange={(e) => handleInputChange('image', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Enter image URL"
                            />
                            {formData.image && (
                                <div className="border border-gray-200 rounded-lg p-3">
                                    <img
                                        src={formData.image}
                                        alt="University preview"
                                        className="w-full h-48 object-cover rounded"
                                        onError={(e) => {
                                            e.target.style.display = 'none';
                                            e.target.nextSibling.style.display = 'flex';
                                        }}
                                    />
                                    <div className="hidden items-center justify-center h-48 bg-gray-100 text-gray-500 rounded">
                                        <FaImage className="text-4xl" />
                                    </div>
                                </div>
                            )}
                        </div>
                        {errors.image && (
                            <p className="text-sm text-red-600 mt-1">{errors.image}</p>
                        )}
                    </div>

                    {/* Web Address */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            University Website
                        </label>
                        <input
                            type="url"
                            value={formData.webAddress}
                            onChange={(e) => handleInputChange('webAddress', e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter university website URL"
                        />
                        {errors.webAddress && (
                            <p className="text-sm text-red-600 mt-1">{errors.webAddress}</p>
                        )}
                    </div>

                    {/* Submit Buttons */}
                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2 text-gray-700 cursor-pointer bg-gray-200 rounded-lg hover:bg-gray-300 focus:ring-2 focus:ring-gray-400"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            onClick={() => console.log('=== SUBMIT BUTTON CLICKED ===')}
                            className="px-6 py-2 bg-blue-600 text-white cursor-pointer rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition-colors"
                        >
                            {university ? 'Update University' : 'Add University'}
                        </button>
                    </div>
                </form>
                    </div>
                </div>
                </div>
                
                {/* CSV Uploader Modal - shown on the right when active */}
                {isCSVModalOpen && (
                    <div className="w-[45vw] bg-white rounded-2xl max-h-[95vh] overflow-hidden shadow-2xl">
                        <CSVUploader
                            isOpen={isCSVModalOpen}
                            onClose={() => setIsCSVModalOpen(false)}
                            collectionName="universities"
                            title={university?.id ? `Update ${university.name} via CSV` : "Upload Universities CSV"}
                            onUploadComplete={handleCSVUploadComplete}
                            updateMode={!!university?.id}
                            targetUniversityId={university?.id}
                            targetUniversityName={university?.name}
                            embedded={true}
                        />
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
};

export default UniversityModal;
