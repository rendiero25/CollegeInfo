import React, { useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

const MajorCategoryInitializer = () => {
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const majorCategories = [
        "Engineering",
        "Computer Science & Technology", 
        "Business & Management",
        "Medicine & Health Sciences",
        "Natural Sciences",
        "Social Sciences",
        "Arts & Humanities",
        "Education",
        "Law",
        "Agriculture & Life Sciences",
        "Architecture & Design",
        "Communication & Media",
        "Environmental Studies",
        "Mathematics & Statistics",
        "Psychology",
        "International Relations",
        "Economics",
        "Fine Arts",
        "Music & Performing Arts",
        "Sports & Recreation",
        "Hospitality & Tourism",
        "Public Administration",
        "Nursing",
        "Pharmacy",
        "Dentistry",
        "Veterinary Medicine",
        "Other"
    ];

    const initializeMajorCategories = async () => {
        setLoading(true);
        setError('');
        setSuccess(false);

        try {
            const docRef = doc(db, 'metadata', 'major-categories');
            await setDoc(docRef, {
                list: majorCategories,
                updatedAt: new Date(),
                createdAt: new Date()
            });

            setSuccess(true);
            console.log('Major categories initialized successfully!');
        } catch (err) {
            setError(err.message);
            console.error('Error initializing major categories:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 bg-white border border-gray-200 rounded-lg">
            <h3 className="text-lg font-semibold mb-4">Initialize Major Categories</h3>
            <p className="text-gray-600 mb-4">
                This will create the major-categories metadata in Firestore with {majorCategories.length} predefined categories.
            </p>
            
            <div className="mb-4">
                <h4 className="font-medium mb-2">Categories to be added:</h4>
                <div className="max-h-40 overflow-y-auto bg-gray-50 p-3 rounded border text-sm">
                    {majorCategories.map((category, index) => (
                        <div key={index} className="py-1">
                            {index + 1}. {category}
                        </div>
                    ))}
                </div>
            </div>

            <button
                onClick={initializeMajorCategories}
                disabled={loading}
                className={`px-4 py-2 rounded text-white font-medium ${
                    loading 
                        ? 'bg-gray-400 cursor-not-allowed' 
                        : 'bg-blue-500 hover:bg-blue-600'
                }`}
            >
                {loading ? 'Initializing...' : 'Initialize Major Categories'}
            </button>

            {success && (
                <div className="mt-3 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
                    ✅ Major categories initialized successfully!
                </div>
            )}

            {error && (
                <div className="mt-3 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                    ❌ Error: {error}
                </div>
            )}
        </div>
    );
};

export default MajorCategoryInitializer;
