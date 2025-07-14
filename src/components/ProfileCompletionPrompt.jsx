import React from 'react';
import { FaUser, FaExclamationTriangle, FaArrowRight, FaTimes } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import useProfileCompletion from '../hooks/useProfileCompletion';

const ProfileCompletionPrompt = ({ onClose, showCloseButton = true }) => {
    const navigate = useNavigate();
    const { loading, isProfileComplete, getMissingFields, getCompletionPercentage, userData } = useProfileCompletion();
    
    // Don't render if loading or profile is complete
    if (loading || isProfileComplete) {
        return null;
    }
    
    const missingFields = getMissingFields();
    const completionPercentage = getCompletionPercentage();
    
    const handleGoToProfile = () => {
        // Navigate based on user role
        const userRole = userData?.role || 'student';
        if (userRole === 'admin') {
            navigate('/dashboard-admin');
        } else if (userRole === 'parent') {
            navigate('/dashboard-parent');
        } else {
            navigate('/dashboard-student');
        }
        if (onClose) onClose();
    };
    
    return (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6 mb-6 relative shadow-sm">
            {/* Close button */}
            {showCloseButton && onClose && (
                <button
                    onClick={onClose}
                    className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label="Close profile completion prompt"
                >
                    <FaTimes className="w-4 h-4" />
                </button>
            )}
            
            <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <FaExclamationTriangle className="w-6 h-6 text-blue-600" />
                    </div>
                </div>
                
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-gray-800">Complete Your Profile</h3>
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm font-medium">
                            {completionPercentage}% Complete
                        </span>
                    </div>
                    
                    <p className="text-gray-600 mb-4">
                        Complete your profile to unlock personalized university and scholarship recommendations tailored to your background, interests, and academic goals.
                    </p>
                    
                    {/* Progress bar */}
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                        <div 
                            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${completionPercentage}%` }}
                        ></div>
                    </div>
                    
                    {/* Missing fields */}
                    <div className="mb-4">
                        <p className="text-sm text-gray-600 mb-2">Missing information:</p>
                        <div className="flex flex-wrap gap-2">
                            {missingFields.map(({ field, label }) => (
                                <span 
                                    key={field}
                                    className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 rounded-full text-sm"
                                >
                                    <FaUser className="w-3 h-3" />
                                    {label}
                                </span>
                            ))}
                        </div>
                    </div>
                    
                    {/* Action button */}
                    {/* <button
                        onClick={handleGoToProfile}
                        className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                    >
                        <FaUser className="w-4 h-4" />
                        Complete Profile
                        <FaArrowRight className="w-4 h-4" />
                    </button> */}
                </div>
            </div>
        </div>
    );
};

export default ProfileCompletionPrompt;
