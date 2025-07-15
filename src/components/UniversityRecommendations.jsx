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
    FaBrain
} from 'react-icons/fa';

const UniversityRecommendations = () => {
    const [recommendation, setRecommendation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [_error, setError] = useState(null);
    const { getBehaviorRecommendations } = useActivityLogger();
    const navigate = useNavigate();

    const fetchRecommendation = async () => {
        try {
            setLoading(true);
            setError(null);
            
            console.log('🔍 UniversityRecommendations: Fetching university recommendation...');

            const universityRec = await getBehaviorRecommendations('university');
            console.log('🎓 University recommendation:', universityRec);

            setRecommendation(universityRec.university);
            console.log('✅ University recommendation set successfully');
        } catch (err) {
            console.error('❌ Error fetching university recommendation:', err);
            setError('Failed to load university recommendation');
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

    const handleUniversityClick = (universityId) => {
        navigate(`/university/${universityId}`);
    };

    const getPersonalizedMessage = (item) => {
        if (!item) return '';

        const messages = [
            `🎯 Berdasarkan aktivitas pencarian Anda, ${item.name} sangat cocok untuk Anda!`,
            `✨ Kami perhatikan Anda sering mencari universitas seperti ini. ${item.name} adalah pilihan terbaik!`,
            `🔍 Dari riwayat pencarian Anda, ${item.name} memiliki program yang sesuai dengan minat Anda.`,
            `💡 Rekomendasi khusus untuk Anda: ${item.name} - berdasarkan preferensi yang Anda tunjukkan.`,
            `🎓 Universitas ini mungkin yang Anda cari: ${item.name} - sesuai dengan pola pencarian Anda.`
        ];

        return messages[Math.floor(Math.random() * messages.length)];
    };

    if (loading) {
        return (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-100 border border-blue-200 rounded-2xl p-6 shadow-lg">
                <div className="flex items-center mb-4">
                    <div className="bg-blue-100 p-3 rounded-full mr-4">
                        <FaBrain className="text-blue-600 text-xl" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-800">Rekomendasi Universitas untuk Anda</h3>
                        <p className="text-sm text-gray-600">Berdasarkan aktivitas pencarian terbaru</p>
                    </div>
                </div>
                <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
            </div>
        );
    }

    if (!recommendation) {
        return (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-100 border border-blue-200 rounded-2xl p-6 shadow-lg">
                <div className="flex items-center mb-4">
                    <div className="bg-blue-100 p-3 rounded-full mr-4">
                        <FaBrain className="text-blue-600 text-xl" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-800">Rekomendasi Universitas untuk Anda</h3>
                        <p className="text-sm text-gray-600">Berdasarkan aktivitas pencarian terbaru</p>
                    </div>
                </div>
                <div className="text-center py-8">
                    <FaLightbulb className="text-4xl text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600">Belum ada rekomendasi universitas tersedia</p>
                    <p className="text-sm text-gray-500 mt-1">Mulai jelajahi universitas untuk mendapatkan rekomendasi personal</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-100 border border-blue-200 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center mb-4">
                <div className="bg-blue-100 p-3 rounded-full mr-4">
                    <FaBrain className="text-blue-600 text-xl" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-gray-800">Rekomendasi Universitas untuk Anda</h3>
                    <p className="text-sm text-gray-600">Berdasarkan aktivitas pencarian terbaru</p>
                </div>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm">
                <div className="mb-3">
                    <p className="text-sm text-blue-700 font-medium mb-2">
                        {getPersonalizedMessage(recommendation)}
                    </p>
                </div>

                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <div className="flex items-center mb-2">
                            <FaUniversity className="text-blue-600 mr-2" />
                            <h4 className="text-xl font-bold text-gray-800">
                                {recommendation.name}
                            </h4>
                        </div>
                        
                        <div className="flex items-center text-sm text-gray-600 mb-1">
                            <FaMapMarkerAlt className="mr-1" />
                            <span>{recommendation.country}</span>
                        </div>
                        
                        {recommendation.ranking && (
                            <div className="flex items-center text-sm text-gray-600 mb-1">
                                <FaStar className="mr-1 text-yellow-500" />
                                <span>Ranking #{recommendation.ranking}</span>
                            </div>
                        )}
                        
                        {recommendation.majors && recommendation.majors.length > 0 && (
                            <div className="flex items-center text-sm text-gray-600">
                                <FaGraduationCap className="mr-1" />
                                <span>
                                    {recommendation.majors.slice(0, 2).map(major => 
                                        typeof major === 'object' ? major.name : major
                                    ).join(', ')}
                                    {recommendation.majors.length > 2 && '...'}
                                </span>
                            </div>
                        )}
                        
                        {recommendation.programs && recommendation.programs.length > 0 && (
                            <div className="flex items-center text-sm text-gray-600">
                                <FaTag className="mr-1" />
                                <span>
                                    {recommendation.programs.slice(0, 2).join(', ')}
                                    {recommendation.programs.length > 2 && '...'}
                                </span>
                            </div>
                        )}
                        
                        {recommendation.description && (
                            <p className="text-sm text-gray-600 line-clamp-2 mt-2">
                                {recommendation.description}
                            </p>
                        )}
                    </div>
                    
                    <button
                        onClick={() => handleUniversityClick(recommendation.id)}
                        className="ml-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center text-sm"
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

export default UniversityRecommendations;
