import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import Papa from 'papaparse';
import { collection, addDoc, serverTimestamp, getDocs, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../firebase/config';
import { FaUpload, FaFile, FaTimes, FaCheck, FaExclamationTriangle, FaDownload, FaEye } from 'react-icons/fa';
import CSVUnivSample from '../CSVFile/CSVUniversity.txt';
import CSVSchoSample from '../CSVFile/CSVScholarship.txt';
import CSVMetadataCountries from '../CSVFile/CSVMetadataCountries.txt';
import CSVMetadataMajors from '../CSVFile/CSVMetadataMajors.txt';
import CSVMetadataPrograms from '../CSVFile/CSVMetadataPrograms.txt';
import CSVMetadataRequirements from '../CSVFile/CSVMetadataRequirements.txt';
import CSVMetadataScholarshipsType from '../CSVFile/CSVMetadataScholarshipsType.txt';

const CSVUploader = ({ 
    isOpen, 
    onClose, 
    collectionName, 
    specificCollection = null, // For metadata collections like 'countries', 'majors', etc.
    title = "CSV Upload",
    expectedFields = [],
    onUploadComplete,
    updateMode = false, // New parameter for update mode
    targetUniversityId = null, // University ID to update when in update mode
    targetUniversityName = null, // University name for validation
    embedded = false // New prop to determine if this is embedded (no portal/backdrop)
}) => {
    const [file, setFile] = useState(null);
    const [csvData, setCsvData] = useState([]);
    const [previewData, setPreviewData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState([]);
    const [success, setSuccess] = useState('');
    const [showPreview, setShowPreview] = useState(false);
    const [uploadResults, setUploadResults] = useState(null);

    // Reset state when modal opens/closes
    React.useEffect(() => {
        if (!isOpen) {
            resetState();
        }
    }, [isOpen]);

    const resetState = () => {
        setFile(null);
        setCsvData([]);
        setPreviewData([]);
        setErrors([]);
        setSuccess('');
        setShowPreview(false);
        setUploadResults(null);
    };

    const handleFileSelect = (event) => {
        const selectedFile = event.target.files[0];
        if (!selectedFile) return;

        if (!selectedFile.name.toLowerCase().endsWith('.csv')) {
            setErrors(['Please select a valid CSV file.']);
            return;
        }

        setFile(selectedFile);
        setErrors([]);
        parseCSV(selectedFile);
    };

    const parseCSV = (file) => {
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            delimiter: ',', // Explicitly set delimiter to comma
            complete: (results) => {
                console.log('CSV Parsing Results:', results);
                
                if (results.errors && results.errors.length > 0) {
                    // Filter out delimiter auto-detection warnings
                    const criticalErrors = results.errors.filter(err => 
                        !err.message.includes('auto-detect delimiting character') &&
                        !err.message.includes('defaulted to')
                    );
                    
                    if (criticalErrors.length > 0) {
                        setErrors(criticalErrors.map(err => `Row ${err.row || 'unknown'}: ${err.message}`));
                        return;
                    }
                }

                const data = results.data;
                setCsvData(data);
                setPreviewData(data.slice(0, 5)); // Show first 5 rows for preview
                
                // Validate data structure
                validateData(data, updateMode);
            },
            error: (error) => {
                setErrors([`Failed to parse CSV: ${error.message}`]);
            }
        });
    };

    const validateData = (data, isUpdateMode = false) => {
        const validationErrors = [];
        
        if (data.length === 0) {
            validationErrors.push('CSV file is empty or contains no valid data.');
            setErrors(validationErrors);
            return;
        }

        // Get CSV headers
        const csvHeaders = Object.keys(data[0]);
        
        // Check for expected fields (if provided)
        if (expectedFields.length > 0) {
            const missingFields = expectedFields.filter(field => !csvHeaders.includes(field));
            if (missingFields.length > 0) {
                validationErrors.push(`Missing required fields: ${missingFields.join(', ')}`);
            }
        }

        // Check for empty required fields in each row
        data.forEach((row, index) => {
            // In update mode, we only need at least one field with data
            if (isUpdateMode) {
                const hasDataToUpdate = Object.entries(row).some(([, value]) => {
                    return value && value.toString().trim() !== '';
                });
                
                if (!hasDataToUpdate) {
                    validationErrors.push(`Row ${index + 1}: No data to update - at least one field must have a value`);
                }
            } else {
                // In regular mode, check for required empty fields
                const emptyFields = Object.entries(row)
                    .filter(([key, value]) => {
                        // For metadata, only 'name' is required, subItems is optional
                        if (collectionName === 'metadata' && key === 'subItems') {
                            return false; // subItems can be empty
                        }
                        return !value || value.toString().trim() === '';
                    })
                    .map(([key]) => key);
                
                if (emptyFields.length > 0) {
                    validationErrors.push(`Row ${index + 1}: Empty required fields - ${emptyFields.join(', ')}`);
                }
            }

            // Validate region field for universities
            if (collectionName === 'universities' && row.region && row.region.trim() !== '') {
                const validRegions = ['Asia', 'Africa', 'Europe', 'North America', 'South America', 'Oceania'];
                if (!validRegions.includes(row.region.trim())) {
                    validationErrors.push(`Row ${index + 1}: Invalid region "${row.region}". Valid regions are: ${validRegions.join(', ')}`);
                }
            }
            
            // Validate majorPrograms field within majors JSON for universities
            if (collectionName === 'universities' && row.majors && row.majors.trim() !== '') {
                // Only validate if it looks like JSON
                if (row.majors.startsWith('[') && row.majors.endsWith(']')) {
                    try {
                        const majorsData = JSON.parse(row.majors);
                        if (Array.isArray(majorsData)) {
                            majorsData.forEach((major, majorIndex) => {
                                if (major.majorPrograms && !Array.isArray(major.majorPrograms)) {
                                    if (typeof major.majorPrograms === 'string') {
                                        // This is OK, we can convert string to array
                                        console.log(`Row ${index + 1}, Major ${majorIndex + 1}: majorPrograms is string, will be converted to array`);
                                    } else {
                                        validationErrors.push(`Row ${index + 1}, Major ${majorIndex + 1} (${major.majorName || 'Unknown'}): majorPrograms must be an array or comma-separated string`);
                                    }
                                }
                                
                                // Validate that majorPrograms contains valid program types if provided
                                if (major.majorPrograms && Array.isArray(major.majorPrograms)) {
                                    const validPrograms = ['Bachelor', 'Master', 'PhD', 'Certificate', 'Diploma'];
                                    const invalidPrograms = major.majorPrograms.filter(prog => !validPrograms.includes(prog));
                                    if (invalidPrograms.length > 0) {
                                        validationErrors.push(`Row ${index + 1}, Major ${majorIndex + 1} (${major.majorName || 'Unknown'}): Invalid program types - ${invalidPrograms.join(', ')}. Valid programs are: ${validPrograms.join(', ')}`);
                                    }
                                }
                            });
                        }
                    } catch (error) {
                        validationErrors.push(`Row ${index + 1}: Invalid majors JSON format - ${error.message}`);
                    }
                }
            }
        });

        // Limit validation errors shown (first 10)
        if (validationErrors.length > 10) {
            const remainingErrors = validationErrors.length - 10;
            setErrors([
                ...validationErrors.slice(0, 10),
                `... and ${remainingErrors} more validation errors`
            ]);
        } else {
            setErrors(validationErrors);
        }
    };

    const processDataForFirestore = (rowData, isUpdateMode = false) => {
        const processedData = { ...rowData };
        
        // In update mode, remove empty fields to avoid overwriting existing data
        if (isUpdateMode) {
            Object.keys(processedData).forEach(key => {
                const value = processedData[key];
                if (value === '' || value === null || value === undefined) {
                    delete processedData[key];
                }
            });
        }
        
        // Convert specific fields based on collection type
        switch (collectionName) {
            case 'universities':
                // Convert numeric fields
                if (processedData.ranking) {
                    processedData.ranking = parseInt(processedData.ranking) || 0;
                }
                if (processedData.tuitionFee) {
                    processedData.tuitionFee = parseFloat(processedData.tuitionFee) || 0;
                }
                
                // Convert array fields (comma-separated strings to arrays)
                if (processedData.majors && typeof processedData.majors === 'string') {
                    // Check if it's JSON format (starts with '[' and ends with ']')
                    if (processedData.majors.startsWith('[') && processedData.majors.endsWith(']')) {
                        try {
                            // Parse JSON format for majors with ranking and requirements
                            const parsedMajors = JSON.parse(processedData.majors);
                            
                            // Validate and process each major object
                            if (Array.isArray(parsedMajors)) {
                                processedData.majors = parsedMajors.map(major => {
                                    // Ensure majorPrograms is an array if it exists
                                    if (major.majorPrograms && !Array.isArray(major.majorPrograms)) {
                                        console.warn(`majorPrograms for ${major.majorName} is not an array, converting:`, major.majorPrograms);
                                        if (typeof major.majorPrograms === 'string') {
                                            major.majorPrograms = major.majorPrograms.split(',').map(p => p.trim());
                                        } else {
                                            major.majorPrograms = [];
                                        }
                                    }
                                    
                                    // Ensure majorPrograms is an empty array if not provided
                                    if (!major.majorPrograms) {
                                        major.majorPrograms = [];
                                    }
                                    
                                    return major;
                                });
                                
                                console.log('Processed majors with majorPrograms:', processedData.majors);
                            } else {
                                console.error('Parsed majors is not an array:', parsedMajors);
                                processedData.majors = [];
                            }
                        } catch (error) {
                            console.error('Error parsing majors JSON:', error);
                            // Fallback to simple array format
                            processedData.majors = processedData.majors.split(',').map(m => m.trim());
                        }
                    } else {
                        // Simple comma-separated format
                        processedData.majors = processedData.majors.split(',').map(m => m.trim());
                    }
                }
                if (processedData.programs && typeof processedData.programs === 'string') {
                    processedData.programs = processedData.programs.split(',').map(p => p.trim());
                }
                if (processedData.scholarships && typeof processedData.scholarships === 'string') {
                    processedData.scholarships = processedData.scholarships.split(',').map(s => s.trim());
                }
                break;
                
            case 'scholarships':
                // Convert numeric fields
                if (processedData.amount) {
                    processedData.amount = parseFloat(processedData.amount) || 0;
                }
                if (processedData.deadline && processedData.deadline !== '') {
                    // Try to convert date strings
                    const date = new Date(processedData.deadline);
                    if (!isNaN(date.getTime())) {
                        processedData.deadline = date;
                    }
                }
                
                // Convert array fields
                if (processedData.universities && typeof processedData.universities === 'string') {
                    // Check if it's the new format: "UniversityName:Major1|Major2|Major3;AnotherUniversity:Major4|Major5"
                    if (processedData.universities.includes(':')) {
                        try {
                            const universitiesArray = [];
                            const universityPairs = processedData.universities.split(';');
                            
                            for (const pair of universityPairs) {
                                const [universityName, majorsString] = pair.split(':');
                                if (universityName && majorsString) {
                                    const majors = majorsString.split('|').map(m => m.trim());
                                    universitiesArray.push({
                                        universityId: '', // Will be resolved by the system based on name
                                        universityName: universityName.trim(),
                                        majors: majors
                                    });
                                }
                            }
                            
                            processedData.universities = universitiesArray;
                            console.log('Processed universities from new format:', processedData.universities);
                        } catch (error) {
                            console.error('Error parsing universities new format:', error);
                            // Fallback to old format
                            processedData.universities = processedData.universities.split(',').map(u => u.trim());
                        }
                    } else {
                        // Old format: simple comma-separated list or JSON
                        if (processedData.universities.startsWith('[') && processedData.universities.endsWith(']')) {
                            try {
                                processedData.universities = JSON.parse(processedData.universities);
                            } catch (error) {
                                console.error('Error parsing universities JSON:', error);
                                processedData.universities = processedData.universities.split(',').map(u => u.trim());
                            }
                        } else {
                            processedData.universities = processedData.universities.split(',').map(u => u.trim());
                        }
                    }
                }
                if (processedData.eligibility && typeof processedData.eligibility === 'string') {
                    processedData.eligibility = processedData.eligibility.split(',').map(e => e.trim());
                }
                if (processedData.coverage && typeof processedData.coverage === 'string') {
                    processedData.coverage = processedData.coverage.split(',').map(c => c.trim());
                }
                break;
                
            case 'metadata':
                // Process metadata items with potential sub-items
                if (processedData.subItems && typeof processedData.subItems === 'string') {
                    if (processedData.subItems.trim() === '') {
                        // No sub-items
                        processedData.subItems = [];
                    } else {
                        // Convert pipe-separated sub-items to array of objects
                        processedData.subItems = processedData.subItems.split('|')
                            .map(subItem => ({ name: subItem.trim() }))
                            .filter(subItem => subItem.name !== '');
                    }
                }
                
                // If no sub-items field or empty, ensure it's an empty array
                if (!processedData.subItems) {
                    processedData.subItems = [];
                }
                
                // For metadata, the main item is stored in 'name' field
                // If name is not provided but value exists, use value as name
                if (!processedData.name && processedData.value) {
                    processedData.name = processedData.value;
                }
                break;
        }
        
        // Add common fields - but not for metadata items as they go into arrayUnion
        if (collectionName !== 'metadata') {
            processedData.createdAt = serverTimestamp();
            processedData.updatedAt = serverTimestamp();
        } else {
            // For metadata items, use regular Date objects instead of serverTimestamp
            processedData.createdAt = new Date();
            processedData.updatedAt = new Date();
        }
        
        return processedData;
    };

    const resolveUniversityIds = async (universities) => {
        if (!universities || !Array.isArray(universities)) {
            return universities;
        }

        try {
            // Fetch all universities from Firestore
            const universitiesSnapshot = await getDocs(collection(db, 'universities'));
            const universityMap = new Map();
            
            universitiesSnapshot.docs.forEach(doc => {
                const data = doc.data();
                if (data.name) {
                    universityMap.set(data.name.toLowerCase(), doc.id);
                }
            });

            // Resolve university names to IDs
            const resolvedUniversities = universities.map(uni => {
                if (typeof uni === 'object' && uni.universityName && !uni.universityId) {
                    const universityId = universityMap.get(uni.universityName.toLowerCase());
                    if (universityId) {
                        return {
                            ...uni,
                            universityId: universityId
                        };
                    } else {
                        console.warn(`University not found: ${uni.universityName}`);
                        return uni; // Keep original if not found
                    }
                }
                return uni;
            });

            return resolvedUniversities;
        } catch (error) {
            console.error('Error resolving university IDs:', error);
            return universities; // Return original on error
        }
    };

    // New function for selective update of university
    const updateUniversitySelective = async (universityId, updateData) => {
        try {
            const universityRef = doc(db, 'universities', universityId);
            
            // Only update fields that are not empty
            const fieldsToUpdate = { ...updateData };
            
            // Add updatedAt timestamp
            fieldsToUpdate.updatedAt = serverTimestamp();
            
            await updateDoc(universityRef, fieldsToUpdate);
            return true;
        } catch (error) {
            console.error('Error updating university:', error);
            throw error;
        }
    };

    const handleUpload = async () => {
        if (csvData.length === 0) {
            setErrors(['No data to upload. Please select a valid CSV file.']);
            return;
        }

        if (errors.length > 0) {
            setErrors([...errors, 'Please fix validation errors before uploading.']);
            return;
        }

        setLoading(true);
        setSuccess('');
        setUploadResults(null);

        let successCount = 0;
        let failureCount = 0;
        const failureDetails = [];

        try {
            if (collectionName === 'metadata' && specificCollection) {
                // For metadata collections, we need to update the specific document's list field
                const metadataDocRef = doc(db, 'metadata', specificCollection);
                
                // Process all CSV rows into metadata items
                const newItems = [];
                for (let i = 0; i < csvData.length; i++) {
                    try {
                        const processedData = processDataForFirestore(csvData[i]);
                        // processDataForFirestore already handles Date objects for metadata
                        newItems.push(processedData);
                        successCount++;
                    } catch (error) {
                        failureCount++;
                        failureDetails.push(`Row ${i + 1}: ${error.message}`);
                        console.error(`Failed to process row ${i + 1}:`, error);
                    }
                }
                
                // Update the metadata document with new items
                if (newItems.length > 0) {
                    await updateDoc(metadataDocRef, {
                        list: arrayUnion(...newItems),
                        updatedAt: serverTimestamp()
                    });
                }
            } else if (updateMode && targetUniversityId && collectionName === 'universities') {
                // Update mode for specific university
                console.log('Update mode: Updating university', targetUniversityId);
                
                for (let i = 0; i < csvData.length; i++) {
                    try {
                        const processedData = processDataForFirestore(csvData[i], true); // Pass true for update mode
                        
                        // Remove empty fields and system fields that shouldn't be updated via CSV
                        const updateData = { ...processedData };
                        delete updateData.createdAt; // Don't update createdAt
                        delete updateData.updatedAt; // Will be set by updateUniversitySelective
                        
                        // Validate that at least one field has data
                        const hasDataToUpdate = Object.keys(updateData).some(key => {
                            const value = updateData[key];
                            return value !== '' && value !== null && value !== undefined;
                        });
                        
                        if (!hasDataToUpdate) {
                            failureCount++;
                            failureDetails.push(`Row ${i + 1}: No data to update (all fields are empty)`);
                            continue;
                        }
                        
                        await updateUniversitySelective(targetUniversityId, updateData);
                        successCount++;
                        console.log(`Updated row ${i + 1}:`, updateData);
                    } catch (error) {
                        failureCount++;
                        failureDetails.push(`Row ${i + 1}: ${error.message}`);
                        console.error(`Failed to update row ${i + 1}:`, error);
                    }
                }
            } else {
                // Regular collection upload (add new documents)
                const collectionRef = collection(db, collectionName);
                
                for (let i = 0; i < csvData.length; i++) {
                    try {
                        const processedData = processDataForFirestore(csvData[i], false); // Pass false for regular mode
                        
                        // For scholarships, resolve university names to IDs
                        if (collectionName === 'scholarships' && processedData.universities) {
                            processedData.universities = await resolveUniversityIds(processedData.universities);
                        }
                        
                        await addDoc(collectionRef, processedData);
                        successCount++;
                    } catch (error) {
                        failureCount++;
                        failureDetails.push(`Row ${i + 1}: ${error.message}`);
                        console.error(`Failed to upload row ${i + 1}:`, error);
                    }
                }
            }

            setUploadResults({
                total: csvData.length,
                success: successCount,
                failure: failureCount,
                failureDetails: failureDetails.slice(0, 5) // Show first 5 failures
            });

            if (successCount > 0) {
                setSuccess(`Successfully uploaded ${successCount} out of ${csvData.length} records.`);
                if (onUploadComplete) {
                    // Pass the processed CSV data back to parent component
                    const processedData = csvData.map(row => processDataForFirestore(row, updateMode));
                    const finalUploadResults = {
                        total: csvData.length,
                        success: successCount,
                        failure: failureCount,
                        failureDetails: failureDetails.slice(0, 5)
                    };
                    onUploadComplete(processedData, finalUploadResults);
                }
            } else if (onUploadComplete) {
                // Even if no successful uploads, still pass the data for preview
                const processedData = csvData.map(row => processDataForFirestore(row, updateMode));
                const finalUploadResults = {
                    total: csvData.length,
                    success: successCount,
                    failure: failureCount,
                    failureDetails: failureDetails.slice(0, 5)
                };
                onUploadComplete(processedData, finalUploadResults);
            }

        } catch (error) {
            setErrors([`Upload failed: ${error.message}`]);
        } finally {
            setLoading(false);
        }
    };

    const downloadSampleCSV = async () => {
        try {
            let csvContent = '';
            let fileName = `sample_${collectionName}.csv`;
            
            switch (collectionName) {
                case 'universities': {
                    // Fetch the actual CSV file content
                    const response = await fetch(CSVUnivSample);
                    csvContent = await response.text();
                    fileName = 'CSVUniversity_sample.csv';
                    break;
                }
                case 'scholarships': {
                    // Fetch the actual CSV file content  
                    const response = await fetch(CSVSchoSample);
                    csvContent = await response.text();
                    fileName = 'CSVScholarship_sample.csv';
                    break;
                }
                case 'metadata': {
                    // Check if we have specific metadata CSV files based on specificCollection
                    let csvFileImport = null;
                    const metadataType = specificCollection || 'generic';
                    
                    switch (metadataType) {
                        case 'countries':
                            csvFileImport = CSVMetadataCountries;
                            fileName = 'CSVMetadataCountries_sample.csv';
                            break;
                        case 'majors':
                            csvFileImport = CSVMetadataMajors;
                            fileName = 'CSVMetadataMajors_sample.csv';
                            break;
                        case 'programs':
                            csvFileImport = CSVMetadataPrograms;
                            fileName = 'CSVMetadataPrograms_sample.csv';
                            break;
                        case 'requirements':
                            csvFileImport = CSVMetadataRequirements;
                            fileName = 'CSVMetadataRequirements_sample.csv';
                            break;
                        case 'scholarshipsType':
                            csvFileImport = CSVMetadataScholarshipsType;
                            fileName = 'CSVMetadataScholarshipsType_sample.csv';
                            break;
                        default: {
                            // Generate generic sample data for metadata
                            const metadataData = [
                                {
                                    name: 'Sample Item 1',
                                    subItems: 'Sub Item 1|Sub Item 2|Sub Item 3'
                                },
                                {
                                    name: 'Sample Item 2',
                                    subItems: 'Sub Item A|Sub Item B'
                                },
                                {
                                    name: 'Sample Item 3',
                                    subItems: ''
                                }
                            ];
                            csvContent = Papa.unparse(metadataData);
                            fileName = 'metadata_sample.csv';
                            break;
                        }
                    }
                    
                    // If we have a specific CSV file, fetch it
                    if (csvFileImport) {
                        try {
                            const response = await fetch(csvFileImport);
                            csvContent = await response.text();
                        } catch (error) {
                            console.error(`Error fetching metadata CSV:`, error);
                            // Fallback to generic sample
                            const metadataData = [
                                {
                                    name: 'Sample Item 1',
                                    subItems: 'Sub Item 1|Sub Item 2|Sub Item 3'
                                },
                                {
                                    name: 'Sample Item 2',
                                    subItems: 'Sub Item A|Sub Item B'
                                }
                            ];
                            csvContent = Papa.unparse(metadataData);
                        }
                    }
                    break;
                }
                default:
                    csvContent = 'No sample data available for this collection type.';
            }

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', fileName);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error downloading sample CSV:', error);
            setErrors(['Failed to download sample CSV file.']);
        }
    };

    if (!isOpen) return null;

    // Content component that can be used both in portal and embedded modes
    const CSVContent = () => (
        <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <FaUpload className="text-blue-500" />
                    {title}
                </h2>
                <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-600 p-1"
                >
                    <FaTimes className="w-5 h-5" />
                </button>
            </div>

            {/* Content */}
            <div className="p-6">
                {/* Update Mode Info */}
                {updateMode && targetUniversityName && (
                    <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <div className="flex items-start gap-2">
                            <FaExclamationTriangle className="text-yellow-500 mt-1" />
                            <div>
                                <h3 className="font-medium text-yellow-800">Update Mode</h3>
                                <p className="text-sm text-yellow-700">
                                    You are updating <strong>{targetUniversityName}</strong>. 
                                    Only non-empty fields from the CSV will be updated. 
                                    Empty fields will be ignored to preserve existing data.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Sample CSV Download */}
                <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="font-medium text-blue-800">Need a sample CSV format?</h3>
                            <p className="text-sm text-blue-600">Download a sample CSV file to see the expected format.</p>
                        </div>
                        <button
                            onClick={downloadSampleCSV}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            <FaDownload className="w-4 h-4" />
                            Download Sample
                        </button>
                    </div>
                </div>

                {/* File Selection */}
                {!file && (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                        <FaFile className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-700 mb-2">Choose CSV File</h3>
                        <p className="text-gray-500 mb-4">Select a CSV file to upload data to {collectionName}</p>
                        <input
                            type="file"
                            accept=".csv"
                            onChange={handleFileSelect}
                            className="hidden"
                            id="csv-file-input"
                        />
                        <label
                            htmlFor="csv-file-input"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors"
                        >
                            <FaUpload className="w-4 h-4" />
                            Select CSV File
                        </label>
                    </div>
                )}

                {/* File Selected */}
                {file && (
                    <div className="mb-6">
                        <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                            <FaFile className="text-green-500" />
                            <div className="flex-1">
                                <p className="font-medium text-gray-800">{file.name}</p>
                                <p className="text-sm text-gray-500">
                                    {csvData.length} records found
                                </p>
                            </div>
                            <button
                                onClick={() => setShowPreview(!showPreview)}
                                className="flex items-center gap-2 px-3 py-1 text-blue-600 hover:bg-blue-50 rounded"
                            >
                                <FaEye className="w-4 h-4" />
                                {showPreview ? 'Hide' : 'Show'} Preview
                            </button>
                        </div>
                    </div>
                )}

                {/* Preview */}
                {showPreview && previewData.length > 0 && (
                    <div className="mb-6">
                        <h3 className="font-medium text-gray-800 mb-3">Data Preview (First 5 rows)</h3>
                        <div className="overflow-x-auto border border-gray-200 rounded-lg">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        {Object.keys(previewData[0]).map((header) => (
                                            <th
                                                key={header}
                                                className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                {header}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {previewData.map((row, index) => (
                                        <tr key={index}>
                                            {Object.values(row).map((value, cellIndex) => (
                                                <td
                                                    key={cellIndex}
                                                    className="px-4 py-2 text-sm text-gray-900 max-w-xs truncate"
                                                    title={value}
                                                >
                                                    {value || '-'}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Errors */}
                {errors.length > 0 && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                        <div className="flex items-start gap-2">
                            <FaExclamationTriangle className="text-red-500 mt-1" />
                            <div>
                                <h3 className="font-medium text-red-800">Validation Errors</h3>
                                <ul className="mt-2 text-sm text-red-700 list-disc list-inside">
                                    {errors.map((error, index) => (
                                        <li key={index}>{error}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                )}

                {/* Success Message */}
                {success && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-start gap-2">
                            <FaCheck className="text-green-500 mt-1" />
                            <div>
                                <h3 className="font-medium text-green-800">Upload Successful</h3>
                                <p className="text-sm text-green-700">{success}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Upload Results */}
                {uploadResults && (
                    <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                        <h3 className="font-medium text-gray-800 mb-3">Upload Results</h3>
                        <div className="grid grid-cols-3 gap-4 text-center">
                            <div className="p-3 bg-white rounded border">
                                <div className="text-2xl font-bold text-blue-600">{uploadResults.total}</div>
                                <div className="text-sm text-gray-600">Total Records</div>
                            </div>
                            <div className="p-3 bg-white rounded border">
                                <div className="text-2xl font-bold text-green-600">{uploadResults.success}</div>
                                <div className="text-sm text-gray-600">Successful</div>
                            </div>
                            <div className="p-3 bg-white rounded border">
                                <div className="text-2xl font-bold text-red-600">{uploadResults.failure}</div>
                                <div className="text-sm text-gray-600">Failed</div>
                            </div>
                        </div>
                        {uploadResults.failureDetails.length > 0 && (
                            <div className="mt-4">
                                <h4 className="font-medium text-gray-700 mb-2">Failure Details:</h4>
                                <ul className="text-sm text-red-600 list-disc list-inside">
                                    {uploadResults.failureDetails.map((detail, index) => (
                                        <li key={index}>{detail}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
                <button
                    onClick={onClose}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                    Cancel
                </button>
                {file && csvData.length > 0 && (
                    <button
                        onClick={handleUpload}
                        disabled={loading || errors.length > 0}
                        className={`flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition-colors ${
                            loading || errors.length > 0
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                    >
                        {loading ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                Uploading...
                            </>
                        ) : (
                            <>
                                <FaUpload className="w-4 h-4" />
                                Upload {csvData.length} Records
                            </>
                        )}
                    </button>
                )}
            </div>
        </div>
    );

    // Return embedded version or portal version based on embedded prop
    if (embedded) {
        return <CSVContent />;
    }

    return createPortal(
        <div className="fixed inset-0 bg-black/80 bg-opacity-50 flex items-center justify-center z-[10000] p-4">
            <div className="max-w-4xl w-full">
                <CSVContent />
            </div>
        </div>,
        document.body
    );
};

export default CSVUploader;
