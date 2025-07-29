import React, { useState } from 'react';
import Papa from 'papaparse';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { FaUpload, FaFile, FaTimes, FaCheck, FaExclamationTriangle, FaDownload, FaEye } from 'react-icons/fa';

const CSVUploader = ({ 
    isOpen, 
    onClose, 
    collectionName, 
    title = "CSV Upload",
    expectedFields = [],
    onUploadComplete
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
            complete: (results) => {
                console.log('CSV Parsing Results:', results);
                
                if (results.errors && results.errors.length > 0) {
                    setErrors(results.errors.map(err => `Row ${err.row}: ${err.message}`));
                    return;
                }

                const data = results.data;
                setCsvData(data);
                setPreviewData(data.slice(0, 5)); // Show first 5 rows for preview
                
                // Validate data structure
                validateData(data);
            },
            error: (error) => {
                setErrors([`Failed to parse CSV: ${error.message}`]);
            }
        });
    };

    const validateData = (data) => {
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
            const emptyFields = Object.entries(row)
                .filter(([, value]) => !value || value.toString().trim() === '')
                .map(([key]) => key);
            
            if (emptyFields.length > 0) {
                validationErrors.push(`Row ${index + 1}: Empty fields - ${emptyFields.join(', ')}`);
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

    const processDataForFirestore = (rowData) => {
        const processedData = { ...rowData };
        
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
                    processedData.majors = processedData.majors.split(',').map(m => m.trim());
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
                    processedData.universities = processedData.universities.split(',').map(u => u.trim());
                }
                if (processedData.coverage && typeof processedData.coverage === 'string') {
                    processedData.coverage = processedData.coverage.split(',').map(c => c.trim());
                }
                break;
                
            case 'metadata':
                // Metadata might have different structure, keep as is for now
                break;
        }
        
        // Add common fields
        processedData.createdAt = serverTimestamp();
        processedData.updatedAt = serverTimestamp();
        
        return processedData;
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
            const collectionRef = collection(db, collectionName);
            
            for (let i = 0; i < csvData.length; i++) {
                try {
                    const processedData = processDataForFirestore(csvData[i]);
                    await addDoc(collectionRef, processedData);
                    successCount++;
                } catch (error) {
                    failureCount++;
                    failureDetails.push(`Row ${i + 1}: ${error.message}`);
                    console.error(`Failed to upload row ${i + 1}:`, error);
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
                    onUploadComplete();
                }
            }

        } catch (error) {
            setErrors([`Upload failed: ${error.message}`]);
        } finally {
            setLoading(false);
        }
    };

    const downloadSampleCSV = () => {
        let sampleData = [];
        
        switch (collectionName) {
            case 'universities':
                sampleData = [
                    {
                        name: 'Harvard University',
                        country: 'United States',
                        city: 'Cambridge',
                        ranking: '1',
                        tuitionFee: '50000',
                        majors: 'Computer Science, Medicine, Law',
                        programs: 'Undergraduate, Graduate, PhD',
                        scholarships: 'Merit Scholarship, Need-based Aid',
                        webAddress: 'https://harvard.edu',
                        description: 'Prestigious Ivy League university',
                        requirements: 'High GPA, SAT scores, Essays'
                    }
                ];
                break;
            case 'scholarships':
                sampleData = [
                    {
                        name: 'Gates Millennium Scholarship',
                        country: 'United States',
                        amount: '25000',
                        type: 'Merit-based',
                        major: 'Any',
                        deadline: '2024-12-31',
                        universities: 'Harvard, MIT, Stanford',
                        coverage: 'Tuition, Living expenses',
                        description: 'Full scholarship for outstanding students',
                        link: 'https://example.com/apply'
                    }
                ];
                break;
            case 'metadata':
                sampleData = [
                    {
                        category: 'countries',
                        value: 'United States',
                        displayName: 'United States',
                        code: 'US'
                    }
                ];
                break;
        }

        const csv = Papa.unparse(sampleData);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `sample_${collectionName}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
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
        </div>
    );
};

export default CSVUploader;
