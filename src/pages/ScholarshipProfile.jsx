import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import {
    FiArrowLeft,
    FiMapPin,
    FiGlobe,
    FiCalendar,
    FiExternalLink,
    FiBookOpen,
    FiUsers,
    FiAward,
    FiDollarSign,
    FiClock,
    FiFileText,
    FiCheck
} from 'react-icons/fi';
import {
    FaGraduationCap,
    FaBookmark,
    FaBullhorn,
    FaShare,
    FaUniversity,
    FaGlobe,
    FaTag
} from 'react-icons/fa';
import { BiCrown, BiCertification } from 'react-icons/bi';

// Default scholarship image
import IfErrorImg from '../assets/images/universities/iferror.png';

const ScholarshipProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [scholarship, setScholarship] = useState(null);
    const [relatedUniversities, setRelatedUniversities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [imageError, setImageError] = useState(false);

    useEffect(() => {
        const fetchScholarship = async () => {
            try {
                setLoading(true);
                const scholarshipDoc = await getDoc(doc(db, 'scholarships', id));
                
                if (scholarshipDoc.exists()) {
                    const scholarshipData = { id: scholarshipDoc.id, ...scholarshipDoc.data() };
                    setScholarship(scholarshipData);
                    
                    // Fetch related universities data
                    if (scholarshipData.universities && Array.isArray(scholarshipData.universities)) {
                        const universitiesData = [];
                        for (const uni of scholarshipData.universities) {
                            try {
                                const uniDoc = await getDoc(doc(db, 'universities', uni.universityId));
                                if (uniDoc.exists()) {
                                    universitiesData.push({
                                        id: uniDoc.id,
                                        ...uniDoc.data(),
                                        scholarshipMajors: uni.majors || []
                                    });
                                }
                            } catch (err) {
                                console.error(`Error fetching university ${uni.universityId}:`, err);
                            }
                        }
                        setRelatedUniversities(universitiesData);
                    }
                } else {
                    setError('Scholarship not found');
                }
            } catch (err) {
                console.error('Error fetching scholarship:', err);
                setError('Failed to load scholarship data');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchScholarship();
        }
    }, [id]);

    const formatEligibility = (eligibility) => {
        if (!eligibility) return [];
        if (Array.isArray(eligibility)) return eligibility;
        if (typeof eligibility === 'string') {
            return eligibility.split(',').map(item => item.trim()).filter(Boolean);
        }
        return [];
    };

    const formatDeadline = (deadline) => {
        if (!deadline) return 'Not specified';
        try {
            return new Date(deadline).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch {
            return deadline;
        }
    };

    const getScholarshipTypeColor = (type) => {
        const colors = {
            'Merit': 'bg-blue-500',
            'Need-based': 'bg-green-500',
            'Athletic': 'bg-red-500',
            'Academic': 'bg-purple-500',
            'Research': 'bg-indigo-500',
            'Art': 'bg-pink-500',
            'Community Service': 'bg-yellow-500',
            'Leadership': 'bg-orange-500'
        };
        return colors[type] || 'bg-gray-500';
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 text-lg">Loading scholarship details...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-red-500 text-6xl mb-4">⚠️</div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Error Loading Scholarship</h2>
                    <p className="text-gray-600 mb-6">{error}</p>
                    <button
                        onClick={() => navigate('/explore-scholarships')}
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Back to Scholarships
                    </button>
                </div>
            </div>
        );
    }

    if (!scholarship) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-gray-400 text-6xl mb-4">🎓</div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Scholarship Not Found</h2>
                    <p className="text-gray-600 mb-6">The scholarship you're looking for doesn't exist.</p>
                    <button
                        onClick={() => navigate('/explore-scholarships')}
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Back to Scholarships
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Breadcrumb */}
            <div className="bg-white shadow-sm">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-4">
                    <button
                        onClick={() => navigate('/explore-scholarships')}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                        <FiArrowLeft className="w-5 h-5" />
                        <span className="font-medium">Back to Explore Scholarships</span>
                    </button>
                </div>
            </div>

            {/* Hero Section */}
            <div className="bg-gradient-to-r from-secondary to-primary text-white">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-16">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Scholarship Image */}
                        <div className="lg:col-span-1">
                            <div className="aspect-square rounded-2xl overflow-hidden bg-gray-200 shadow-2xl">
                                <img
                                    src={imageError ? IfErrorImg : (scholarship.imageURL || scholarship.image || IfErrorImg)}
                                    alt={scholarship.name}
                                    className="w-full h-full object-cover"
                                    onError={() => setImageError(true)}
                                />
                            </div>
                        </div>

                        {/* Scholarship Info */}
                        <div className="lg:col-span-2 flex flex-col justify-center">
                            <div className="space-y-6">
                                <div>
                                    <h1 className="text-4xl lg:text-5xl font-bold mb-4">
                                        {scholarship.name}
                                    </h1>
                                    <div className="flex items-center gap-2 text-orange-100 mb-4">
                                        <FiMapPin className="w-6 h-6" />
                                        <span className="text-xl">{scholarship.country}</span>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-4">
                                    <div className={`flex items-center gap-2 ${getScholarshipTypeColor(scholarship.type)} text-white px-4 py-2 rounded-full`}>
                                        <FaTag className="w-5 h-5" />
                                        <span className="font-bold text-lg">{scholarship.type}</span>
                                    </div>
                                    {scholarship.amount && (
                                        <div className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-full">
                                            <FiDollarSign className="w-5 h-5" />
                                            <span className="font-bold text-lg">{scholarship.amount}</span>
                                        </div>
                                    )}
                                    {scholarship.deadline && (
                                        <div className="flex items-center gap-2 bg-yellow-500 text-black px-4 py-2 rounded-full">
                                            <FiCalendar className="w-5 h-5" />
                                            <span className="font-bold text-lg">{formatDeadline(scholarship.deadline)}</span>
                                        </div>
                                    )}
                                </div>

                                <p className="text-orange-100 text-lg leading-relaxed max-w-3xl">
                                    {scholarship.description || 'This scholarship provides excellent opportunities for students to pursue their academic goals with financial support.'}
                                </p>

                                <div className="flex flex-wrap gap-4 pt-4">
                                    {scholarship.link && (
                                        <a
                                            href={scholarship.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="bg-white text-orange-600 px-8 py-3 rounded-lg font-bold text-lg hover:bg-orange-50 transition-colors flex items-center gap-2"
                                        >
                                            <FaBullhorn className="w-5 h-5" />
                                            Apply Now
                                        </a>
                                    )}
                                    <button className="border-2 border-white text-white px-8 py-3 rounded-lg font-bold text-lg hover:bg-white hover:text-orange-600 transition-colors flex items-center gap-2">
                                        <FaBookmark className="w-5 h-5" />
                                        Bookmark
                                    </button>
                                    <button className="border-2 border-white text-white px-6 py-3 rounded-lg font-bold hover:bg-white hover:text-orange-600 transition-colors">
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
                            <div className="text-3xl font-bold text-orange-600 mb-2">{scholarship.type}</div>
                            <div className="text-gray-600">Scholarship Type</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-blue-600 mb-2">{relatedUniversities.length}</div>
                            <div className="text-gray-600">Universities</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-purple-600 mb-2">{formatEligibility(scholarship.eligibility).length}</div>
                            <div className="text-gray-600">Requirements</div>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-green-600 mb-2">{scholarship.country}</div>
                            <div className="text-gray-600">Country</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Eligibility Requirements */}
                        {formatEligibility(scholarship.eligibility).length > 0 && (
                            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                                    <FiCheck className="w-6 h-6 text-green-600" />
                                    Eligibility Requirements ({formatEligibility(scholarship.eligibility).length})
                                </h2>
                                <div className="grid grid-cols-1 gap-4">
                                    {formatEligibility(scholarship.eligibility).map((requirement, index) => (
                                        <div key={index} className="bg-green-50 border border-green-200 rounded-lg p-4">
                                            <div className="flex items-start gap-3">
                                                <FiCheck className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                                                <span className="text-gray-800">{requirement}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Available Universities */}
                        {relatedUniversities.length > 0 && (
                            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                                    <FaUniversity className="w-6 h-6 text-blue-600" />
                                    Available at Universities ({relatedUniversities.length})
                                </h2>
                                <div className="grid grid-cols-1 gap-6">
                                    {relatedUniversities.map((university, index) => (
                                        <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="flex-1">
                                                    <h3 className="font-bold text-lg text-gray-800 mb-2">{university.name}</h3>
                                                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                                                        <FiMapPin className="w-4 h-4" />
                                                        <span>{university.country}</span>
                                                    </div>
                                                    {university.ranking && (
                                                        <div className="flex items-center gap-2 text-gray-600">
                                                            <BiCrown className="w-4 h-4 text-yellow-500" />
                                                            <span>Ranking: #{university.ranking}</span>
                                                        </div>
                                                    )}
                                                </div>
                                                <button
                                                    onClick={() => navigate(`/university/${university.id}`)}
                                                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                                                >
                                                    <FiExternalLink className="w-4 h-4" />
                                                    View
                                                </button>
                                            </div>
                                            
                                            {/* Available Majors for this scholarship */}
                                            {university.scholarshipMajors && university.scholarshipMajors.length > 0 && (
                                                <div>
                                                    <h4 className="font-semibold text-gray-700 mb-2">Available Majors for this Scholarship:</h4>
                                                    <div className="flex flex-wrap gap-2">
                                                        {university.scholarshipMajors.map((major, majorIndex) => (
                                                            <span
                                                                key={majorIndex}
                                                                className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                                                            >
                                                                {major}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* About This Scholarship */}
                        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
                            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                                <FaGraduationCap className="w-6 h-6 text-gray-600" />
                                About This Scholarship
                            </h2>
                            <div className="prose max-w-none text-gray-700">
                                <p className="text-lg leading-relaxed">
                                    {scholarship.description || 'This scholarship program is designed to support outstanding students in their academic pursuits. It provides financial assistance to help cover educational expenses and promotes excellence in higher education. Recipients are selected based on their academic achievements, leadership potential, and commitment to their field of study.'}
                                </p>
                                
                                {scholarship.additionalInfo && (
                                    <div className="mt-6">
                                        <h3 className="text-xl font-semibold text-gray-800 mb-3">Additional Information</h3>
                                        <p className="text-gray-700">{scholarship.additionalInfo}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Application Info */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <FiFileText className="w-5 h-5 text-orange-600" />
                                Application Info
                            </h3>
                            
                            <div className="space-y-4">
                                {/* Scholarship Type */}
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <FaTag className="w-4 h-4 text-orange-500" />
                                        <span className="font-semibold text-gray-700">Type</span>
                                    </div>
                                    <div className="text-gray-800">{scholarship.type}</div>
                                </div>

                                {/* Amount */}
                                {scholarship.amount && (
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <FiDollarSign className="w-4 h-4 text-green-500" />
                                            <span className="font-semibold text-gray-700">Amount</span>
                                        </div>
                                        <div className="text-2xl font-bold text-green-600">
                                            {scholarship.amount}
                                        </div>
                                    </div>
                                )}

                                {/* Country */}
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <FiGlobe className="w-4 h-4 text-blue-500" />
                                        <span className="font-semibold text-gray-700">Country</span>
                                    </div>
                                    <div className="text-gray-800">{scholarship.country}</div>
                                </div>

                                {/* Deadline */}
                                {scholarship.deadline && (
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <FiCalendar className="w-4 h-4 text-red-500" />
                                            <span className="font-semibold text-gray-700">Deadline</span>
                                        </div>
                                        <div className="text-gray-800">{formatDeadline(scholarship.deadline)}</div>
                                    </div>
                                )}
                            </div>

                            {/* Apply Button */}
                            {scholarship.link && (
                                <a
                                    href={scholarship.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full mt-6 bg-orange-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-orange-700 transition-colors flex items-center justify-center gap-2"
                                >
                                    <FaBullhorn className="w-4 h-4" />
                                    Apply Now
                                </a>
                            )}
                        </div>

                        {/* Quick Actions */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                            <h3 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h3>
                            <div className="space-y-3">
                                <button className="w-full bg-gray-100 text-gray-800 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
                                    <FaBookmark className="w-4 h-4" />
                                    Save Scholarship
                                </button>
                                <button className="w-full bg-gray-100 text-gray-800 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
                                    <FiExternalLink className="w-4 h-4" />
                                    Visit Website
                                </button>
                                <button className="w-full bg-gray-100 text-gray-800 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
                                    <FaShare className="w-4 h-4" />
                                    Share Scholarship
                                </button>
                            </div>
                        </div>

                        {/* Application Tips */}
                        <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl p-6 border border-orange-200">
                            <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                                <FiClock className="w-5 h-5 text-orange-600" />
                                Application Tips
                            </h3>
                            <div className="space-y-2 text-sm text-gray-700">
                                <div className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                    <span>Start your application early</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                    <span>Read all requirements carefully</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                    <span>Prepare all required documents</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                    <span>Write a compelling personal statement</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* CTA Section */}
            <div className="bg-gradient-to-r from-orange-600 to-red-600 text-white">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 py-16 text-center">
                    <h2 className="text-3xl font-bold mb-4">
                        Ready to Apply for {scholarship.name}?
                    </h2>
                    <p className="text-orange-100 mb-8 max-w-2xl mx-auto text-lg">
                        Don't miss this opportunity to advance your education. Take the first step towards securing your scholarship today.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        {scholarship.link && (
                            <a
                                href={scholarship.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-white text-orange-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-gray-100 transition-colors"
                            >
                                Apply Now
                            </a>
                        )}
                        <button
                            onClick={() => navigate('/explore-scholarships')}
                            className="border-2 border-white text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-white hover:text-orange-600 transition-colors"
                        >
                            Explore More Scholarships
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ScholarshipProfile;
