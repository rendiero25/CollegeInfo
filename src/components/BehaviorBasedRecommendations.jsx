import React, { useState, useEffect, useCallback } from 'react';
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

const BehaviorBasedRecommendations = () => {
    const [recommendations, setRecommendations] = useState({
        university: null,
        scholarship: null
    });
    const [loading, setLoading] = useState(true);
    const [_error, setError] = useState(null);
    const { getBehaviorRecommendations, getActivityLogs } = useActivityLogger();
    const navigate = useNavigate();

    const fetchRecommendations = async () => {
        try {
            setLoading(true);
            setError(null);
            
            console.log('🔍 BehaviorBasedRecommendations: Starting to fetch recommendations...');
            console.log('🔍 Current timestamp:', new Date().toISOString());
            console.log('🔍 Component mounted and about to call getBehaviorRecommendations...');

            // Get user activity logs first
            const userActivityLogs = await getActivityLogs(50);
            console.log('📋 User activity logs:', userActivityLogs);

            // Get both university and scholarship recommendations
            console.log('🎯 Calling getBehaviorRecommendations for university...');
            const universityRec = await getBehaviorRecommendations('university');
            console.log('🎓 University recommendation response:', universityRec);
            
            console.log('� Calling getBehaviorRecommendations for scholarship...');
            const scholarshipRec = await getBehaviorRecommendations('scholarship');
            console.log('💰 Scholarship recommendation response:', scholarshipRec);
            
            // More detailed logging
            console.log('🔍 University recommendation object structure:', JSON.stringify(universityRec, null, 2));
            console.log('🔍 Scholarship recommendation object structure:', JSON.stringify(scholarshipRec, null, 2));
            
            // Check if university property exists
            console.log('📊 University rec has university property?', Object.prototype.hasOwnProperty.call(universityRec, 'university'));
            console.log('📊 University value:', universityRec.university);
            console.log('📊 University type:', typeof universityRec.university);
            
            // Check if scholarship property exists
            console.log('📊 Scholarship rec has scholarship property?', Object.prototype.hasOwnProperty.call(scholarshipRec, 'scholarship'));
            console.log('📊 Scholarship value:', scholarshipRec.scholarship);
            console.log('📊 Scholarship type:', typeof scholarshipRec.scholarship);

            // Log the exact structure we're setting
            const newRecommendations = {
                university: universityRec?.university || null,
                scholarship: scholarshipRec?.scholarship || null
            };
            
            console.log('🔍 Setting recommendations to:', newRecommendations);
            setRecommendations(newRecommendations);
            
            console.log('✅ Recommendations set successfully');
            console.log('🔍 Final state - university:', newRecommendations.university);
            console.log('🔍 Final state - scholarship:', newRecommendations.scholarship);
            
            // Force a re-render check
            setTimeout(() => {
                console.log('⏰ Post-render check - current recommendations state:', recommendations);
            }, 100);
            
        } catch (err) {
            console.error('❌ Error fetching behavior-based recommendations:', err);
            console.error('❌ Error stack:', err.stack);
            setError('Failed to load personalized recommendations');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        console.log('🚀 BehaviorBasedRecommendations mounted');
        
        fetchRecommendations();
        
        // Smart refresh: Listen for user activity events
        const handleActivityRefresh = (event) => {
            const { type, targetType } = event.detail || {};
            console.log('🎯 User activity detected:', type, targetType);
            
            // Only refresh for relevant activities
            if (['search', 'view_profile', 'filter'].includes(type)) {
                console.log('🔄 Triggering smart refresh based on user activity');
                setTimeout(() => fetchRecommendations(), 2000); // Delay 2 seconds
            }
        };
        
        window.addEventListener('userActivityLogged', handleActivityRefresh);
        
        // Fallback: Auto-refresh every 5 minutes for passive updates
        const refreshInterval = setInterval(() => {
            console.log('⏰ Fallback auto-refresh triggered (every 5 minutes)');
            fetchRecommendations();
        }, 5 * 60 * 1000); // 5 minutes

        return () => {
            console.log('🔚 BehaviorBasedRecommendations unmounting, clearing listeners');
            window.removeEventListener('userActivityLogged', handleActivityRefresh);
            clearInterval(refreshInterval);
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    
    // Debug effect to monitor recommendations state changes
    useEffect(() => {
        console.log('📊 Recommendations state changed:', {
            university: !!recommendations.university,
            scholarship: !!recommendations.scholarship
        });
    }, [recommendations]);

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

    // Show loading state
    if (loading) {
        return (
            <div className="space-y-6">
                {/* University Loading Section */}
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center">
                            <FaUniversity className="text-blue-500 mr-3" />
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900">
                                    Rekomendasi Universitas Personal
                                </h3>
                                <p className="text-sm text-blue-600">🔄 Sedang menganalisis aktivitas Anda...</p>
                            </div>
                        </div>
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                    </div>
                    <div className="animate-pulse">
                        <div className="h-32 bg-blue-100 rounded-lg flex items-center justify-center">
                            <p className="text-blue-600 font-medium">⚡ Menganalisis preferensi Anda...</p>
                        </div>
                    </div>
                </div>

                {/* Scholarship Loading Section */}
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center">
                            <FaGraduationCap className="text-green-500 mr-3" />
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900">
                                    Rekomendasi Beasiswa Personal
                                </h3>
                                <p className="text-sm text-green-600">🔄 Sedang menganalisis aktivitas Anda...</p>
                            </div>
                        </div>
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
                    </div>
                    <div className="animate-pulse">
                        <div className="h-32 bg-green-100 rounded-lg flex items-center justify-center">
                            <p className="text-green-600 font-medium">⚡ Menganalisis preferensi Anda...</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Show content regardless of recommendations status to prevent flickering
    return (
        <div className="space-y-6">
            {/* University Recommendations Section */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center">
                        <FaUniversity className="text-blue-500 mr-3" />
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                                Rekomendasi Universitas Personal
                            </h3>
                            <p className="text-sm text-gray-600">Berdasarkan aktivitas pencarian Anda</p>
                        </div>
                    </div>
                    <div className="flex items-center text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                        <FaLightbulb className="mr-1" />
                        <span>Auto-refresh</span>
                    </div>
                </div>

                {recommendations.university ? (
                    <div className="border border-blue-200 rounded-lg p-4 bg-blue-50 hover:bg-blue-100 transition-colors duration-200">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <div className="flex items-center mb-2">
                                    <span className="text-sm font-medium text-blue-600">
                                        Universitas Terbaik untuk Anda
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
                ) : (
                    <div className="text-center py-8">
                        <FaLightbulb className="mx-auto text-gray-400 text-4xl mb-4" />
                        <p className="text-gray-600 mb-2">Tidak ada rekomendasi universitas yang tersedia</p>
                        <p className="text-gray-500 text-sm mb-3">
                            Kemungkinan penyebab:
                        </p>
                        <ul className="text-left text-gray-500 text-sm mb-4 max-w-md mx-auto">
                            <li>• Database universitas kosong</li>
                            <li>• Belum ada aktivitas pencarian/filter</li>
                            <li>• Belum login atau tidak terautentikasi</li>
                        </ul>
                        <p className="text-gray-500 text-sm mb-3">
                            Silakan coba:
                        </p>
                        <ul className="text-left text-gray-500 text-sm mb-4 max-w-md mx-auto">
                            <li>• Jelajahi universitas dan lakukan pencarian</li>
                            <li>• Gunakan filter berdasarkan negara/jurusan</li>
                            <li>• Lihat profil universitas yang menarik</li>
                        </ul>
                        
                        {/* Debug info - enhanced for better diagnosis */}
                        <div className="text-left bg-gray-50 p-3 rounded text-xs text-gray-600 mt-4">
                            <p><strong>Debug Info:</strong></p>
                            <p>Loading: {loading ? 'Yes' : 'No'}</p>
                            <p>Error: {_error || 'None'}</p>
                            <p>University data: {recommendations.university ? 'Found' : 'Not found'}</p>
                            <p>University type: {typeof recommendations.university}</p>
                            <p>University value: {JSON.stringify(recommendations.university)}</p>
                            <p>Recommendations object: {JSON.stringify(recommendations)}</p>
                        </div>
                        
                        <div className="mt-4">
                            <button
                                onClick={() => {
                                    console.log('🔄 Manual refresh triggered');
                                    fetchRecommendations();
                                }}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm mr-2"
                            >
                                🔄 Coba Lagi
                            </button>
                            <button
                                onClick={() => navigate('/explore-colleges')}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm mr-2"
                            >
                                🔍 Jelajahi Universitas
                            </button>
                            <button
                                onClick={() => {
                                    console.log('🧪 Testing database connection...');
                                    // Test database connection
                                    import('../services/ActivityLogger').then(({ getBehaviorBasedRecommendations }) => {
                                        getBehaviorBasedRecommendations('test-user', 'university').then(result => {
                                            console.log('🧪 Test result:', result);
                                        });
                                    });
                                }}
                                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm"
                            >
                                🧪 Test Database
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Scholarship Recommendations Section */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center">
                        <FaGraduationCap className="text-green-500 mr-3" />
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                                Rekomendasi Beasiswa Personal
                            </h3>
                            <p className="text-sm text-gray-600">Berdasarkan aktivitas pencarian Anda</p>
                        </div>
                    </div>
                    {/* <div className="flex items-center text-sm text-green-600 bg-green-50 px-3 py-1 rounded-full">
                        <FaLightbulb className="mr-1" />
                        <span>Auto-refresh</span>
                    </div> */}
                </div>

                {recommendations.scholarship ? (
                    <div className="border border-green-200 rounded-lg p-4 bg-green-50 hover:bg-green-100 transition-colors duration-200">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <div className="flex items-center mb-2">
                                    <span className="text-sm font-medium text-green-600">
                                        Beasiswa Terbaik untuk Anda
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
                ) : (
                    <div className="text-center py-8">
                        <FaLightbulb className="mx-auto text-gray-400 text-4xl mb-4" />
                        <p className="text-gray-600 mb-2">Sedang menganalisis aktivitas Anda...</p>
                        <p className="text-gray-500 text-sm mb-3">
                            Jelajahi lebih banyak beasiswa untuk mendapatkan rekomendasi personal!
                        </p>
                        
                        {/* Debug info - temporary for testing */}
                        <div className="text-left bg-gray-50 p-3 rounded text-xs text-gray-600 mt-4">
                            <p><strong>Debug Info:</strong></p>
                            <p>Loading: {loading ? 'Yes' : 'No'}</p>
                            <p>Scholarship data: {recommendations.scholarship ? 'Found' : 'Not found'}</p>
                            <p>Scholarship type: {typeof recommendations.scholarship}</p>
                            <p>Scholarship value: {JSON.stringify(recommendations.scholarship)}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BehaviorBasedRecommendations;
