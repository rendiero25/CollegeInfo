import React, { useState, useEffect } from 'react';
import { useActivityLogger } from '../hooks/useActivityLogger';
import { useNavigate } from 'react-router-dom';
import { 
    FaUniversity, 
    FaGraduationCap, 
    FaMapMarkerAlt, 
    FaTag, 
    FaStar,
    FaArrowRight,
    FaEye,
    FaHeart,
    FaLightbulb,
    FaBrain,
    FaSearch
} from 'react-icons/fa';

const BehaviorBasedRecommendations = () => {
    const [recommendations, setRecommendations] = useState({
        university: null,
        scholarship: null
    });
    const [loading, setLoading] = useState(true);
    const [_error, setError] = useState(null);
    const { getBehaviorRecommendations } = useActivityLogger();
    const navigate = useNavigate();

    const fetchRecommendations = async () => {
        try {
            setLoading(true);
            setError(null);
            
            console.log('🔍 BehaviorBasedRecommendations: Starting to fetch recommendations...');

            // Get both university and scholarship recommendations
            const [universityRec, scholarshipRec] = await Promise.all([
                getBehaviorRecommendations('university'),
                getBehaviorRecommendations('scholarship')
            ]);

            console.log('🎓 University recommendation:', universityRec);
            console.log('💰 Scholarship recommendation:', scholarshipRec);

            setRecommendations({
                university: universityRec.university,
                scholarship: scholarshipRec.scholarship
            });
            
            console.log('✅ Recommendations set successfully');
        } catch (err) {
            console.error('❌ Error fetching behavior-based recommendations:', err);
            setError('Failed to load personalized recommendations');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRecommendations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleUniversityClick = (universityId) => {
        navigate(`/university/${universityId}`);
    };

    const handleScholarshipClick = (scholarshipId) => {
        navigate(`/scholarship/${scholarshipId}`);
    };

    const getPersonalizedMessage = (type, item) => {
        if (!item) return '';

        const messages = {
            university: [
                `🎯 Berdasarkan aktivitas pencarian Anda, ${item.name} sangat cocok untuk Anda!`,
                `✨ Kami perhatikan Anda sering mencari universitas seperti ini. ${item.name} adalah pilihan terbaik!`,
                `🔍 Dari riwayat pencarian Anda, ${item.name} memiliki program yang sesuai dengan minat Anda.`,
                `💡 Rekomendasi khusus untuk Anda: ${item.name} - berdasarkan preferensi yang Anda tunjukkan.`,
                `🎓 Universitas ini mungkin yang Anda cari: ${item.name} - sesuai dengan pola pencarian Anda.`
            ],
            scholarship: [
                `🌟 Berdasarkan minat Anda, beasiswa ${item.name} sangat relevan dengan profil Anda!`,
                `💰 Kami lihat Anda tertarik dengan beasiswa seperti ini. ${item.name} adalah yang terbaik!`,
                `🎯 Dari aktivitas Anda, ${item.name} cocok dengan bidang yang Anda minati.`,
                `✨ Rekomendasi beasiswa personal: ${item.name} - sesuai dengan pencarian Anda sebelumnya.`,
                `🔥 Jangan lewatkan kesempatan ini: ${item.name} - berdasarkan preferensi yang Anda tunjukkan.`
            ]
        };

        const typeMessages = messages[type] || [];
        return typeMessages[Math.floor(Math.random() * typeMessages.length)];
    };

    if (loading) {
        return (
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                        <FaBrain className="text-blue-500 mr-2" />
                        <h3 className="text-lg font-semibold text-gray-900">
                            Rekomendasi Personal untuk Anda
                        </h3>
                    </div>
                    <div className="animate-pulse">
                        <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                    </div>
                </div>
                <div className="space-y-4">
                    <div className="animate-pulse">
                        <div className="h-32 bg-gray-200 rounded-lg"></div>
                    </div>
                    <div className="animate-pulse">
                        <div className="h-32 bg-gray-200 rounded-lg"></div>
                    </div>
                </div>
            </div>
        );
    }

    // Don't show the component if no recommendations
    if (!recommendations.university && !recommendations.scholarship) {
        return (
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                        <FaBrain className="text-blue-500 mr-2" />
                        <h3 className="text-lg font-semibold text-gray-900">
                            Rekomendasi Personal untuk Anda
                        </h3>
                    </div>
                </div>
                <div className="text-center py-8">
                    <FaSearch className="mx-auto text-gray-400 text-6xl mb-4" />
                    <p className="text-gray-600 mb-2">Mulai jelajahi universitas dan beasiswa!</p>
                    <p className="text-gray-500 text-sm">
                        Semakin banyak Anda mencari dan melihat profil, semakin personal rekomendasi yang kami berikan.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                    <FaBrain className="text-blue-500 mr-2" />
                    <h3 className="text-lg font-semibold text-gray-900">
                        Rekomendasi Personal untuk Anda
                    </h3>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                    <FaLightbulb className="mr-1" />
                    <span>Berdasarkan aktivitas Anda</span>
                </div>
            </div>

            <div className="space-y-4">
                {/* University Recommendation */}
                {recommendations.university && (
                    <div className="border border-blue-200 rounded-lg p-4 bg-blue-50 hover:bg-blue-100 transition-colors duration-200">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <div className="flex items-center mb-2">
                                    <FaUniversity className="text-blue-600 mr-2" />
                                    <span className="text-sm font-medium text-blue-600">
                                        Universitas Rekomendasi
                                    </span>
                                    <div className="ml-2 flex items-center">
                                        <FaStar className="text-yellow-500 text-xs" />
                                        <span className="text-xs text-gray-600 ml-1">
                                            Score: {recommendations.university.recommendationScore || 0}
                                        </span>
                                    </div>
                                </div>
                                
                                <p className="text-sm text-blue-800 mb-3 font-medium">
                                    {getPersonalizedMessage('university', recommendations.university)}
                                </p>
                                
                                <div className="space-y-2">
                                    <h4 className="font-semibold text-gray-900">
                                        {recommendations.university.name}
                                    </h4>
                                    
                                    <div className="flex items-center text-sm text-gray-600">
                                        <FaMapMarkerAlt className="mr-1" />
                                        <span>{recommendations.university.country}</span>
                                    </div>
                                    
                                    {recommendations.university.majors && recommendations.university.majors.length > 0 && (
                                        <div className="flex items-center text-sm text-gray-600">
                                            <FaGraduationCap className="mr-1" />
                                            <span>
                                                {recommendations.university.majors.slice(0, 2).join(', ')}
                                                {recommendations.university.majors.length > 2 && '...'}
                                            </span>
                                        </div>
                                    )}
                                    
                                    {recommendations.university.programs && recommendations.university.programs.length > 0 && (
                                        <div className="flex items-center text-sm text-gray-600">
                                            <FaTag className="mr-1" />
                                            <span>
                                                {recommendations.university.programs.slice(0, 2).join(', ')}
                                                {recommendations.university.programs.length > 2 && '...'}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            <button
                                onClick={() => handleUniversityClick(recommendations.university.id)}
                                className="ml-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center text-sm"
                            >
                                <FaEye className="mr-1" />
                                Lihat Detail
                                <FaArrowRight className="ml-1" />
                            </button>
                        </div>
                    </div>
                )}

                {/* Scholarship Recommendation */}
                {recommendations.scholarship && (
                    <div className="border border-green-200 rounded-lg p-4 bg-green-50 hover:bg-green-100 transition-colors duration-200">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <div className="flex items-center mb-2">
                                    <FaGraduationCap className="text-green-600 mr-2" />
                                    <span className="text-sm font-medium text-green-600">
                                        Beasiswa Rekomendasi
                                    </span>
                                    <div className="ml-2 flex items-center">
                                        <FaStar className="text-yellow-500 text-xs" />
                                        <span className="text-xs text-gray-600 ml-1">
                                            Score: {recommendations.scholarship.recommendationScore || 0}
                                        </span>
                                    </div>
                                </div>
                                
                                <p className="text-sm text-green-800 mb-3 font-medium">
                                    {getPersonalizedMessage('scholarship', recommendations.scholarship)}
                                </p>
                                
                                <div className="space-y-2">
                                    <h4 className="font-semibold text-gray-900">
                                        {recommendations.scholarship.name}
                                    </h4>
                                    
                                    <div className="flex items-center text-sm text-gray-600">
                                        <FaMapMarkerAlt className="mr-1" />
                                        <span>{recommendations.scholarship.country}</span>
                                    </div>
                                    
                                    {recommendations.scholarship.coverage && recommendations.scholarship.coverage.length > 0 && (
                                        <div className="flex items-center text-sm text-gray-600">
                                            <FaTag className="mr-1" />
                                            <span>
                                                {recommendations.scholarship.coverage.slice(0, 2).join(', ')}
                                                {recommendations.scholarship.coverage.length > 2 && '...'}
                                            </span>
                                        </div>
                                    )}
                                    
                                    {recommendations.scholarship.description && (
                                        <p className="text-sm text-gray-600 line-clamp-2">
                                            {recommendations.scholarship.description}
                                        </p>
                                    )}
                                </div>
                            </div>
                            
                            <button
                                onClick={() => handleScholarshipClick(recommendations.scholarship.id)}
                                className="ml-4 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center text-sm"
                            >
                                <FaEye className="mr-1" />
                                Lihat Detail
                                <FaArrowRight className="ml-1" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Footer with refresh button */}
            <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between">
                    <div className="flex items-center text-xs text-gray-500">
                        <FaSearch className="mr-1" />
                        <span>Rekomendasi diperbarui berdasarkan aktivitas pencarian terbaru</span>
                    </div>
                    <button
                        onClick={fetchRecommendations}
                        className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                    >
                        Refresh
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BehaviorBasedRecommendations;
