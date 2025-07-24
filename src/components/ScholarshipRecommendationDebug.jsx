import React, { useState } from 'react';
import { useActivityLogger } from '../hooks/useActivityLogger';
import { FaGraduationCap, FaChartLine, FaLightbulb, FaMoneyBillWave } from 'react-icons/fa';

const ScholarshipRecommendationDebug = () => {
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(false);
    const { getActivityLogs } = useActivityLogger();

    const runScholarshipAnalysis = async () => {
        setLoading(true);
        try {
            // Get activity logs
            const logs = await getActivityLogs(50);
            
            // Import the analysis function
            const ActivityLogger = await import('../services/ActivityLogger');
            
            // Run analysis
            const patterns = ActivityLogger.analyzeBehaviorPatterns(logs);
            
            // Calculate scholarship-specific insights
            const scholarshipInsights = {
                ...patterns,
                scholarshipReadiness: calculateScholarshipReadiness(patterns),
                majorFocus: getMajorFocusScore(patterns),
                academicInterest: getAcademicInterestLevel(patterns)
            };
            
            setAnalysis(scholarshipInsights);
            
            console.log('💰 Scholarship Analysis Debug:', scholarshipInsights);
        } catch (error) {
            console.error('Error running scholarship analysis:', error);
        } finally {
            setLoading(false);
        }
    };

    const calculateScholarshipReadiness = (patterns) => {
        let score = 0;
        let maxScore = 100;

        // Major exploration (30 points)
        const majorViews = patterns.majorViewFrequency || 0;
        const majorScore = Math.min(majorViews * 10, 30);
        score += majorScore;

        // Academic diversity (20 points)
        const uniqueMajors = Object.keys(patterns.viewedMajors || {}).length;
        const diversityScore = Math.min(uniqueMajors * 5, 20);
        score += diversityScore;

        // Search activity (25 points)
        const searchScore = Math.min(patterns.searchFrequency * 5, 25);
        score += searchScore;

        // Profile views (15 points)
        const profileScore = Math.min(patterns.viewProfileFrequency * 7.5, 15);
        score += profileScore;

        // Page exploration (10 points)
        const exploreScore = Math.min(
            ((patterns.explorePageViews?.['explore-majors'] || 0) * 3 +
             (patterns.explorePageViews?.['explore-scholarships'] || 0) * 2), 10
        );
        score += exploreScore;

        return {
            score: Math.round(score),
            maxScore,
            percentage: Math.round((score / maxScore) * 100),
            breakdown: {
                majorExploration: { score: majorScore, max: 30 },
                academicDiversity: { score: diversityScore, max: 20 },
                searchActivity: { score: searchScore, max: 25 },
                profileViews: { score: profileScore, max: 15 },
                pageExploration: { score: exploreScore, max: 10 }
            }
        };
    };

    const getMajorFocusScore = (patterns) => {
        const totalMajorViews = patterns.majorViewFrequency || 0;
        const uniqueMajors = Object.keys(patterns.viewedMajors || {}).length;
        
        if (totalMajorViews === 0) return { level: 'No Focus', score: 0, color: 'red' };
        if (uniqueMajors >= 5) return { level: 'Broad Explorer', score: 85, color: 'blue' };
        if (uniqueMajors >= 3) return { level: 'Multi-Interest', score: 70, color: 'green' };
        if (uniqueMajors >= 2) return { level: 'Dual Focus', score: 60, color: 'yellow' };
        return { level: 'Single Focus', score: 40, color: 'orange' };
    };

    const getAcademicInterestLevel = (patterns) => {
        const majorKeywords = Object.keys(patterns.majors || {}).length;
        const majorViews = patterns.majorViewFrequency || 0;
        const combined = majorKeywords + majorViews;

        if (combined >= 15) return { level: 'Very High', score: 95, color: 'green' };
        if (combined >= 10) return { level: 'High', score: 80, color: 'blue' };
        if (combined >= 5) return { level: 'Moderate', score: 60, color: 'yellow' };
        if (combined >= 2) return { level: 'Low', score: 40, color: 'orange' };
        return { level: 'Very Low', score: 20, color: 'red' };
    };

    return (
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4 mt-4">
            <div className="flex items-center gap-2 mb-4">
                <FaMoneyBillWave className="text-purple-500" />
                <h4 className="font-semibold text-gray-800">Scholarship Recommendation Analysis</h4>
                <button
                    onClick={runScholarshipAnalysis}
                    disabled={loading}
                    className="ml-auto px-3 py-1 bg-purple-500 text-white rounded text-sm hover:bg-purple-600 disabled:opacity-50"
                >
                    {loading ? 'Analyzing...' : 'Analyze for Scholarships'}
                </button>
            </div>

            {analysis && (
                <div className="space-y-4">
                    {/* Scholarship Readiness Score */}
                    <div className="bg-white p-4 rounded-lg border border-purple-200">
                        <h5 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                            <FaChartLine className="text-purple-500" />
                            Scholarship Application Readiness
                        </h5>
                        
                        <div className="flex items-center gap-4 mb-4">
                            <div className="flex-1 bg-gray-200 rounded-full h-3">
                                <div 
                                    className="bg-purple-500 h-3 rounded-full transition-all duration-500"
                                    style={{ width: `${analysis.scholarshipReadiness.percentage}%` }}
                                ></div>
                            </div>
                            <div className="text-2xl font-bold text-purple-600">
                                {analysis.scholarshipReadiness.percentage}%
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3 text-sm">
                            {Object.entries(analysis.scholarshipReadiness.breakdown).map(([key, data]) => (
                                <div key={key} className="bg-purple-50 p-2 rounded border">
                                    <div className="font-medium text-gray-700 capitalize text-xs mb-1">
                                        {key.replace(/([A-Z])/g, ' $1').trim()}
                                    </div>
                                    <div className="text-purple-600 font-bold">
                                        {data.score}/{data.max}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Major Focus & Academic Interest */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-white p-3 rounded border">
                            <h5 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                                <FaGraduationCap className="text-blue-500" />
                                Major Focus Pattern
                            </h5>
                            <div className="flex items-center justify-between">
                                <span className="text-lg font-semibold">{analysis.majorFocus.level}</span>
                                <span className={`px-2 py-1 rounded text-sm font-medium text-${analysis.majorFocus.color}-600 bg-${analysis.majorFocus.color}-100`}>
                                    {analysis.majorFocus.score}/100
                                </span>
                            </div>
                        </div>

                        <div className="bg-white p-3 rounded border">
                            <h5 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                                <FaLightbulb className="text-yellow-500" />
                                Academic Interest Level
                            </h5>
                            <div className="flex items-center justify-between">
                                <span className="text-lg font-semibold">{analysis.academicInterest.level}</span>
                                <span className={`px-2 py-1 rounded text-sm font-medium text-${analysis.academicInterest.color}-600 bg-${analysis.academicInterest.color}-100`}>
                                    {analysis.academicInterest.score}/100
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Major-Specific Insights for Scholarships */}
                    {analysis.viewedMajors && Object.keys(analysis.viewedMajors).length > 0 && (
                        <div className="bg-white p-3 rounded border">
                            <h5 className="font-medium text-gray-700 mb-2">Major Interest for Scholarship Matching</h5>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                                {Object.entries(analysis.viewedMajors).slice(0, 6).map(([major, count]) => (
                                    <div key={major} className="flex justify-between bg-gradient-to-r from-purple-50 to-pink-50 px-3 py-2 rounded">
                                        <span className="font-medium capitalize">{major}</span>
                                        <span className="text-purple-600 font-bold">{count} views</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Scholarship-Specific Recommendations */}
                    <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-3 rounded border border-yellow-200">
                        <h5 className="font-medium text-gray-700 mb-2">💡 Scholarship Application Tips</h5>
                        <div className="text-sm space-y-1">
                            {analysis.scholarshipReadiness.percentage >= 80 && (
                                <div className="text-green-700">✓ Excellent preparation! You show strong academic focus and exploration.</div>
                            )}
                            {analysis.majorFocus.score < 50 && (
                                <div className="text-orange-700">• Explore more majors to find scholarship opportunities in different fields</div>
                            )}
                            {analysis.academicInterest.score < 60 && (
                                <div className="text-orange-700">• Increase your academic exploration to better match with scholarship criteria</div>
                            )}
                            {(analysis.explorePageViews?.['explore-scholarships'] || 0) < 3 && (
                                <div className="text-blue-700">• Visit the Explore Scholarships page more often to find relevant opportunities</div>
                            )}
                            {analysis.scholarshipReadiness.percentage >= 70 && (
                                <div className="text-green-700">✓ You're ready to start applying for scholarships in your areas of interest!</div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ScholarshipRecommendationDebug;
