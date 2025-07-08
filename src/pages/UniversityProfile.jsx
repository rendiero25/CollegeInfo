import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { FiArrowLeft, FiStar, FiMapPin, FiDollarSign, FiBookOpen, FiUsers, FiGlobe, FiExternalLink, FiAward, FiClock, FiFileText } from 'react-icons/fi';
import { BiCrown, BiBook, BiAbacus, BiCertification } from 'react-icons/bi';
import { FaGraduationCap, FaUniversity, FaBullhorn, FaBookmark, FaShare } from 'react-icons/fa';
import IfErrorImg from "../assets/images/universities/iferror.png";

const UniversityProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [university, setUniversity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [imageError, setImageError] = useState(false);

    useEffect(() => {
        const fetchUniversity = async () => {
            try {
                setLoading(true);
                const universityDoc = await getDoc(doc(db, 'universities', id));
                
                if (universityDoc.exists()) {
                    setUniversity({
                        id: universityDoc.id,
                        ...universityDoc.data()
                    });
                } else {
                    setError('University not found');
                }
            } catch (err) {
                console.error('Error fetching university:', err);
                setError('Failed to load university data');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchUniversity();
        }
    }, [id]);

    const formatMajors = (majors) => {
        if (!majors || !Array.isArray(majors)) return 'Not specified';
        
        // Handle new format: array of {majorName, majorRanking}
        if (majors.length > 0 && typeof majors[0] === 'object' && majors[0].majorName) {
            return majors.map(major => ({
                name: major.majorName,
                ranking: major.majorRanking || 'N/A'
            }));
        }
        
        // Handle old format: array of strings
        return majors.map(major => ({ name: major, ranking: 'N/A' }));
    };

    const formatPrograms = (programs) => {
        if (!programs || !Array.isArray(programs)) return [];
        return programs;
    };

    const formatRequirements = (requirements) => {
        if (!requirements) return [];
        
        if (Array.isArray(requirements)) {
            return requirements.map(req => {
                if (typeof req === 'object') {
                    return `${req.requirementName}: ${req.requirementValue}`;
                }
                return req;
            });
        }
        
        return [requirements];
    };

    const formatCurrency = (amount) => {
        if (!amount) return 'Not specified';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">{error}</h2>
                    <button
                        onClick={() => navigate('/explore-colleges')}
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Back to Explore Colleges
                    </button>
                </div>
            </div>
        );
    }

    if (!university) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header with back button */}
            <div className="bg-white shadow-sm">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-4">
                    <button
                        onClick={() => navigate('/explore-colleges')}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                        <FiArrowLeft className="w-5 h-5" />
                        <span className="font-medium">Back to Explore Colleges</span>
                    </button>
                </div>
            </div>

            {/* Hero Section */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-16">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* University Image */}
                        <div className="lg:col-span-1">
                            <div className="aspect-square rounded-2xl overflow-hidden bg-gray-200 shadow-2xl">
                                <img
                                    src={imageError ? IfErrorImg : (university.imageURL || university.image || IfErrorImg)}
                                    alt={university.name}
                                    className="w-full h-full object-cover"
                                    onError={() => setImageError(true)}
                                />
                            </div>
                        </div>

                        {/* University Info */}
                        <div className="lg:col-span-2 flex flex-col justify-center">
                            <div className="space-y-6">
                                <div>
                                    <h1 className="text-4xl lg:text-5xl font-bold mb-4">
                                        {university.name}
                                    </h1>
                                    <div className="flex items-center gap-2 text-blue-100 mb-4">
                                        <FiMapPin className="w-6 h-6" />
                                        <span className="text-xl">{university.country}</span>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-4">
                                    <div className="flex items-center gap-2 bg-yellow-500 text-black px-4 py-2 rounded-full">
                                        <BiCrown className="w-6 h-6" />
                                        <span className="font-bold text-lg">
                                            Global Rank #{university.ranking}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 bg-green-500 text-black px-4 py-2 rounded-full">
                                        <FiDollarSign className="w-6 h-6" />
                                        <span className="font-bold text-lg">
                                            {formatCurrency(university.tuitionFee)} / year
                                        </span>
                                    </div>
                                </div>

                                <p className="text-blue-100 text-lg leading-relaxed max-w-3xl">
                                    {university.description || 'Discover excellence in education at this prestigious institution, committed to fostering innovation, research, and academic achievement.'}
                                </p>

                                <div className="flex flex-wrap gap-4 pt-4">
                                    <button className="bg-white text-blue-600 px-8 py-3 rounded-lg font-bold text-lg hover:bg-blue-50 transition-colors flex items-center gap-2">
                                        <FaBookmark className="w-5 h-5" />
                                        Bookmark University
                                    </button>
                                    <button className="border-2 border-white text-white px-8 py-3 rounded-lg font-bold text-lg hover:bg-white hover:text-blue-600 transition-colors flex items-center gap-2">
                                        <FaBullhorn className="w-5 h-5" />
                                        Apply Now
                                    </button>
                                    <button className="border-2 border-white text-white px-6 py-3 rounded-lg font-bold hover:bg-white hover:text-blue-600 transition-colors">
                                        <FaShare className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white border-b border-gray-200">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-blue-600 mb-2">#{university.ranking}</div>
                            <div className="text-gray-600">World Ranking</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-green-600 mb-2">{formatMajors(university.majors).length}</div>
                            <div className="text-gray-600">Majors Available</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-purple-600 mb-2">{formatPrograms(university.programs).length}</div>
                            <div className="text-gray-600">Programs Offered</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-orange-600 mb-2">{university.scholarships?.length || 0}</div>
                            <div className="text-gray-600">Scholarships</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Detailed Information */}
            <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Academic Programs */}
                        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
                            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                                <FaGraduationCap className="w-6 h-6 text-blue-600" />
                                Academic Programs & Majors
                            </h2>
                            
                            {/* Majors Section */}
                            <div className="mb-8">
                                <h3 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
                                    <FiBookOpen className="w-5 h-5 text-blue-500" />
                                    Available Majors ({formatMajors(university.majors).length})
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {formatMajors(university.majors).length > 0 ? (
                                        formatMajors(university.majors).map((major, index) => (
                                            <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                                <div className="flex justify-between items-start">
                                                    <div className="flex-1">
                                                        <h4 className="font-semibold text-gray-800">{major.name}</h4>
                                                        {major.ranking !== 'N/A' && (
                                                            <div className="flex items-center gap-1 mt-1">
                                                                <FiAward className="w-4 h-4 text-yellow-500" />
                                                                <span className="text-sm text-gray-600">Rank: {major.ranking}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="col-span-2 text-center py-8 text-gray-500">
                                            <FiBookOpen className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                                            No major information available
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Programs Section */}
                            <div>
                                <h3 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
                                    <BiCertification className="w-5 h-5 text-purple-500" />
                                    Programs Offered ({formatPrograms(university.programs).length})
                                </h3>
                                <div className="flex flex-wrap gap-3">
                                    {formatPrograms(university.programs).length > 0 ? (
                                        formatPrograms(university.programs).map((program, index) => (
                                            <span
                                                key={index}
                                                className="inline-flex items-center px-4 py-2 bg-purple-100 text-purple-800 rounded-full text-sm font-medium"
                                            >
                                                {program}
                                            </span>
                                        ))
                                    ) : (
                                        <div className="w-full text-center py-8 text-gray-500">
                                            <BiCertification className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                                            No program information available
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Scholarships */}
                        {university.scholarships && university.scholarships.length > 0 && (
                            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                                    <FiAward className="w-6 h-6 text-orange-600" />
                                    Available Scholarships ({university.scholarships.length})
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {university.scholarships.map((scholarship, index) => (
                                        <div key={index} className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                                            <div className="flex items-center gap-2">
                                                <FiAward className="w-5 h-5 text-orange-500" />
                                                <span className="font-semibold text-gray-800">{scholarship}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* About University */}
                        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
                            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                                <FaUniversity className="w-6 h-6 text-gray-600" />
                                About This University
                            </h2>
                            <div className="prose max-w-none text-gray-700">
                                <p className="text-lg leading-relaxed">
                                    {university.description || 'This prestigious institution is committed to excellence in education, research, and innovation. With a rich history of academic achievement and a diverse community of scholars, it offers students unparalleled opportunities for growth and learning. The university maintains high standards in all its programs and continues to be a leader in higher education globally.'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Admission Information */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <BiAbacus className="w-5 h-5 text-green-600" />
                                Admission Info
                            </h3>
                            
                            <div className="space-y-4">
                                {/* Tuition Fee */}
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <FiDollarSign className="w-4 h-4 text-green-500" />
                                        <span className="font-semibold text-gray-700">Annual Tuition</span>
                                    </div>
                                    <div className="text-2xl font-bold text-green-600">
                                        {formatCurrency(university.tuitionFee)}
                                    </div>
                                    <div className="text-sm text-gray-500 mt-1">
                                        *Fee may vary by program and nationality
                                    </div>
                                </div>

                                {/* Location */}
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <FiGlobe className="w-4 h-4 text-blue-500" />
                                        <span className="font-semibold text-gray-700">Location</span>
                                    </div>
                                    <div className="text-gray-800">{university.country}</div>
                                </div>

                                {/* World Ranking */}
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <BiCrown className="w-4 h-4 text-yellow-500" />
                                        <span className="font-semibold text-gray-700">Global Ranking</span>
                                    </div>
                                    <div className="text-gray-800">#{university.ranking}</div>
                                </div>
                            </div>

                            {/* Apply Button */}
                            <button className="w-full mt-6 bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                                Start Application
                            </button>
                        </div>

                        {/* Requirements */}
                        {formatRequirements(university.requirements).length > 0 && (
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    <FiFileText className="w-5 h-5 text-red-600" />
                                    Requirements
                                </h3>
                                <div className="space-y-3">
                                    {formatRequirements(university.requirements).map((requirement, index) => (
                                        <div key={index} className="flex items-start gap-2">
                                            <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                                            <span className="text-gray-700 text-sm">{requirement}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Quick Actions */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                            <h3 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h3>
                            <div className="space-y-3">
                                <button className="w-full bg-gray-100 text-gray-800 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
                                    <FaBookmark className="w-4 h-4" />
                                    Save to Bookmarks
                                </button>
                                <button className="w-full bg-gray-100 text-gray-800 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
                                    <FiExternalLink className="w-4 h-4" />
                                    Visit Website
                                </button>
                                <button className="w-full bg-gray-100 text-gray-800 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
                                    <FaShare className="w-4 h-4" />
                                    Share University
                                </button>
                            </div>
                        </div>

                        {/* Study Tips */}
                        <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6 border border-blue-200">
                            <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                                <FiClock className="w-5 h-5 text-blue-600" />
                                Application Tips
                            </h3>
                            <div className="space-y-2 text-sm text-gray-700">
                                <div className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                    <span>Apply early to increase your chances</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                    <span>Prepare all required documents</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                    <span>Check scholarship deadlines</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                    <span>Write a compelling personal statement</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Call to Action */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-16 text-center">
                    <h2 className="text-3xl font-bold mb-4">
                        Ready to Start Your Journey at {university.name}?
                    </h2>
                    <p className="text-blue-100 mb-8 max-w-2xl mx-auto text-lg">
                        Take the first step towards your future. Join thousands of students who have chosen excellence in education.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button className="bg-white text-blue-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-gray-100 transition-colors">
                            Apply Now
                        </button>
                        <button className="border-2 border-white text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-white hover:text-blue-600 transition-colors">
                            Download Brochure
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UniversityProfile;
