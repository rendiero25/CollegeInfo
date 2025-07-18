import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { 
    FaGraduationCap, 
    FaUniversity, 
    FaSearch, 
    FaTimes,
    FaChevronRight,
    FaBookOpen,
    FaUsers
} from 'react-icons/fa';

const ExploreMajors = () => {
    const navigate = useNavigate();
    const [majors, setMajors] = useState([]);
    const [filteredMajors, setFilteredMajors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedMajor, setSelectedMajor] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const loadMajors = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const universitiesCollection = collection(db, 'universities');
            const snapshot = await getDocs(universitiesCollection);

            const majorsMap = new Map(); // Use Map to track unique majors with their universities

            snapshot.docs.forEach(doc => {
                const data = doc.data();
                const university = {
                    id: doc.id,
                    name: data.name || 'Unknown University',
                    country: data.country || 'Unknown',
                    ranking: data.ranking || 'N/A',
                    image: typeof data.image === 'string' ? data.image : (data.image?.url || '')
                };

                if (data.majors && Array.isArray(data.majors)) {
                    data.majors.forEach(major => {
                        let majorName;
                        let majorRanking = 'N/A';

                        // Handle both old format (string) and new format (object)
                        if (typeof major === 'string') {
                            majorName = major;
                        } else if (typeof major === 'object' && major.majorName) {
                            majorName = major.majorName;
                            majorRanking = major.majorRanking || 'N/A';
                        }

                        if (majorName) {
                            if (!majorsMap.has(majorName)) {
                                majorsMap.set(majorName, {
                                    name: majorName,
                                    universities: [],
                                    totalUniversities: 0
                                });
                            }

                            const majorData = majorsMap.get(majorName);
                            majorData.universities.push({
                                ...university,
                                majorRanking: majorRanking
                            });
                            majorData.totalUniversities = majorData.universities.length;
                        }
                    });
                }
            });

            // Convert Map to Array and sort alphabetically
            const majorsArray = Array.from(majorsMap.values()).sort((a, b) => 
                a.name.localeCompare(b.name)
            );

            setMajors(majorsArray);
            console.log('Loaded majors:', majorsArray.length);
        } catch (err) {
            console.error('Error loading majors:', err);
            setError('Failed to load majors. Please try again.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadMajors();
    }, [loadMajors]);

    const filterMajors = useCallback(() => {
        if (!searchTerm.trim()) {
            setFilteredMajors(majors);
        } else {
            const filtered = majors.filter(major =>
                major.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredMajors(filtered);
        }
    }, [majors, searchTerm]);

    useEffect(() => {
        filterMajors();
    }, [filterMajors]);

    const handleMajorClick = (major) => {
        setSelectedMajor(major);
        setIsModalOpen(true);
    };

    const handleUniversityClick = (universityId) => {
        setIsModalOpen(false);
        navigate(`/university/${universityId}`);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedMajor(null);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading majors...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-red-600 mb-4">{error}</p>
                    <button 
                        onClick={loadMajors}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header Section */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                <div className="container mx-auto px-6 py-16">
                    <div className="text-center">
                        <FaGraduationCap className="text-6xl mx-auto mb-6" />
                        <h1 className="text-4xl md:text-5xl font-bold mb-4">
                            Explore Academic Majors
                        </h1>
                        <p className="text-xl opacity-90 max-w-2xl mx-auto">
                            Discover academic programs offered by universities worldwide and find the perfect major for your future career.
                        </p>
                        <div className="mt-8 text-lg">
                            <span className="bg-white/20 px-4 py-2 rounded-full">
                                {majors.length} Unique Majors Available
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search and Filter Section */}
            <div className="container mx-auto px-6 py-8">
                <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                    <div className="flex flex-col md:flex-row gap-4 items-center">
                        <div className="relative flex-1">
                            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search majors..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                        <div className="text-gray-600 text-sm">
                            Showing {filteredMajors.length} of {majors.length} majors
                        </div>
                    </div>
                </div>

                {/* Majors Grid */}
                {filteredMajors.length === 0 ? (
                    <div className="text-center py-16">
                        <FaBookOpen className="text-6xl text-gray-300 mx-auto mb-4" />
                        <h3 className="text-xl font-medium text-gray-500 mb-2">
                            {searchTerm ? 'No majors found' : 'No majors available'}
                        </h3>
                        <p className="text-gray-400">
                            {searchTerm ? 'Try adjusting your search criteria' : 'Please check back later'}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredMajors.map((major, index) => (
                            <div
                                key={index}
                                onClick={() => handleMajorClick(major)}
                                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 p-6 cursor-pointer border hover:border-blue-300 group"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <FaGraduationCap className="text-2xl text-blue-600 group-hover:text-blue-700" />
                                    <FaChevronRight className="text-gray-400 group-hover:text-blue-600 transition-colors" />
                                </div>
                                
                                <h3 className="font-semibold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors line-clamp-2">
                                    {major.name}
                                </h3>
                                
                                <div className="flex items-center gap-2 text-gray-600 text-sm">
                                    <FaUniversity className="text-xs" />
                                    <span>
                                        {major.totalUniversities} universit{major.totalUniversities !== 1 ? 'ies' : 'y'}
                                    </span>
                                </div>
                                
                                <div className="mt-4 pt-4 border-t border-gray-100">
                                    <div className="flex items-center gap-2 text-xs text-gray-500">
                                        <FaUsers className="text-xs" />
                                        <span>Click to view universities</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Universities Modal */}
            {isModalOpen && selectedMajor && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white max-w-4xl w-full max-h-[80vh] overflow-y-auto rounded-lg">
                        <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">
                                        {selectedMajor.name}
                                    </h2>
                                    <p className="text-gray-600 mt-1">
                                        Available at {selectedMajor.totalUniversities} universit{selectedMajor.totalUniversities !== 1 ? 'ies' : 'y'}
                                    </p>
                                </div>
                                <button
                                    onClick={closeModal}
                                    className="text-gray-500 hover:text-gray-700 transition-colors"
                                >
                                    <FaTimes className="text-xl" />
                                </button>
                            </div>
                        </div>

                        <div className="p-6">
                            <div className="grid gap-4">
                                {selectedMajor.universities.map((university) => (
                                    <div
                                        key={university.id}
                                        onClick={() => handleUniversityClick(university.id)}
                                        className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group"
                                    >
                                        {university.image && (
                                            <img
                                                src={university.image}
                                                alt={university.name}
                                                className="w-16 h-16 rounded-lg object-cover"
                                                onError={(e) => {
                                                    e.target.style.display = 'none';
                                                }}
                                            />
                                        )}
                                        
                                        <div className="flex-1">
                                            <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                                                {university.name}
                                            </h3>
                                            <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                                                <span>{university.country}</span>
                                                {university.ranking !== 'N/A' && (
                                                    <span>Ranking: #{university.ranking}</span>
                                                )}
                                                {university.majorRanking !== 'N/A' && (
                                                    <span>Major Ranking: #{university.majorRanking}</span>
                                                )}
                                            </div>
                                        </div>
                                        
                                        <FaChevronRight className="text-gray-400 group-hover:text-blue-600 transition-colors" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ExploreMajors;
