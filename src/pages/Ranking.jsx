import React, { useState, useEffect, useCallback } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useNavigate } from 'react-router-dom';
import { FaUniversity, FaTrophy, FaStar, FaGlobe, FaUsers, FaGraduationCap, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import IfErrorImg from '../assets/images/universities/iferror.png';
import Banner from '../components/Banner.jsx'; 
import BannerBg from '../assets/images/contents/bannerranking.png';

const Ranking = () => {
    const navigate = useNavigate();
    const [universities, setUniversities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('all'); // all, asia, africa, europe, north-america, south-america, oceania
    
    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const UNIVERSITIES_PER_PAGE = 10;

    // Skeleton Component
    const SkeletonCard = () => (
        <div className="bg-white rounded-xl border border-gray-200 p-6 animate-pulse">
            <div className="flex items-center gap-6">
                {/* Rank Badge Skeleton */}
                <div className="flex-shrink-0 w-16 h-16 rounded-full bg-gray-200"></div>
                
                {/* University Image Skeleton */}
                <div className="flex-shrink-0 w-20 h-20 rounded-lg bg-gray-200"></div>
                
                {/* University Info Skeleton */}
                <div className="flex-1 min-w-0">
                    {/* Title */}
                    <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                    
                    {/* Info badges */}
                    <div className="flex flex-wrap items-center gap-4 mb-3">
                        <div className="h-4 bg-gray-200 rounded w-20"></div>
                        <div className="h-4 bg-gray-200 rounded w-16"></div>
                        <div className="h-4 bg-gray-200 rounded w-24"></div>
                    </div>
                    
                    {/* Description */}
                    <div className="space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-full"></div>
                        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                    </div>
                </div>
                
                {/* Arrow Skeleton */}
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200"></div>
            </div>
        </div>
    );

    useEffect(() => {
        fetchUniversities();
    }, []);

    const getFilteredUniversities = useCallback(() => {
        switch (filter) {
            case 'asia':
                return universities.filter(uni => uni.region && uni.region.toLowerCase() === 'asia');
            case 'africa':
                return universities.filter(uni => uni.region && uni.region.toLowerCase() === 'africa');
            case 'europe':
                return universities.filter(uni => uni.region && uni.region.toLowerCase() === 'europe');
            case 'north-america':
                return universities.filter(uni => uni.region && uni.region.toLowerCase() === 'north america');
            case 'south-america':
                return universities.filter(uni => uni.region && uni.region.toLowerCase() === 'south america');
            case 'oceania':
                return universities.filter(uni => uni.region && uni.region.toLowerCase() === 'oceania');
            default:
                return universities;
        }
    }, [universities, filter]);

    // Update total pages when universities or filter changes
    useEffect(() => {
        const filteredUniversities = getFilteredUniversities();
        const newTotalPages = Math.ceil(filteredUniversities.length / UNIVERSITIES_PER_PAGE);
        setTotalPages(newTotalPages);
        
        // Reset to page 1 when filter changes
        if (currentPage > newTotalPages && newTotalPages > 0) {
            setCurrentPage(1);
        }
    }, [universities, filter, currentPage, getFilteredUniversities]);

    // Reset pagination when filter changes
    useEffect(() => {
        setCurrentPage(1);
        let filteredUniversities;
        switch (filter) {
            case 'asia':
                filteredUniversities = universities.filter(uni => uni.region && uni.region.toLowerCase() === 'asia');
                break;
            case 'africa':
                filteredUniversities = universities.filter(uni => uni.region && uni.region.toLowerCase() === 'africa');
                break;
            case 'europe':
                filteredUniversities = universities.filter(uni => uni.region && uni.region.toLowerCase() === 'europe');
                break;
            case 'north-america':
                filteredUniversities = universities.filter(uni => uni.region && uni.region.toLowerCase() === 'north america');
                break;
            case 'south-america':
                filteredUniversities = universities.filter(uni => uni.region && uni.region.toLowerCase() === 'south america');
                break;
            case 'oceania':
                filteredUniversities = universities.filter(uni => uni.region && uni.region.toLowerCase() === 'oceania');
                break;
            default:
                filteredUniversities = universities;
        }
        setTotalPages(Math.ceil(filteredUniversities.length / UNIVERSITIES_PER_PAGE));
    }, [filter, universities]);

    const fetchUniversities = async () => {
        try {
            setLoading(true);
            const universitiesRef = collection(db, 'universities');
            const q = query(universitiesRef, orderBy('ranking', 'asc'));
            const snapshot = await getDocs(q);
            
            const universitiesData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })).filter(uni => uni.ranking && uni.ranking > 0); // Only show universities with valid rankings
            
            setUniversities(universitiesData);
        } catch (err) {
            console.error('Error fetching universities:', err);
            setError('Failed to load university rankings. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Get paginated universities for current page
    const getPaginatedUniversities = () => {
        const filteredUniversities = getFilteredUniversities();
        const startIndex = (currentPage - 1) * UNIVERSITIES_PER_PAGE;
        const endIndex = startIndex + UNIVERSITIES_PER_PAGE;
        return filteredUniversities.slice(startIndex, endIndex);
    };

    // Handle page change
    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
            // Scroll to top of rankings section
            const rankingsSection = document.querySelector('#rankings-section');
            if (rankingsSection) {
                rankingsSection.scrollIntoView({ behavior: 'smooth' });
            }
        }
    };

    // Get page numbers for pagination
    const getPageNumbers = () => {
        const pages = [];
        const maxVisiblePages = 5;

        if (totalPages <= maxVisiblePages) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            let start = Math.max(1, currentPage - 2);
            let end = Math.min(totalPages, start + maxVisiblePages - 1);

            if (end - start < maxVisiblePages - 1) {
                start = Math.max(1, end - maxVisiblePages + 1);
            }

            for (let i = start; i <= end; i++) {
                pages.push(i);
            }
        }

        return pages;
    };

    const getRankBadgeColor = (rank) => {
        if (rank <= 10) return 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white';
        if (rank <= 50) return 'bg-gradient-to-r from-gray-400 to-gray-600 text-white';
        if (rank <= 100) return 'bg-gradient-to-r from-orange-400 to-orange-600 text-white';
        return 'bg-gradient-to-r from-blue-400 to-blue-600 text-white';
    };

    const handleImageError = (e) => {
        e.target.src = IfErrorImg;
    };

    if (loading) {
        return (
            <div className="min-h-screen">
                {/* Banner Skeleton */}
                <div className="h-[18.75rem] w-full bg-gray-200 animate-pulse relative">
                    <div className="absolute inset-0 flex items-center">
                        <div className="container mx-auto px-6 sm:px-12 lg:px-20 3xl:px-0">
                            <div className="space-y-4">
                                <div className="h-12 bg-gray-300/50 rounded w-3/4 max-w-2xl"></div>
                                <div className="h-6 bg-gray-300/50 rounded w-1/2 max-w-lg"></div>
                                <div className="h-10 bg-gray-300/50 rounded w-40 mt-6"></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filter Section Skeleton */}
                <div className="bg-white mt-10 xl:mt-16">
                    <div className="container mx-auto px-6 sm:px-12 lg:px-20 3xl:px-0 py-6">
                        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                            <div className="flex flex-wrap gap-2">
                                {[...Array(7)].map((_, index) => (
                                    <div key={index} className="h-10 w-24 bg-gray-200 rounded-lg animate-pulse"></div>
                                ))}
                            </div>
                            <div className="h-6 w-32 bg-gray-200 rounded animate-pulse"></div>
                        </div>
                    </div>
                </div>

                {/* Rankings List Skeleton */}
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 3xl:px-0 py-10">
                    <div className="space-y-4">
                        {[...Array(10)].map((_, index) => (
                            <SkeletonCard key={index} />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 3xl:px-0 py-20">
                    <div className="text-center">
                        <FaUniversity className="text-6xl text-gray-400 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">Error Loading Rankings</h2>
                        <p className="text-gray-600 mb-6">{error}</p>
                        <button
                            onClick={fetchUniversities}
                            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const filteredUniversities = getFilteredUniversities();

    return (
        <div className="min-h-screen">
            {/* Header Section */}
            
            <Banner
                bannerindex1image={BannerBg}
                bannerTitleClassName="px-6 sm:px-12 lg:px-0 text-white font-bold text-4xl lg:text-5xl text-center lg:text-left leading-tight"
                bannerTitle="2026 QS World University Rankings"
                bannerSubTitleClassName="text-white font-semibold text-lg"
                bannerSubTitle="Discover the world's top-ranked universities and find your perfect academic match"
                buttonNavigation="/ranking#explore"
                buttonClassName="mt-6 px-6 py-2 bg-primary text-black font-bold rounded-full hover:bg-tertiary hover:text-black transition-colors duration-500"
                buttonName="Explore Rankings">
            </Banner>

            {/* Filter Section */}
            <div className="bg-white mt-10 xl:mt-16 relative z-50">
                <div className="container mx-auto px-6 sm:px-12 lg:px-20 3xl:px-0 py-6">
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                        <div className="flex items-center gap-4">
                            <div className="flex flex-wrap gap-2">
                                <button
                                    onClick={() => setFilter('all')}
                                    className={`px-4 py-2 cursor-pointer rounded-lg font-medium transition-colors ${
                                        filter === 'all'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                    }`}
                                >
                                    All Regions
                                </button>
                                <button
                                    onClick={() => setFilter('asia')}
                                    className={`px-4 py-2 cursor-pointer rounded-lg font-medium transition-colors ${
                                        filter === 'asia'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                    }`}
                                >
                                    Asia
                                </button>
                                <button
                                    onClick={() => setFilter('africa')}
                                    className={`px-4 py-2 cursor-pointer rounded-lg font-medium transition-colors ${
                                        filter === 'africa'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                    }`}
                                >
                                    Africa
                                </button>
                                <button
                                    onClick={() => setFilter('europe')}
                                    className={`px-4 py-2 cursor-pointer rounded-lg font-medium transition-colors ${
                                        filter === 'europe'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                    }`}
                                >
                                    Europe
                                </button>
                                <button
                                    onClick={() => setFilter('north-america')}
                                    className={`px-4 py-2 cursor-pointer rounded-lg font-medium transition-colors ${
                                        filter === 'north-america'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                    }`}
                                >
                                    North America
                                </button>
                                <button
                                    onClick={() => setFilter('south-america')}
                                    className={`px-4 py-2 cursor-pointer rounded-lg font-medium transition-colors ${
                                        filter === 'south-america'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                    }`}
                                >
                                    South America
                                </button>
                                <button
                                    onClick={() => setFilter('oceania')}
                                    className={`px-4 py-2 cursor-pointer rounded-lg font-medium transition-colors ${
                                        filter === 'oceania'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                    }`}
                                >
                                    Oceania
                                </button>
                            </div>
                        </div>
                        <div className="text-gray-600">
                            Showing {filteredUniversities.length} universities
                        </div>
                    </div>
                </div>
            </div>

            {/* Rankings List */}
            <div className="container mx-auto px-6 sm:px-12 lg:px-20 3xl:px-0 py-10 relative z-10">
                {filteredUniversities.length === 0 ? (
                    <div className="text-center py-20">
                        <FaUniversity className="text-6xl text-gray-400 mx-auto mb-4" />
                        <h3 className="text-2xl font-bold text-gray-700 mb-2">No Rankings Available</h3>
                        <p className="text-gray-600">No university rankings found in the database.</p>
                    </div>
                ) : (
                    <>
                        <div className="space-y-4">
                            {getPaginatedUniversities().map((university) => (
                                <div
                                    key={university.id}
                                    className="bg-white rounded-xl hover:shadow-md transition-shadow border border-gray2nd p-6 cursor-pointer"
                                    onClick={() => navigate(`/university/${university.id}`)}
                                >
                                    <div className="flex items-center gap-6">
                                        {/* Rank Badge */}
                                        <div className={`flex-shrink-0 w-16 h-16 rounded-full flex items-center justify-center ${getRankBadgeColor(university.ranking)}`}>
                                            <span className="text-xl font-bold">#{university.ranking}</span>
                                        </div>

                                        {/* University Image */}
                                        <div className="flex-shrink-0">
                                            <img
                                                src={university.image || IfErrorImg}
                                                alt={university.name}
                                                onError={handleImageError}
                                                className="w-20 h-20 rounded-lg object-cover border border-gray-200"
                                            />
                                        </div>

                                        {/* University Info */}
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-xl font-bold text-gray-900 mb-2 truncate">
                                                {university.name}
                                            </h3>
                                            
                                            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
                                                <div className="flex items-center gap-1">
                                                    <FaGlobe className="text-secondary" />
                                                    <span>{university.country}</span>
                                                </div>
                                                
                                                {university.region && (
                                                    <div className="flex items-center gap-1">
                                                        <FaGlobe className="text-secondary" />
                                                        <span className="">{university.region}</span>
                                                    </div>
                                                )}
                                                
                                                {university.majors && university.majors.length > 0 && (
                                                    <div className="flex items-center gap-1">
                                                        <FaGraduationCap className="text-secondary" />
                                                        <span>{university.majors.length} Majors</span>
                                                    </div>
                                                )}
                                                
                                                {university.programs && university.programs.length > 0 && (
                                                    <div className="flex items-center gap-1">
                                                        <FaUsers className="text-secondary" />
                                                        <span>{university.programs.length} Programs</span>
                                                    </div>
                                                )}
                                            </div>

                                            {university.description && (
                                                <p className="text-gray-600 text-sm line-clamp-2">
                                                    {university.description}
                                                </p>
                                            )}
                                        </div>

                                        {/* Arrow */}
                                        <div className="flex-shrink-0">
                                            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                                                <span className="text-gray-400">→</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        
                        {/* Pagination */}
                        {totalPages > 1 && ( 
                            <div className="mb-10 flex flex-col justify-center items-center mt-10 gap-4 xl:mt-20">
                                {/* Pagination Info */}
                                <div className="text-center mt-4 text-sm text-gray-600">
                                    Showing {Math.min((currentPage - 1) * UNIVERSITIES_PER_PAGE + 1, filteredUniversities.length)} - {Math.min(currentPage * UNIVERSITIES_PER_PAGE, filteredUniversities.length)} of {filteredUniversities.length} universities
                                </div>

                                {/* Previous Button */}
                                <div className="flex items-center space-x-2">
                                    <button
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    className={`px-3 py-2 rounded-lg flex items-center gap-1 ${
                                        currentPage === 1
                                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                            : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 border border-gray-300'
                                    }`}
                                >
                                    <FaChevronLeft className="text-sm" />
                                    <span className="hidden sm:inline">Previous</span>
                                </button>

                                {/* Page Numbers */}
                                <div className="flex gap-1">
                                    {getPageNumbers().map((pageNum, index) => {
                                        if (pageNum === '...') {
                                            return (
                                                <span key={index} className="px-3 py-2 text-gray-400">
                                                    ...
                                                </span>
                                            );
                                        }
                                        
                                        return (
                                            <button
                                                key={index}
                                                onClick={() => handlePageChange(pageNum)}
                                                className={`px-3 py-2 rounded-lg font-medium ${
                                                    currentPage === pageNum
                                                        ? 'bg-blue-600 text-white'
                                                        : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 border border-gray-300'
                                                }`}
                                            >
                                                {pageNum}
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Next Button */}
                                <button
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                    className={`px-3 py-2 rounded-lg flex items-center gap-1 ${
                                        currentPage === totalPages
                                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                            : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 border border-gray-300'
                                    }`}
                                >
                                    <span className="hidden sm:inline">Next</span>
                                    <FaChevronRight className="text-sm" />
                                </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default Ranking;
