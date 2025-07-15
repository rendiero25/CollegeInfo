import React, { useState, useEffect } from 'react';
import { useActivityLogger } from '../hooks/useActivityLogger';
import { useNavigate } from 'react-router-dom';
import { 
    FaGraduationCap, 
    FaMapMarkerAlt, 
    FaTag, 
    FaStar,
    FaArrowRight,
    FaEye,
    FaHeart,
    FaLightbulb,
    FaBrain
} from 'react-icons/fa';

const ScholarshipRecommendations = () => {
    const [recommendation, setRecommendation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [_error, setError] = useState(null);
    const { getBehaviorRecommendations } = useActivityLogger();
    const navigate = useNavigate();

    const fetchRecommendation = async () => {
        try {
            setLoading(true);
            setError(null);
            
            console.log('🔍 ScholarshipRecommendations: Fetching scholarship recommendation...');

            const scholarshipRec = await getBehaviorRecommendations('scholarship');
            console.log('💰 Scholarship recommendation:', scholarshipRec);

            setRecommendation(scholarshipRec.scholarship);
            console.log('✅ Scholarship recommendation set successfully');
        } catch (err) {
            console.error('❌ Error fetching scholarship recommendation:', err);
            setError('Failed to load scholarship recommendation');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRecommendation();
        
        // Auto-refresh recommendations every 5 minutes based on user activity
        const refreshInterval = setInterval(() => {
            fetchRecommendation();
        }, 5 * 60 * 1000); // 5 minutes

        return () => clearInterval(refreshInterval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleScholarshipClick = (scholarshipId) => {
        navigate(`/scholarship/${scholarshipId}`);
    };

    const getPersonalizedMessage = (item) => {
        if (!item) return '';

        const messages = [
            `💰 Berdasarkan pencarian Anda, ${item.name} sangat cocok untuk profil akademik Anda!`,
            `⭐ Kami perhatikan minat Anda pada beasiswa seperti ini. ${item.name} adalah peluang terbaik!`,
            `🎯 Dari aktivitas Anda, ${item.name} sesuai dengan kriteria yang Anda cari.`,
            `🌟 Rekomendasi khusus: ${item.name} - berdasarkan preferensi beasiswa Anda.`,
            `🏆 Beasiswa ini mungkin yang Anda butuhkan: ${item.name} - sesuai dengan pola pencarian Anda.`
        ];

        return messages[Math.floor(Math.random() * messages.length)];
    };

    if (loading) {
        return (
            <div className="bg-gradient-to-br from-purple-50 to-pink-100 border border-purple-200 rounded-2xl p-6 shadow-lg">
                <div className="flex items-center mb-4">
                    <div className="bg-purple-100 p-3 rounded-full mr-4">
                        <FaBrain className="text-purple-600 text-xl" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-800">Rekomendasi Beasiswa untuk Anda</h3>
                        <p className="text-sm text-gray-600">Berdasarkan aktivitas pencarian terbaru</p>
                    </div>
                </div>
                <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                </div>
            </div>
        );
    }

    if (!recommendation) {
        return (
            <div className="bg-gradient-to-br from-purple-50 to-pink-100 border border-purple-200 rounded-2xl p-6 shadow-lg">
                <div className="flex items-center mb-4">
                    <div className="bg-purple-100 p-3 rounded-full mr-4">
                        <FaBrain className="text-purple-600 text-xl" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-800">Rekomendasi Beasiswa untuk Anda</h3>
                        <p className="text-sm text-gray-600">Berdasarkan aktivitas pencarian terbaru</p>
                    </div>
                </div>
                <div className="text-center py-8">
                    <FaLightbulb className="text-4xl text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600">Belum ada rekomendasi beasiswa tersedia</p>
                    <p className="text-sm text-gray-500 mt-1">Mulai jelajahi beasiswa untuk mendapatkan rekomendasi personal</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-gradient-to-br from-purple-50 to-pink-100 border border-purple-200 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center mb-4">
                <div className="bg-purple-100 p-3 rounded-full mr-4">
                    <FaBrain className="text-purple-600 text-xl" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-gray-800">Rekomendasi Beasiswa untuk Anda</h3>
                    <p className="text-sm text-gray-600">Berdasarkan aktivitas pencarian terbaru</p>
                </div>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm">
                <div className="mb-3">
                    <p className="text-sm text-purple-700 font-medium mb-2">
                        {getPersonalizedMessage(recommendation)}
                    </p>
                </div>

                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <div className="flex items-center mb-2">
                            <FaGraduationCap className="text-purple-600 mr-2" />
                            <h4 className="text-xl font-bold text-gray-800">
                                {recommendation.name}
                            </h4>
                        </div>
                        
                        <div className="flex items-center text-sm text-gray-600 mb-1">
                            <FaMapMarkerAlt className="mr-1" />
                            <span>{recommendation.country}</span>
                        </div>
                        
                        {recommendation.type && (
                            <div className="flex items-center text-sm text-gray-600 mb-1">
                                <FaStar className="mr-1 text-yellow-500" />
                                <span>{recommendation.type}</span>
                            </div>
                        )}
                        
                        {recommendation.coverage && recommendation.coverage.length > 0 && (
                            <div className="flex items-center text-sm text-gray-600 mb-1">
                                <FaTag className="mr-1" />
                                <span>
                                    {recommendation.coverage.slice(0, 2).join(', ')}
                                    {recommendation.coverage.length > 2 && '...'}
                                </span>
                            </div>
                        )}
                        
                        {recommendation.amount && (
                            <div className="flex items-center text-sm text-gray-600 mb-1">
                                <FaHeart className="mr-1 text-green-500" />
                                <span>Amount: {new Intl.NumberFormat('id-ID', { 
                                    style: 'currency', 
                                    currency: 'USD' 
                                }).format(recommendation.amount)}</span>
                            </div>
                        )}
                        
                        {recommendation.description && (
                            <p className="text-sm text-gray-600 line-clamp-2 mt-2">
                                {recommendation.description}
                            </p>
                        )}
                    </div>
                    
                    <button
                        onClick={() => handleScholarshipClick(recommendation.id)}
                        className="ml-4 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors duration-200 flex items-center text-sm"
                    >
                        <FaEye className="mr-1" />
                        Lihat Detail
                        <FaArrowRight className="ml-1" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ScholarshipRecommendations;
