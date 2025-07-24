import React, { useState } from 'react';
import { useActivityLogger } from '../hooks/useActivityLogger';
import { FaBug, FaEye, FaLightbulb } from 'react-icons/fa';

const BehaviorAnalysisDebug = () => {
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(false);
    const { getActivityLogs } = useActivityLogger();

    const runBehaviorAnalysis = async () => {
        setLoading(true);
        try {
            // Get activity logs
            const logs = await getActivityLogs(50);
            
            // Import the analysis function
            const ActivityLogger = await import('../services/ActivityLogger');
            
            // Run analysis
            const patterns = ActivityLogger.analyzeBehaviorPatterns(logs);
            setAnalysis(patterns);
            
            console.log('🔍 Behavior Analysis Debug:', patterns);
        } catch (error) {
            console.error('Error running behavior analysis:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mt-4">
            <div className="flex items-center gap-2 mb-4">
                <FaBug className="text-purple-500" />
                <h4 className="font-semibold text-gray-800">Behavior Analysis Debug</h4>
                <button
                    onClick={runBehaviorAnalysis}
                    disabled={loading}
                    className="ml-auto px-3 py-1 bg-purple-500 text-white rounded text-sm hover:bg-purple-600 disabled:opacity-50"
                >
                    {loading ? 'Analyzing...' : 'Run Analysis'}
                </button>
            </div>

            {analysis && (
                <div className="space-y-4">
                    {/* Keywords Analysis */}
                    <div className="bg-white p-3 rounded border">
                        <h5 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                            <FaEye className="text-blue-500" />
                            Keywords Tracked ({Object.keys(analysis.keywords).length})
                        </h5>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                            {Object.entries(analysis.keywords).slice(0, 12).map(([keyword, count]) => (
                                <div key={keyword} className="flex justify-between bg-gray-50 px-2 py-1 rounded">
                                    <span className="truncate">{keyword}</span>
                                    <span className="font-medium text-blue-600">{count}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Majors Analysis */}
                    <div className="bg-white p-3 rounded border">
                        <h5 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                            <FaLightbulb className="text-yellow-500" />
                            Majors Interest ({Object.keys(analysis.majors).length})
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                            {Object.entries(analysis.majors).slice(0, 10).map(([major, count]) => (
                                <div key={major} className="flex justify-between bg-yellow-50 px-2 py-1 rounded">
                                    <span className="truncate">{major}</span>
                                    <span className="font-medium text-yellow-600">{count}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Viewed Majors Analysis */}
                    {analysis.viewedMajors && Object.keys(analysis.viewedMajors).length > 0 && (
                        <div className="bg-white p-3 rounded border">
                            <h5 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                                <FaEye className="text-green-500" />
                                Majors Directly Viewed ({Object.keys(analysis.viewedMajors).length})
                            </h5>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                                {Object.entries(analysis.viewedMajors).slice(0, 10).map(([major, count]) => (
                                    <div key={major} className="flex justify-between bg-green-50 px-2 py-1 rounded">
                                        <span className="truncate font-medium">{major}</span>
                                        <span className="font-bold text-green-600">{count}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Countries Analysis */}
                    <div className="bg-white p-3 rounded border">
                        <h5 className="font-medium text-gray-700 mb-2">Countries Interest ({Object.keys(analysis.countries).length})</h5>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                            {Object.entries(analysis.countries).slice(0, 6).map(([country, count]) => (
                                <div key={country} className="flex justify-between bg-blue-50 px-2 py-1 rounded">
                                    <span className="truncate">{country}</span>
                                    <span className="font-medium text-blue-600">{count}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Activity Summary */}
                    <div className="bg-white p-3 rounded border">
                        <h5 className="font-medium text-gray-700 mb-2">Activity Summary</h5>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                            <div className="text-center">
                                <div className="font-bold text-lg text-blue-600">{analysis.searchFrequency}</div>
                                <div className="text-gray-600">Searches</div>
                            </div>
                            <div className="text-center">
                                <div className="font-bold text-lg text-green-600">{analysis.viewProfileFrequency}</div>
                                <div className="text-gray-600">Profile Views</div>
                            </div>
                            <div className="text-center">
                                <div className="font-bold text-lg text-purple-600">{analysis.majorViewFrequency || 0}</div>
                                <div className="text-gray-600">Major Views</div>
                            </div>
                            <div className="text-center">
                                <div className="font-bold text-lg text-orange-600">{analysis.filterFrequency}</div>
                                <div className="text-gray-600">Filters Used</div>
                            </div>
                            <div className="text-center">
                                <div className="font-bold text-lg text-red-600">{Object.keys(analysis.viewedScholarships || {}).length}</div>
                                <div className="text-gray-600">Scholarships Viewed</div>
                            </div>
                        </div>
                    </div>

                    {/* Page Views Analysis */}
                    {analysis.explorePageViews && Object.keys(analysis.explorePageViews).length > 0 && (
                        <div className="bg-white p-3 rounded border">
                            <h5 className="font-medium text-gray-700 mb-2">Page Exploration</h5>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                                {Object.entries(analysis.explorePageViews).map(([page, count]) => (
                                    <div key={page} className="flex justify-between bg-indigo-50 px-2 py-1 rounded">
                                        <span className="truncate">{page.replace('-', ' ').toUpperCase()}</span>
                                        <span className="font-medium text-indigo-600">{count}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Viewed Scholarships Analysis */}
                    {analysis.viewedScholarships && Object.keys(analysis.viewedScholarships).length > 0 && (
                        <div className="bg-white p-3 rounded border">
                            <h5 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                                <FaEye className="text-red-500" />
                                Scholarships Directly Viewed ({Object.keys(analysis.viewedScholarships).length})
                            </h5>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                                {Object.entries(analysis.viewedScholarships).slice(0, 10).map(([scholarshipId, count]) => (
                                    <div key={scholarshipId} className="flex justify-between bg-red-50 px-2 py-1 rounded">
                                        <span className="truncate font-medium">{scholarshipId}</span>
                                        <span className="font-bold text-red-600">{count}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default BehaviorAnalysisDebug;
