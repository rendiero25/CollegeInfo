import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { FaTimes, FaPlus, FaTrash, FaUniversity, FaGraduationCap, FaSync } from 'react-icons/fa';
import { doc, getDoc, getDocs, collection, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../firebase/config';

// Component for each university row in the table
const UniversityTableRow = ({ 
    university, 
    universityIndex, 
    displayName, 
    availableMajors, 
    onAddMajor, 
    onRemoveMajor, 
    onRemoveUniversity, 
    isLoading 
}) => {
    const [selectedMajor, setSelectedMajor] = useState('');

    console.log(`🏫 RENDERING UniversityTableRow ${universityIndex}:`, {
        universityData: university,
        displayName: displayName,
        majorsCount: university.majors?.length || 0,
        majors: university.majors,
        availableMajors: availableMajors,
        availableMajorsCount: availableMajors?.length || 0
    });

    const handleAddMajor = () => {
        if (selectedMajor) {
            console.log(`Adding major "${selectedMajor}" to university index ${universityIndex}`);
            if (selectedMajor === "ALL_MAJORS") {
                // Add all available majors at once
                onAddMajor(universityIndex, "ALL_MAJORS", availableMajors);
            } else {
                // Add single major
                onAddMajor(universityIndex, selectedMajor);
            }
            setSelectedMajor('');
        }
    };

    return (
        <tr className="hover:bg-gray-50">
            <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                    <FaUniversity className="text-blue-500 mr-2 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-gray-900 truncate" title={displayName}>
                            {displayName}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                            ID: {university.universityId} | {university.majors.length} major{university.majors.length !== 1 ? 's' : ''}
                        </div>
                    </div>
                </div>
            </td>
            <td className="px-6 py-4">
                <div className="flex flex-wrap gap-1 max-w-xs">
                    {university.majors && university.majors.length > 0 ? (
                        university.majors.map((major, majorIndex) => (
                            <span
                                key={`${universityIndex}-${majorIndex}-${major}`}
                                className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 rounded-md text-xs max-w-[120px]"
                                title={major}
                            >
                                <span className="truncate">{major}</span>
                                <button
                                    type="button"
                                    onClick={() => onRemoveMajor(universityIndex, majorIndex)}
                                    className="ml-1 text-blue-600 hover:text-blue-800 flex-shrink-0"
                                    disabled={isLoading}
                                    title={`Remove ${major}`}
                                >
                                    <FaTimes className="text-xs" />
                                </button>
                            </span>
                        ))
                    ) : (
                        <span className="text-xs text-gray-400">No majors</span>
                    )}
                </div>
            </td>
            <td className="px-6 py-4">
                {availableMajors && availableMajors.length > 0 ? (
                    <div className="flex gap-2">
                        <select
                            value={selectedMajor}
                            onChange={(e) => setSelectedMajor(e.target.value)}
                            className="text-xs px-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                            disabled={isLoading}
                        >
                            <option value="">Select major...</option>
                            {availableMajors.length > 1 && (
                                <option value="ALL_MAJORS" className="font-semibold text-blue-600">
                                    🎯 Add All Majors ({availableMajors.length})
                                </option>
                            )}
                            {availableMajors.map((major, index) => {
                                // Handle both string and object formats with null safety
                                const majorName = typeof major === 'string' ? major : (major?.name || 'Unknown Major');
                                const truncatedName = majorName.length > 25 ? majorName.substring(0, 22) + '...' : majorName;
                                return (
                                    <option key={`${universityIndex}-available-${index}`} value={majorName} title={majorName}>
                                        {truncatedName}
                                    </option>
                                );
                            })}
                        </select>
                        <button
                            type="button"
                            onClick={handleAddMajor}
                            disabled={!selectedMajor || isLoading}
                            className={`px-2 py-1 text-white text-xs rounded disabled:bg-gray-300 ${
                                selectedMajor === "ALL_MAJORS" 
                                    ? "bg-green-500 hover:bg-green-600" 
                                    : "bg-blue-500 hover:bg-blue-600"
                            }`}
                            title={selectedMajor === "ALL_MAJORS" ? "Add all available majors" : "Add selected major"}
                        >
                            {selectedMajor === "ALL_MAJORS" ? (
                                <span className="flex items-center gap-1">
                                    <FaPlus className="text-xs" />
                                    All
                                </span>
                            ) : (
                                <FaPlus className="text-xs" />
                            )}
                        </button>
                    </div>
                ) : (
                    <span className="text-xs text-gray-400">All majors added</span>
                )}
            </td>
            <td className="px-6 py-4 text-center">
                <button
                    type="button"
                    onClick={() => onRemoveUniversity(universityIndex)}
                    className="text-red-600 hover:text-red-800 p-1"
                    title="Remove entire university"
                    disabled={isLoading}
                >
                    <FaTrash className="text-sm" />
                </button>
            </td>
        </tr>
    );
};

const ScholarshipModal = ({ isOpen, onClose, scholarship, onSave, universities: propUniversities }) => {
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
    const [successMessage, setSuccessMessage] = useState('');
    const [isLoading, _setIsLoading] = useState(false);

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

    // Separate function to reload only universities quietly (without loading state)
    const refreshUniversitiesQuietly = useCallback(async () => {
        try {
            const universitiesSnapshot = await getDocs(collection(db, 'universities'));
            const universitiesData = universitiesSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            // Only update if data actually changed
            if (universitiesData.length !== universities.length) {
                setUniversities(universitiesData);
                console.log('🔄 Universities quietly refreshed:', universitiesData.length);
            }
        } catch (error) {
            console.error('❌ Error quietly refreshing universities:', error);
        }
    }, [universities.length]);

    useEffect(() => {
        let interval;
        if (isOpen) {
            loadMetadata();
            // Set up real-time university refresh when modal opens
            interval = setInterval(() => {
                refreshUniversitiesQuietly();
            }, 2000); // Check every 2 seconds
        }
        
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isOpen, refreshUniversitiesQuietly]);

    // Use universities from props if available (for real-time updates)
    useEffect(() => {
        if (propUniversities && propUniversities.length > 0) {
            setUniversities(propUniversities);
            console.log('Universities updated from props:', propUniversities.length);
        }
    }, [propUniversities]);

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

    // Debug effect to monitor universities array changes
    useEffect(() => {
        console.log('=== UNIVERSITIES ARRAY CHANGED ===');
        console.log('Current universities count:', formData.universities.length);
        console.log('Universities data:', JSON.stringify(formData.universities, null, 2));
        console.log('Universities summary:');
        formData.universities.forEach((uni, index) => {
            console.log(`  ${index + 1}. ${uni.universityName} (${uni.majors.length} majors: ${uni.majors.join(', ')})`);
        });
        console.log('=== END UNIVERSITIES ARRAY LOG ===');
    }, [formData.universities]);

    useEffect(() => {
        console.log('=== SCHOLARSHIP DATA RECEIVED ===');
        console.log('scholarship prop:', scholarship);
        console.log('universities prop:', universities);
        
        if (scholarship) {
            console.log('Processing scholarship data...');
            console.log('scholarship.university (old format):', scholarship.university);
            console.log('scholarship.majors (old format):', scholarship.majors);
            console.log('scholarship.universities (new format):', scholarship.universities);
            
            // Special debug for LPDP scholarship
            if (scholarship.name && scholarship.name.includes('LPDP')) {
                console.log('🎓 SPECIAL DEBUG FOR LPDP SCHOLARSHIP:');
                console.log('Name:', scholarship.name);
                console.log('Universities array:', JSON.stringify(scholarship.universities, null, 2));
                console.log('Number of universities:', scholarship.universities?.length || 0);
                
                if (scholarship.universities) {
                    scholarship.universities.forEach((uni, index) => {
                        console.log(`🏫 University ${index + 1}:`);
                        console.log(`   ID: ${uni.universityId}`);
                        console.log(`   Name: ${uni.universityName}`);
                        console.log(`   Majors (${uni.majors?.length || 0}):`, uni.majors);
                    });
                }
            }
            
            // Convert old format to new format if needed
            let universityArray = [];
            if (scholarship.university && scholarship.majors && !scholarship.universities) {
                // Old format: single university with majors array
                console.log('Using OLD format conversion');
                const universityData = universities.find(uni => uni.id === scholarship.university);
                universityArray = [{
                    universityId: scholarship.university,
                    universityName: universityData ? universityData.name : `University (ID: ${scholarship.university})`,
                    majors: scholarship.majors || []
                }];
            } else if (scholarship.universities && Array.isArray(scholarship.universities)) {
                // New format: universities array - verify university names from database
                console.log('Using NEW format - processing universities array');
                console.log('Original universities array length:', scholarship.universities.length);
                console.log('Original universities array:', JSON.stringify(scholarship.universities, null, 2));
                
                universityArray = scholarship.universities.map((uni, index) => {
                    const universityData = universities.find(u => u.id === uni.universityId);
                    console.log(`Processing university ${index + 1} (${uni.universityId}):`, {
                        originalData: uni,
                        foundInDatabase: !!universityData,
                        databaseName: universityData?.name,
                        originalName: uni.universityName,
                        majors: uni.majors,
                        majorCount: uni.majors?.length || 0
                    });
                    
                    return {
                        universityId: uni.universityId,
                        universityName: universityData ? universityData.name : (uni.universityName || `University (ID: ${uni.universityId})`),
                        majors: uni.majors || []
                    };
                });
            } else {
                console.log('No valid university data format found');
                universityArray = [];
            }

            console.log('=== FINAL UNIVERSITY ARRAY PROCESSING ===');
            console.log('Final universityArray to be set:', JSON.stringify(universityArray, null, 2));
            console.log('Universities count:', universityArray.length);
            
            // Special debug for LPDP after processing
            if (scholarship.name && scholarship.name.includes('LPDP')) {
                console.log('🎓 LPDP AFTER PROCESSING:');
                console.log('Final university array length:', universityArray.length);
                universityArray.forEach((uni, index) => {
                    console.log(`🏫 Processed University ${index + 1}:`);
                    console.log(`   ID: ${uni.universityId}`);
                    console.log(`   Name: ${uni.universityName}`);
                    console.log(`   Majors (${uni.majors?.length || 0}):`, uni.majors);
                });
            }

            console.log('=== ELIGIBILITY DEBUG ===');
            console.log('scholarship.eligibility:', scholarship.eligibility);
            console.log('Type of scholarship.eligibility:', typeof scholarship.eligibility);
            console.log('Is array:', Array.isArray(scholarship.eligibility));
            
            const processedEligibility = Array.isArray(scholarship.eligibility) ? scholarship.eligibility : (scholarship.eligibility ? [scholarship.eligibility] : []);
            console.log('Processed eligibility:', processedEligibility);
            
            setFormData({
                name: scholarship.name || '',
                country: scholarship.country || '',
                description: scholarship.description || '',
                eligibility: processedEligibility,
                link: scholarship.link || '',
                type: scholarship.type || '',
                universities: universityArray
            });
            setNewEligibility('');
        } else {
            console.log('No scholarship data - creating new scholarship');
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
        
        console.log('=== END SCHOLARSHIP DATA PROCESSING ===');
    }, [scholarship, isOpen, universities]);

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) newErrors.name = 'Scholarship name is required';
        if (!formData.country.trim()) newErrors.country = 'Country is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';
        if (!Array.isArray(formData.eligibility) || formData.eligibility.length === 0) newErrors.eligibility = 'At least one eligibility requirement is required';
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
    };    // Add major to selected university (improved workflow)
    const addMajorToUniversity = () => {
        if (currentUniversity && currentMajor) {
            const selectedUniversity = universities.find(uni => uni.id === currentUniversity);
            if (!selectedUniversity) {
                console.error('Selected university not found:', currentUniversity);
                return;
            }

            console.log('=== ADDING MAJOR TO UNIVERSITY ===');
            console.log('University ID:', currentUniversity);
            console.log('Major:', currentMajor);
            console.log('Current universities in form:', formData.universities.length);

            // Check if university already exists in form data
            const existingUniversityIndex = formData.universities.findIndex(
                uni => uni.universityId === currentUniversity
            );

            if (currentMajor === "ALL_MAJORS") {
                // Handle "Add All Majors" case
                const availableMajors = availableMajorsForCurrent.filter(major => {
                    const existingUniversity = formData.universities.find(
                        uni => uni.universityId === currentUniversity
                    );
                    return !existingUniversity || !existingUniversity.majors.includes(major);
                });

                if (availableMajors.length === 0) {
                    setErrors(prev => ({
                        ...prev,
                        universities: `All majors are already added to ${selectedUniversity.name}`
                    }));
                    setTimeout(() => {
                        setErrors(prev => ({
                            ...prev,
                            universities: undefined
                        }));
                    }, 3000);
                    return;
                }

                if (existingUniversityIndex >= 0) {
                    // University exists, add all available majors
                    const existingUniversity = formData.universities[existingUniversityIndex];
                    const updatedUniversities = [...formData.universities];
                    updatedUniversities[existingUniversityIndex] = {
                        ...existingUniversity,
                        majors: [...existingUniversity.majors, ...availableMajors]
                    };
                    
                    setFormData(prev => ({
                        ...prev,
                        universities: updatedUniversities
                    }));

                    setSuccessMessage(`✅ Added ALL ${availableMajors.length} majors to ${selectedUniversity.name}! (${existingUniversity.majors.length + availableMajors.length} majors total)`);
                } else {
                    // Add new university with all majors
                    const newUniversity = {
                        universityId: currentUniversity,
                        universityName: selectedUniversity.name,
                        majors: [...availableMajors]
                    };

                    setFormData(prev => ({
                        ...prev,
                        universities: [...prev.universities, newUniversity]
                    }));

                    setSuccessMessage(`✅ Added NEW university: ${selectedUniversity.name} with ALL ${availableMajors.length} majors!`);
                }

                setCurrentMajor('');
                setTimeout(() => setSuccessMessage(''), 4000);
                return;
            }

            // Handle single major addition (existing logic)
            if (existingUniversityIndex >= 0) {
                // University exists, add major if not already present
                const existingUniversity = formData.universities[existingUniversityIndex];
                
                if (!existingUniversity.majors.includes(currentMajor)) {
                    const updatedUniversities = [...formData.universities];
                    updatedUniversities[existingUniversityIndex] = {
                        ...existingUniversity,
                        majors: [...existingUniversity.majors, currentMajor]
                    };
                    
                    console.log('Adding major to existing university. Updated array:', updatedUniversities);
                    
                    setFormData(prev => ({
                        ...prev,
                        universities: updatedUniversities
                    }));

                    // Clear only the major selection for easy multiple addition
                    setCurrentMajor('');
                    
                    const totalMajorsForUni = existingUniversity.majors.length + 1;
                    setSuccessMessage(`✅ Added ${currentMajor} to ${selectedUniversity.name}! (${totalMajorsForUni} majors total)`);
                    
                    setTimeout(() => setSuccessMessage(''), 3000);
                } else {
                    setErrors(prev => ({
                        ...prev,
                        universities: `${currentMajor} is already added to ${selectedUniversity.name}`
                    }));
                    return;
                }
            } else {
                // Add new university with major - THIS IS CRITICAL FOR APPEND BEHAVIOR
                const newUniversity = {
                    universityId: currentUniversity,
                    universityName: selectedUniversity.name,
                    majors: [currentMajor]
                };

                console.log('=== ADDING NEW UNIVERSITY (APPEND MODE) ===');
                console.log('Before adding - Current universities:', formData.universities.length);
                console.log('New university to add:', newUniversity);

                setFormData(prev => {
                    const newUniversitiesArray = [...prev.universities, newUniversity];
                    console.log('After adding - New universities array:', newUniversitiesArray.length);
                    console.log('Full array:', JSON.stringify(newUniversitiesArray, null, 2));
                    return {
                        ...prev,
                        universities: newUniversitiesArray
                    };
                });

                // Clear only the major selection, keep university selected for adding more majors
                setCurrentMajor('');
                
                setSuccessMessage(`✅ Added NEW university: ${selectedUniversity.name} with ${currentMajor}! You can add more majors to this university.`);
                setTimeout(() => setSuccessMessage(''), 4000);
            }

            // Clear errors
            if (errors.universities) {
                setErrors(prev => ({
                    ...prev,
                    universities: undefined
                }));
            }
        } else {
            console.log('Missing university or major selection:', { currentUniversity, currentMajor });
        }
    };

    // Handle university selection change
    const handleUniversityChange = (universityId) => {
        setCurrentUniversity(universityId);
        setSuccessMessage(''); // Clear success message when user takes new action
        // Clear major selection when university changes
        setCurrentMajor('');
    };

    // Handle major selection change
    const handleMajorChange = (major) => {
        setCurrentMajor(major);
        setSuccessMessage(''); // Clear success message when user takes new action
    };

    // Add function to start adding a new university (clears selection completely)
    const addNewUniversity = () => {
        console.log('=== SWITCHING TO NEW UNIVERSITY MODE ===');
        console.log('Current universities count:', formData.universities.length);
        
        setCurrentUniversity('');
        setCurrentMajor('');
        setAvailableMajorsForCurrent([]);
        setSuccessMessage(''); // Clear success message when user takes new action
        
        // Clear any existing errors
        if (errors.universities) {
            setErrors(prev => ({
                ...prev,
                universities: undefined
            }));
        }
        
        console.log('Ready to add new university. Total universities so far:', formData.universities.length);
    };

    // Add specific major to specific university (for editing existing universities)
    const addMajorToSpecificUniversity = (universityIndex, newMajor, availableMajors = null) => {
        if (!newMajor.trim()) return;

        console.log('=== ADDING MAJOR TO SPECIFIC UNIVERSITY (TABLE EDIT) ===');
        console.log('University index:', universityIndex);
        console.log('New major:', newMajor);
        console.log('Available majors:', availableMajors);
        console.log('Current universities before update:', formData.universities.length);

        const updatedUniversities = [...formData.universities];
        const university = updatedUniversities[universityIndex];
        
        if (newMajor === "ALL_MAJORS" && availableMajors && availableMajors.length > 0) {
            // Add all available majors at once
            const majorsToAdd = availableMajors.filter(major => {
                const majorName = typeof major === 'string' ? major : (major?.name || major?.majorName || 'Unknown Major');
                return !university.majors.includes(majorName);
            });
            
            if (majorsToAdd.length > 0) {
                const normalizedMajors = majorsToAdd.map(major => 
                    typeof major === 'string' ? major : (major?.name || major?.majorName || 'Unknown Major')
                );
                
                university.majors = [...university.majors, ...normalizedMajors];
                
                console.log('Added all majors:', normalizedMajors);
                console.log('Updated university:', university);
                console.log('New majors for this university:', university.majors);
                
                setFormData(prev => ({
                    ...prev,
                    universities: updatedUniversities
                }));
                
                setSuccessMessage(`✅ Added ALL ${normalizedMajors.length} majors to ${university.universityName}! (${university.majors.length} majors total)`);
                setTimeout(() => setSuccessMessage(''), 3000);
            } else {
                setErrors(prev => ({
                    ...prev,
                    universities: `All majors are already added to ${university.universityName}`
                }));
                setTimeout(() => {
                    setErrors(prev => ({
                        ...prev,
                        universities: undefined
                    }));
                }, 3000);
            }
        } else if (newMajor !== "ALL_MAJORS") {
            // Add single major (existing logic)
            if (!university.majors.includes(newMajor)) {
                university.majors = [...university.majors, newMajor];
                
                console.log('Updated university:', university);
                console.log('New majors for this university:', university.majors);
                
                setFormData(prev => ({
                    ...prev,
                    universities: updatedUniversities
                }));
                
                setSuccessMessage(`✅ Added ${newMajor} to ${university.universityName}! (${university.majors.length} majors total)`);
                setTimeout(() => setSuccessMessage(''), 2000);
            } else {
                setErrors(prev => ({
                    ...prev,
                    universities: `${newMajor} is already added to ${university.universityName}`
                }));
                setTimeout(() => {
                    setErrors(prev => ({
                        ...prev,
                        universities: undefined
                    }));
                }, 3000);
            }
        }
    };

    // Remove major from university
    const removeMajorFromUniversity = (universityIndex, majorIndex) => {
        const updatedUniversities = [...formData.universities];
        const removedMajor = updatedUniversities[universityIndex].majors[majorIndex];
        updatedUniversities[universityIndex].majors.splice(majorIndex, 1);
        
        // Remove university if no majors left
        if (updatedUniversities[universityIndex].majors.length === 0) {
            updatedUniversities.splice(universityIndex, 1);
            setSuccessMessage(`✅ Removed ${updatedUniversities[universityIndex]?.universityName || 'university'} (no majors left)`);
        } else {
            setSuccessMessage(`✅ Removed ${removedMajor} from ${updatedUniversities[universityIndex].universityName}`);
        }

        setFormData(prev => ({
            ...prev,
            universities: updatedUniversities
        }));
        
        setTimeout(() => setSuccessMessage(''), 2000);
    };

    // Remove entire university
    const removeUniversity = (universityIndex) => {
        const universityName = formData.universities[universityIndex].universityName;
        const updatedUniversities = formData.universities.filter((_, index) => index !== universityIndex);
        
        setFormData(prev => ({
            ...prev,
            universities: updatedUniversities
        }));
        
        setSuccessMessage(`✅ Removed ${universityName} completely`);
        setTimeout(() => setSuccessMessage(''), 2000);
    };

    // Fungsi untuk menambahkan eligibility
    const addEligibility = () => {
        if (newEligibility.trim()) {
            setFormData(prev => ({
                ...prev,
                eligibility: [...(Array.isArray(prev.eligibility) ? prev.eligibility : []), newEligibility.trim()]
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
            eligibility: Array.isArray(prev.eligibility) ? prev.eligibility.filter((_, i) => i !== index) : []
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

        // Remove loading states for smoother experience

        const timeoutId = setTimeout(() => {
            // Remove loading states for smoother experience
            setErrors({ general: 'Save operation timed out. Please try again.' });
        }, 30000);

        try {
            console.log('=== SAVING SCHOLARSHIP - COMPREHENSIVE LOG ===');
            console.log('Mode:', scholarship ? 'EDIT' : 'CREATE');
            console.log('Original scholarship data:', scholarship);
            console.log('Form data to save:', JSON.stringify(formData, null, 2));
            console.log('Universities count:', formData.universities.length);
            console.log('=== UNIVERSITIES VERIFICATION ===');
            
            let totalMajors = 0;
            formData.universities.forEach((uni, index) => {
                totalMajors += uni.majors.length;
                console.log(`University ${index + 1}:`, {
                    id: uni.universityId,
                    name: uni.universityName,
                    majors: uni.majors,
                    majorCount: uni.majors.length
                });
            });
            
            console.log('Total majors across all universities:', totalMajors);
            console.log('=== BEGINNING SAVE OPERATION ===');

            // Save scholarship first - this is the critical operation
            const savedData = await onSave(formData);
            console.log('Scholarship save completed. Result:', savedData);

            // Update universities' scholarships arrays for all selected universities
            console.log('=== UPDATING UNIVERSITY SCHOLARSHIPS ARRAYS ===');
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
            console.log('=== SCHOLARSHIP SAVE COMPLETED SUCCESSFULLY ===');
            console.log('✅ Scholarship saved with', formData.universities.length, 'universities');
            console.log('✅ Total majors saved:', formData.universities.reduce((total, uni) => total + uni.majors.length, 0));
            console.log('✅ Universities updated in database');
            
            // Show success message briefly before closing
            setSuccessMessage(`✅ Scholarship "${formData.name}" saved successfully with ${formData.universities.length} universities!`);
            
            // Close modal after showing success
            setTimeout(() => {
                onClose();
            }, 1000);
        } catch (error) {
            clearTimeout(timeoutId);
            console.error('=== ERROR SAVING SCHOLARSHIP ===');
            console.error('Error details:', error);

            if (error.code === 'permission-denied') {
                setErrors({ general: 'Permission denied: Unable to save scholarship' });
            } else {
                setErrors({ general: error.message || 'Failed to save scholarship. Please try again.' });
            }
        } finally {
            // Remove loading states for smoother experience
        }
    };

    if (!isOpen) return null;

    return createPortal(
        <div className="fixed inset-0 bg-black/80 bg-opacity-80 flex items-center justify-center p-4 z-[9999]">
            <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[95vh] overflow-hidden shadow-2xl transform transition-all duration-300 scale-100">
                {/* Header dengan background gradient */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <h2 className="text-2xl font-bold text-white">
                                {scholarship ? 'Edit Scholarship' : 'Add New Scholarship'}
                            </h2>
                            {/* {scholarship && (
                                <span className="px-3 py-1 bg-white bg-opacity-20 text-white text-sm font-medium rounded-full">
                                    Editing: {scholarship.name}
                                </span>
                            )} */}
                        </div>
                        <button
                            onClick={onClose}
                            disabled={isLoading}
                            className="text-white hover:text-gray-200 transition-colors p-2 hover:bg-white hover:bg-opacity-20 rounded-full disabled:opacity-50"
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
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded overflow-hidden">
                            <p className="break-words">{errors.general}</p>
                        </div>
                    )}

                    {/* Success Message */}
                    {successMessage && (
                        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded overflow-hidden">
                            <p className="break-words">{successMessage}</p>
                        </div>
                    )}

                    {/* Loading Metadata */}
                    {loadingMetadata && (
                        <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded">
                            Loading metadata...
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
                                <p className="text-sm text-red-600 mt-1 break-words">{errors.name}</p>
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
                                <p className="text-sm text-red-600 mt-1 break-words">{errors.country}</p>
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
                                {scholarshipTypes.map((type, index) => {
                                    // Handle both string and object formats with null safety
                                    const typeName = typeof type === 'string' ? type : (type?.name || 'Unknown Type');
                                    return (
                                        <option key={index} value={typeName}>
                                            {typeName}
                                        </option>
                                    );
                                })}
                            </select>
                            {errors.type && (
                                <p className="text-sm text-red-600 mt-1 break-words">{errors.type}</p>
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
                                <p className="text-sm text-red-600 mt-1 break-words">{errors.link}</p>
                            )}
                        </div>
                    </div>

                    {/* Universities and Majors Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <FaUniversity className="inline mr-2" />
                            Universities and Majors *
                        </label>

                        {/* Improved University and Major Form */}
                        <div className="p-4 border border-gray-200 rounded-lg bg-gray-50 mb-4">
                            <div className="flex justify-between items-center mb-4">
                                <div>
                                    <h4 className="text-sm font-medium text-gray-700">
                                        {scholarship ? '📝 Add MORE Universities & Majors' : '➕ Add Universities & Majors'}
                                    </h4>
                                    <p className="text-xs text-gray-500 mt-1">
                                        {scholarship 
                                            ? `EDIT MODE: Add more universities or majors (they will be ADDED, not replaced)` 
                                            : 'Choose a university, then add multiple majors to it'
                                        }
                                    </p>
                                    {scholarship && formData.universities.length > 0 && (
                                        <p className="text-xs text-green-600 mt-1 font-medium">
                                            ✅ Current: {formData.universities.length} universit{formData.universities.length !== 1 ? 'ies' : 'y'} | 
                                            ➕ Add more below (unlimited)
                                        </p>
                                    )}
                                </div>
                                {formData.universities.length > 0 && (
                                    <div className="flex gap-2">
                                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                                            {formData.universities.length} universities
                                        </span>
                                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                                            {formData.universities.reduce((total, uni) => total + uni.majors.length, 0)} majors
                                        </span>
                                    </div>
                                )}
                            </div>
                            
                            {/* Step 1: University Selection */}
                            <div className="mb-4">
                                <label className="block text-xs font-medium text-gray-600 mb-2">
                                    Step 1: Select University
                                </label>
                                <div className="flex gap-2">
                                    <select
                                        value={currentUniversity}
                                        onChange={(e) => handleUniversityChange(e.target.value)}
                                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        disabled={isLoading}
                                    >
                                        <option value="">Choose a university...</option>
                                        {universities.map((university) => {
                                            const displayText = `${university.name} - ${university.country}`;
                                            const truncatedText = displayText.length > 50 ? displayText.substring(0, 47) + '...' : displayText;
                                            return (
                                                <option key={university.id} value={university.id} title={displayText}>
                                                    {truncatedText}
                                                </option>
                                            );
                                        })}
                                    </select>
                                    {currentUniversity && (
                                        <button
                                            type="button"
                                            onClick={addNewUniversity}
                                            className="px-3 py-2 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600 transition-colors"
                                            title="Change to a different university"
                                        >
                                            Change University
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Step 2: Major Selection (only show when university is selected) */}
                            {currentUniversity && (
                                <div className="border-t border-gray-300 pt-4">
                                    <label className="block text-xs font-medium text-gray-600 mb-2">
                                        Step 2: Add Majors to {universities.find(uni => uni.id === currentUniversity)?.name}
                                    </label>
                                    <div className="flex gap-2">
                                        <select
                                            value={currentMajor}
                                            onChange={(e) => handleMajorChange(e.target.value)}
                                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            disabled={isLoading}
                                        >
                                            <option value="">Select a major...</option>
                                            {(() => {
                                                const availableMajors = availableMajorsForCurrent
                                                    .filter(major => {
                                                        // Filter out majors that are already added to the current university
                                                        const existingUniversity = formData.universities.find(
                                                            uni => uni.universityId === currentUniversity
                                                        );
                                                        return !existingUniversity || !existingUniversity.majors.includes(major);
                                                    });
                                                
                                                return (
                                                    <>
                                                        {availableMajors.length > 1 && (
                                                            <option value="ALL_MAJORS" className="font-semibold text-green-600">
                                                                🎯 Add All Majors ({availableMajors.length})
                                                            </option>
                                                        )}
                                                        {availableMajors.map((major, index) => {
                                                            // Handle both string and object formats with null safety
                                                            const majorName = typeof major === 'string' ? major : (major?.name || 'Unknown Major');
                                                            const truncatedName = majorName.length > 40 ? majorName.substring(0, 37) + '...' : majorName;
                                                            return (
                                                                <option key={index} value={majorName} title={majorName}>
                                                                    {truncatedName}
                                                                </option>
                                                            );
                                                        })}
                                                    </>
                                                );
                                            })()}
                                        </select>

                                        <button
                                            type="button"
                                            onClick={addMajorToUniversity}
                                            disabled={!currentMajor || isLoading}
                                            className={`px-4 py-2 text-white rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-1 ${
                                                currentMajor === "ALL_MAJORS" 
                                                    ? "bg-green-500 hover:bg-green-600" 
                                                    : "bg-blue-500 hover:bg-blue-600"
                                            }`}
                                            title={currentMajor === "ALL_MAJORS" ? "Add all available majors at once" : "Add selected major"}
                                        >
                                            <FaPlus className="text-sm" />
                                            {currentMajor === "ALL_MAJORS" ? "Add All Majors" : "Add Major"}
                                        </button>
                                    </div>
                                    
                                    {/* Current university status */}
                                    <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                                        <div className="flex justify-between items-center">
                                            <div className="min-w-0 flex-1">
                                                <p className="text-xs text-blue-800">
                                                    <strong>Working on:</strong> 
                                                    <span className="truncate ml-1" title={universities.find(uni => uni.id === currentUniversity)?.name}>
                                                        {universities.find(uni => uni.id === currentUniversity)?.name}
                                                    </span>
                                                    {formData.universities.find(uni => uni.universityId === currentUniversity) && (
                                                        <span className="ml-2 bg-blue-200 px-2 py-1 rounded text-xs flex-shrink-0">
                                                            {formData.universities.find(uni => uni.universityId === currentUniversity).majors.length} major(s) added
                                                        </span>
                                                    )}
                                                </p>
                                                <p className="text-xs text-blue-600 mt-1">
                                                    Keep selecting majors to add more, or change university above
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            
                            {/* Help text */}
                            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                                <p className="text-xs text-green-700">
                                    <strong>💡 {scholarship ? 'EDIT MODE' : 'CREATE MODE'} Instructions:</strong>
                                    <br />
                                    {scholarship ? (
                                        <>
                                            <strong>🔄 APPEND MODE:</strong> Any universities you add will be ADDED to existing ones (not replaced)
                                            <br />
                                            <strong>📋 Current Status:</strong> This scholarship already has {formData.universities.length} universit{formData.universities.length !== 1 ? 'ies' : 'y'}
                                            <br />
                                            <strong>➕ Add More:</strong> Use the form above to add unlimited additional universities
                                            <br />
                                            <strong>✏️ Edit Existing:</strong> Use the table below to modify existing universities
                                        </>
                                    ) : (
                                        <>
                                            1️⃣ <strong>Select a university</strong> from the dropdown above
                                            <br />
                                            2️⃣ <strong>Add multiple majors</strong> to that university by selecting major → clicking "Add Major"
                                            <br />
                                            3️⃣ <strong>Change university</strong> when you want to add majors to a different university
                                            <br />
                                            4️⃣ <strong>Repeat</strong> to add unlimited universities with their majors!
                                        </>
                                    )}
                                    <br />
                                    <strong>📊 Current Total:</strong> {formData.universities.length} universit{formData.universities.length !== 1 ? 'ies' : 'y'} with {formData.universities.reduce((total, uni) => total + uni.majors.length, 0)} total majors
                                </p>
                            </div>
                        </div>

                        {/* Enhanced Universities Management Table */}
                        {formData.universities.length > 0 && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-3">
                                    <FaGraduationCap className="inline mr-2" />
                                    {scholarship ? 'Edit Existing Universities & Majors' : 'Added Universities & Majors'} 
                                    <span className="ml-2 text-green-600">
                                        ({formData.universities.length} universit{formData.universities.length !== 1 ? 'ies' : 'y'} total)
                                    </span>
                                </label>
                                
                                <div className="border border-gray-200 rounded-lg overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/4">
                                                        University
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-2/5">
                                                        Majors ({formData.universities.reduce((total, uni) => total + uni.majors.length, 0)} total)
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/5">
                                                        Add Major
                                                    </th>
                                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-1/6">
                                                        Actions
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {formData.universities.map((university, uniIndex) => {
                                                    console.log(`=== RENDERING TABLE ROW ${uniIndex + 1} ===`);
                                                    console.log('University data:', JSON.stringify(university, null, 2));
                                                    console.log('University ID:', university.universityId);
                                                    console.log('University Name in data:', university.universityName);
                                                    console.log('University Majors:', university.majors);
                                                    
                                                    const universityData = universities.find(uni => uni.id === university.universityId);
                                                    const displayName = universityData ? universityData.name : 
                                                        (university.universityName || `University (ID: ${university.universityId})`);
                                                    
                                                    console.log('Found university in database:', !!universityData);
                                                    console.log('Final display name:', displayName);
                                                    console.log('Raw university majors data:', universityData?.majors);
                                                    
                                                    // Get available majors for this specific university (exclude already added majors)
                                                    let availableMajorsForThisUni = [];
                                                    if (universityData?.majors) {
                                                        if (Array.isArray(universityData.majors)) {
                                                            // Handle both formats: array of strings or array of objects
                                                            if (universityData.majors.length > 0) {
                                                                if (typeof universityData.majors[0] === 'object' && universityData.majors[0].majorName) {
                                                                    // New format: array of {majorName, majorRanking}
                                                                    availableMajorsForThisUni = universityData.majors
                                                                        .map(m => m.majorName)
                                                                        .filter(major => !university.majors.includes(major));
                                                                } else {
                                                                    // Old format: array of strings
                                                                    availableMajorsForThisUni = universityData.majors
                                                                        .filter(major => !university.majors.includes(major));
                                                                }
                                                            }
                                                        }
                                                    }
                                                    
                                                    console.log('Available majors for adding to this uni:', availableMajorsForThisUni);
                                                    console.log('=== END TABLE ROW DATA ===');
                                                    
                                                    return (
                                                        <UniversityTableRow
                                                            key={`university-${university.universityId}-${uniIndex}`}
                                                            university={university}
                                                            universityIndex={uniIndex}
                                                            displayName={displayName}
                                                            availableMajors={availableMajorsForThisUni}
                                                            onAddMajor={addMajorToSpecificUniversity}
                                                            onRemoveMajor={removeMajorFromUniversity}
                                                            onRemoveUniversity={removeUniversity}
                                                            isLoading={isLoading}
                                                        />
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                                
                                {/* Summary Statistics */}
                                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-green-800">
                                            <strong>📊 Summary:</strong> {formData.universities.length} universit{formData.universities.length !== 1 ? 'ies' : 'y'} with {formData.universities.reduce((total, uni) => total + uni.majors.length, 0)} total majors
                                        </span>
                                        <span className="text-green-600 font-medium">✓ Ready for more!</span>
                                    </div>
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
                            <p className="text-sm text-red-600 mt-1 break-words">{errors.universities}</p>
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
                            <p className="text-sm text-red-600 mt-1 break-words">{errors.description}</p>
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
                            {Array.isArray(formData.eligibility) && formData.eligibility.length > 0 && (
                                <div className="space-y-2">
                                    <h4 className="text-sm font-medium text-gray-700">Added Requirements:</h4>
                                    {(Array.isArray(formData.eligibility) ? formData.eligibility : []).map((eligibility, index) => (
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
                                <p className="text-sm text-red-600 break-words">{errors.eligibility}</p>
                            )}
                        </div>
                    </div>

                    {/* Submit Buttons */}
                    <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition-colors"
                        >
                            {scholarship ? 'Update Scholarship' : 'Add Scholarship'}
                        </button>
                    </div>
                </form>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default ScholarshipModal;